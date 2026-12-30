import { WEEKLY_SCHEDULE_PLANNING } from "@/configs/entities/attendance.config.ts"
import { ATTENDANCE_ERROR_MESSAGES } from "@/configs/messages/attendance.message.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import type {
  IShiftScheduleWithDays,
  IShiftScheduleWithTemplate,
} from "@/types/shift-schedule.types.ts"
import {
  IAssignShiftScheduleDTO,
  IEmployeeShiftRepository,
  IEmployeeShiftWithShift,
  IGenerateShiftsDTO,
  IGenerateShiftsResult,
  IGeneratedShiftPreview,
  IOverrideEmployeeShiftDTO,
  IPlannedWeek,
  IScheduleService,
  IShiftScheduleRepository,
  IWorkingShiftRepository,
  ShiftGenerateItemStatus,
} from "@/types/shift.types.ts"
import { hasOverlappingShifts } from "@/utils/attendance/attendance-shift-regions.util.ts"
import { AppError } from "@/utils/error.util.ts"
import {
  eachScheduleDate,
  formatScheduleDateKey,
  normalizeScheduleDate,
  resolveShiftFromSchedule,
} from "@/utils/schedule.util.ts"
import { buildPlannedWeek } from "@/utils/schedule/build-planned-week.util.ts"

/**
 * Service for managing employee shift schedules and overrides.
 */
export class ScheduleService implements IScheduleService {
  constructor(
    private readonly scheduleRepo: IShiftScheduleRepository,
    private readonly employeeShiftRepo: IEmployeeShiftRepository,
    private readonly workingShiftRepo?: IWorkingShiftRepository,
  ) {}

  async assignSchedule(data: IAssignShiftScheduleDTO): Promise<IShiftScheduleWithTemplate> {
    return this.scheduleRepo.assignSchedule(data)
  }

  async getScheduleForEmployee(
    employeeId: string,
    date: string | Date,
  ): Promise<IShiftScheduleWithDays | null> {
    return this.scheduleRepo.getScheduleByEmployee(employeeId, date)
  }

  async listSchedulesForEmployee(employeeId: string): Promise<IShiftScheduleWithDays[]> {
    return this.scheduleRepo.listSchedulesByEmployee(employeeId)
  }

