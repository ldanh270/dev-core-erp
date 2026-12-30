import { ATTENDANCE_PUNCH_SOURCE } from "@/configs/entities/attendance.config.ts"
import { ATTENDANCE_ERROR_MESSAGES } from "@/configs/messages/attendance.message.ts"
import {
  ATTENDANCE_MATRIX_RULES,
  ATTENDANCE_TIME_RULES,
} from "@/configs/rules/attendance.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { ATTENDANCE_LAYERS } from "@/constants/attendance.constants.ts"
import { AttendanceRecomputeService } from "@/services/attendance-recompute.service.ts"
import {
  IAttendanceMatrixDTO,
  IAttendanceMatrixQueryDTO,
  IAttendancePunchRepository,
  IAttendanceRecordDTO,
  IAttendanceRecordQueryDTO,
  IAttendanceRepository,
  IAttendanceScanResultDTO,
  IAttendanceScheduleDTO,
  IAttendanceService,
  IHolidayRepository,
} from "@/types/attendance.types.ts"
import { IEmployeeRepository } from "@/types/employee.types.ts"
import {
  IEmployeeShiftRepository,
  IShiftScheduleRepository,
  IWorkingShiftRepository,
} from "@/types/shift.types.ts"
import { assertWithinShiftGps } from "@/utils/attendance/attendance-gps.util.ts"
import {
  buildAttendanceMatrix,
  resolveAttendanceMatrixRange,
} from "@/utils/attendance/attendance-matrix.util.ts"
import {
  buildShiftRegions,
  resolveRegionForInstant,
} from "@/utils/attendance/attendance-shift-regions.util.ts"
import { getAttendanceDateOnly } from "@/utils/attendance/attendance-time-zone.util.ts"
import { isPartTimeWorkSchedule } from "@/utils/employee/is-part-time-work-schedule.util.ts"
import { AppError } from "@/utils/error.util.ts"
import { resolveShiftFromSchedule } from "@/utils/schedule.util.ts"

function addUtcDays(date: Date, delta: number): Date {
  const next = new Date(date)
  next.setUTCDate(next.getUTCDate() + delta)
  return next
}

/**
 * Service for single-button raw-punch attendance recording and queries.
 * @layer Service
 */
export class AttendanceService implements IAttendanceService {
  constructor(
    private readonly attendanceRepo: IAttendanceRepository,
    private readonly punchRepo: IAttendancePunchRepository,
    private readonly employeeShiftRepo: IEmployeeShiftRepository,
    private readonly scheduleRepo: IShiftScheduleRepository,
    private readonly holidayRepo: IHolidayRepository,
    private readonly workingShiftRepo: IWorkingShiftRepository,
    private readonly employeeRepo: IEmployeeRepository,
    private readonly recomputeService: AttendanceRecomputeService,
  ) {}

  private resolveShiftIdFromSchedule(
    schedule: IAttendanceScheduleDTO | null | undefined,
    date: Date,
  ): string | undefined {
    if (!schedule) return undefined
    const resolved = resolveShiftFromSchedule(schedule, date)
    if (resolved?.shiftId) return resolved.shiftId
    return schedule.workingShiftId ?? undefined
  }