  async getEmployeeShifts(
    employeeId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<IEmployeeShiftWithShift[]> {
    return this.employeeShiftRepo.listByEmployeesAndDateRange([employeeId], startDate, endDate)
  }

  /** Combines explicit employee shifts with the reusable template fallback for one calendar week. */
  async getPlannedWeekForEmployee(
    employeeId: string,
    weekStart: string | Date,
  ): Promise<IPlannedWeek> {
    const start = normalizeScheduleDate(new Date(weekStart))
    const end = new Date(start)
    end.setDate(end.getDate() + WEEKLY_SCHEDULE_PLANNING.WEEK_END_OFFSET_DAYS)

    const employeeShifts = await this.employeeShiftRepo.listByEmployeesAndDateRange(
      [employeeId],
      start,
      end,
    )

    return buildPlannedWeek({
      weekStart: start,
      employeeShifts,
      getScheduleForDate: (date) => this.scheduleRepo.getScheduleByEmployee(employeeId, date),
    })
  }

  /**
   * Batch-computes planned weekly schedules for multiple employees in two queries
   * (one for EmployeeShift overrides and one for ShiftSchedule patterns), eliminating N+1 queries.
   *
   * @param employeeIds - Deduplicated list of employee IDs on the active roster page.
   * @param weekStart - Start date of the requested calendar week.
   * @returns Map of employee ID to their merged `IPlannedWeek`.
   */
  async getPlannedWeeksForEmployees(
    employeeIds: string[],
    weekStart: string | Date,
  ): Promise<Record<string, IPlannedWeek>> {
    const uniqueIds = Array.from(new Set(employeeIds.filter(Boolean)))
    if (uniqueIds.length === 0) return {}

    const start = normalizeScheduleDate(new Date(weekStart))
    const end = new Date(start)
    end.setDate(end.getDate() + WEEKLY_SCHEDULE_PLANNING.WEEK_END_OFFSET_DAYS)

    const [allShifts, allSchedules] = await Promise.all([
      this.employeeShiftRepo.listByEmployeesAndDateRange(uniqueIds, start, end),
      this.scheduleRepo.listSchedulesByEmployeesForRange
        ? this.scheduleRepo.listSchedulesByEmployeesForRange(uniqueIds, start, end)
        : Promise.resolve(null),
    ])

    const shiftsByEmployee = new Map<string, IEmployeeShiftWithShift[]>()
    for (const shift of allShifts) {
      const bucket = shiftsByEmployee.get(shift.employeeId)
      if (bucket) {
        bucket.push(shift)
      } else {
        shiftsByEmployee.set(shift.employeeId, [shift])
      }
    }

    const schedulesByEmployee = new Map<string, IShiftScheduleWithDays[]>()
    if (allSchedules) {
      for (const schedule of allSchedules) {
        const bucket = schedulesByEmployee.get(schedule.employeeId)
        if (bucket) {
          bucket.push(schedule)
        } else {
          schedulesByEmployee.set(schedule.employeeId, [schedule])
        }
      }
    }

    const entries = await Promise.all(
      uniqueIds.map(async (employeeId) => {
        const employeeShifts = shiftsByEmployee.get(employeeId) ?? []
        const employeeSchedules = schedulesByEmployee.get(employeeId) ?? []
        const plannedWeek = await buildPlannedWeek({
          weekStart: start,
          employeeShifts,
          getScheduleForDate: async (date) => {
            if (!allSchedules) {
              return this.scheduleRepo.getScheduleByEmployee(employeeId, date)
            }
            const targetTime = date.getTime()
            return (
              employeeSchedules.find((schedule) => {
                const fromTime = new Date(schedule.validFrom).getTime()
                const toTime = schedule.validTo ? new Date(schedule.validTo).getTime() : Infinity
                return fromTime <= targetTime && targetTime <= toTime
              }) ?? null
            )
          },
        })
        return [employeeId, plannedWeek] as const
      }),
    )

    return Object.fromEntries(entries)
  }

  async overrideEmployeeShift(data: IOverrideEmployeeShiftDTO): Promise<unknown> {
    if (this.workingShiftRepo) {
      const candidateShift = await this.workingShiftRepo.findById(data.shiftId)
      if (candidateShift) {
        const targetDate = normalizeScheduleDate(new Date(data.assignedDate))
        const prevDate = new Date(targetDate)
        prevDate.setUTCDate(prevDate.getUTCDate() - 1)
        const nextDate = new Date(targetDate)
        nextDate.setUTCDate(nextDate.getUTCDate() + 1)

        const existing = await this.employeeShiftRepo.listByEmployeesAndDateRange(
          [data.employeeId],
          prevDate,
          nextDate,
        )
        const filtered = existing.filter(
          (row) =>
            !(
              row.shiftId === data.shiftId &&
              normalizeScheduleDate(new Date(row.assignedDate)).getTime() === targetDate.getTime()
            ),
        )
        const overlap = hasOverlappingShifts([
          ...filtered.map((row) => ({
            employeeShiftId: row.id,
            date: row.assignedDate,
            shift: row.shift,
          })),
          {
            employeeShiftId: "candidate",
            date: targetDate,
            shift: candidateShift,
          },
        ])
        if (overlap) {
          throw new AppError(
            ATTENDANCE_ERROR_MESSAGES.SHIFT_OVERLAP_CONFLICT,
            HttpStatusCode.CONFLICT,
            ErrorLayer.SERVICE,
          )
        }
      }
    }

    return this.employeeShiftRepo.overrideShift(data)
  }

  async previewGeneratedShifts(data: IGenerateShiftsDTO): Promise<IGeneratedShiftPreview[]> {
    const { start, end } = this.parseDateRange(data.startDate, data.endDate)
    const existingShifts = await this.employeeShiftRepo.listByEmployeesAndDateRange(
      data.employeeIds,
      start,
      end,
    )
    const existingByKey = new Map(
      existingShifts.map((shift) => [
        `${shift.employeeId}:${formatScheduleDateKey(new Date(shift.assignedDate))}`,
        shift,
      ]),
    )

    return Promise.all(
      data.employeeIds.map(async (employeeId) => ({
        employeeId,
        items: await this.buildPreviewItems(employeeId, start, end, existingByKey),
      })),
    )
  }

  async generateShifts(data: IGenerateShiftsDTO): Promise<IGenerateShiftsResult> {
    if (!data.createdById) {
      throw new AppError(
        "Thiếu thông tin người thực hiện",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    const { start, end } = this.parseDateRange(data.startDate, data.endDate)
    const result: IGenerateShiftsResult = { created: 0, updated: 0, skipped: 0 }

    for (const employeeId of data.employeeIds) {
      for (const date of eachScheduleDate(start, end)) {
        const schedule = await this.scheduleRepo.getScheduleByEmployee(employeeId, date)
        const planned = resolveShiftFromSchedule(schedule, date)
        if (!planned?.shiftId) {
          result.skipped++
          continue
        }

        const action = await this.employeeShiftRepo.generateShiftForDate(
          employeeId,
          date,
          planned.shiftId,
          schedule?.id ?? null,
          data.createdById,
        )
        if (action === "created") {
          result.created++
        } else if (action === "updated") {
          result.updated++
        } else {
          result.skipped++
        }
      }
    }

    return result
  }

  private parseDateRange(startDate: string | Date, endDate: string | Date) {
    const start = normalizeScheduleDate(new Date(startDate))
    const end = normalizeScheduleDate(new Date(endDate))
    if (end < start) {
      throw new AppError(
        "Ngày kết thúc phải sau ngày bắt đầu",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }
    return { start, end }
  }

  private async buildPreviewItems(
    employeeId: string,
    start: Date,
    end: Date,
    existingByKey: Map<string, IEmployeeShiftWithShift>,
  ) {
    const items = []

    for (const date of eachScheduleDate(start, end)) {
      const dateKey = formatScheduleDateKey(date)
      const schedule = await this.scheduleRepo.getScheduleByEmployee(employeeId, date)
      const planned = resolveShiftFromSchedule(schedule, date)
      const existing = existingByKey.get(`${employeeId}:${dateKey}`)
      const status = this.resolvePreviewStatus(planned?.shiftId, existing)

      items.push({
        date: dateKey,
        shiftId: planned?.shiftId ?? null,
        shift: planned?.shift ?? null,
        status,
      })
    }

    return items
  }

  private resolvePreviewStatus(
    plannedShiftId: string | null | undefined,
    existing: IEmployeeShiftWithShift | undefined,
  ): ShiftGenerateItemStatus {
    if (!plannedShiftId) return "no_schedule"
    if (existing?.isOverride) return "override"
    if (existing) return "existing"
    return "pending"
  }
}