  /**
   * Records a raw fingerprint/scanner punch, validates shift window, GPS, and duplicate taps,
   * then idempotently reconciles affected attendance records using midpoint partitioning.
   */
  async scan(
    employeeId: string,
    location: { lat: number; lng: number },
    createdById: string,
    punchedAt?: Date,
  ): Promise<IAttendanceScanResultDTO> {
    const now = punchedAt ?? new Date()
    const defaultToday = getAttendanceDateOnly(now)
    const rangeStart = addUtcDays(defaultToday, -2)
    const rangeEnd = addUtcDays(defaultToday, 2)

    const [employee, initialShifts] = await Promise.all([
      this.employeeRepo.findById(employeeId),
      this.employeeShiftRepo.listByEmployeeAndDateRange
        ? this.employeeShiftRepo.listByEmployeeAndDateRange(employeeId, rangeStart, rangeEnd)
        : Promise.resolve([]),
    ])
    const isPartTime = Boolean(employee && isPartTimeWorkSchedule(employee))
    let shifts = initialShifts
    let today = defaultToday
    let isHoliday = await this.holidayRepo.checkIsHoliday(today, employeeId)

    const hasShiftOnDate = (target: Date) =>
      shifts.some(
        (item) =>
          getAttendanceDateOnly(item.assignedDate, item.shift.timezone).getTime() ===
          target.getTime(),
      )

    // FT employees fall back to their weekly template when not on a holiday and no row exists yet.
    if (!isPartTime) {
      const schedule = await this.scheduleRepo.getScheduleByEmployee(employeeId, defaultToday)
      const shiftId = this.resolveShiftIdFromSchedule(schedule, defaultToday)
      if (shiftId) {
        const templateShift = await this.workingShiftRepo.findById(shiftId)
        if (templateShift) {
          const shiftToday = getAttendanceDateOnly(now, templateShift.timezone)
          if (shiftToday.getTime() !== today.getTime()) {
            today = shiftToday
            isHoliday = await this.holidayRepo.checkIsHoliday(today, employeeId)
          }
          if (!hasShiftOnDate(today) && !isHoliday) {
            const materialized = await this.employeeShiftRepo.ensureShiftForEmployeeDate(
              employeeId,
              today,
              shiftId,
              createdById,
            )
            shifts = [...shifts, materialized]
          }
        }
      }
    }

    const regions = buildShiftRegions(
      shifts.map((item) => ({
        employeeShiftId: item.id,
        date: item.assignedDate,
        shift: item.shift,
      })),
    )
    const targetRegion = resolveRegionForInstant(now, regions)

    if (!targetRegion) {
      const stillNoShiftToday = !hasShiftOnDate(today)
      if (isHoliday && stillNoShiftToday) {
        throw new AppError(
          ATTENDANCE_ERROR_MESSAGES.HOLIDAY_NO_SHIFT,
          HttpStatusCode.BAD_REQUEST,
          ATTENDANCE_LAYERS.SERVICE,
        )
      }
      if (stillNoShiftToday) {
        throw new AppError(
          isPartTime
            ? ATTENDANCE_ERROR_MESSAGES.PT_NO_ASSIGNED_SHIFT
            : ATTENDANCE_ERROR_MESSAGES.NO_SCHEDULE_TODAY,
          isPartTime ? HttpStatusCode.UNPROCESSABLE_ENTITY : HttpStatusCode.BAD_REQUEST,
          ATTENDANCE_LAYERS.SERVICE,
        )
      }
      throw new AppError(
        ATTENDANCE_ERROR_MESSAGES.PUNCH_OUTSIDE_SHIFT_WINDOW,
        HttpStatusCode.BAD_REQUEST,
        ATTENDANCE_LAYERS.SERVICE,
      )
    }

    const hasApprovedWfh = this.attendanceRepo.hasApprovedWorkFromHomeForShift
      ? await this.attendanceRepo.hasApprovedWorkFromHomeForShift(targetRegion.employeeShiftId)
      : false
    if (!hasApprovedWfh) {
      assertWithinShiftGps(location, targetRegion.shift)
    }

    const latestPunch = await this.punchRepo.findLatestByEmployee(employeeId)
    if (latestPunch) {
      const deltaMs = Math.abs(now.getTime() - new Date(latestPunch.punchedAt).getTime())
      if (
        deltaMs <
        ATTENDANCE_TIME_RULES.DUPLICATE_PUNCH_DEBOUNCE_SECONDS *
          ATTENDANCE_TIME_RULES.MILLISECONDS_PER_SECOND
      ) {
        throw new AppError(
          ATTENDANCE_ERROR_MESSAGES.DUPLICATE_PUNCH,
          HttpStatusCode.CONFLICT,
          ATTENDANCE_LAYERS.SERVICE,
        )
      }
    }

    const punch = await this.punchRepo.create({
      employeeId,
      punchedAt: now,
      lat: location.lat,
      lng: location.lng,
      source: ATTENDANCE_PUNCH_SOURCE.DEVICE,
    })

    const { records, resolvedActionByPunchId } =
      await this.recomputeService.recomputeForEmployeeDate({
        employeeId,
        date: today,
        now,
      })

    const primaryRecord =
      records.find((item) => item.employeeShiftId === targetRegion.employeeShiftId) ?? null

    return {
      punch,
      resolvedAction: resolvedActionByPunchId.get(punch.id) ?? null,
      record: primaryRecord,
      records,
    }
  }

  /** Query attendance history with optional employee/date filters. */
  async getAttendanceRecords(query: IAttendanceRecordQueryDTO): Promise<IAttendanceRecordDTO[]> {
    return this.attendanceRepo.queryRecords(query)
  }

  /** Build admin workforce matrix for one calendar week or month. */
  async getAttendanceMatrix(query: IAttendanceMatrixQueryDTO): Promise<IAttendanceMatrixDTO> {
    const range = resolveAttendanceMatrixRange(query)
    const [records, employees] = await Promise.all([
      this.attendanceRepo.queryRecords(range),
      this.employeeRepo.listEmployeesPaginated({
        limit: ATTENDANCE_MATRIX_RULES.MAX_EMPLOYEES,
        search: query.search,
        sortBy: "fullName",
      }),
    ])
    return buildAttendanceMatrix(query, records, employees.data)
  }
}
