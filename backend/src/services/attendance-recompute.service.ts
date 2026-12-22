import { APPLICATION_STATUS, ATTENDANCE_STATUS } from "@/configs/entities/attendance.config.ts"
import { ATTENDANCE_TIME_RULES } from "@/configs/rules/attendance.config.ts"
import type {
  IAttendancePunchDirection,
  IAttendancePunchRepository,
  IAttendanceRecordDTO,
  IAttendanceRepository,
} from "@/types/attendance.types.ts"
import type { IEmployeeShiftRepository } from "@/types/shift.types.ts"
import { reconcileShiftPunches } from "@/utils/attendance/attendance-punch-reconcile.util.ts"
import { buildShiftRegions } from "@/utils/attendance/attendance-shift-regions.util.ts"
import {
  getMinutesFromDateTime,
  isActualShiftMatched,
} from "@/utils/attendance/attendance-shift.util.ts"
import { getAttendanceDateOnly } from "@/utils/attendance/attendance-time-zone.util.ts"

import { ApplicationType, PrismaClient, ShiftStatus } from "@prisma/client"

export interface IRecomputeAttendanceResult {
  records: IAttendanceRecordDTO[]
  resolvedActionByPunchId: Map<string, IAttendancePunchDirection>
}

function addDays(date: Date, delta: number): Date {
  const next = new Date(date)
  next.setUTCDate(next.getUTCDate() + delta)
  return next
}

/**
 * Shared idempotent recomputation service used by raw scans, approved applications,
 * the end-of-day ABSENT cron job, and development seeders.
 */
export class AttendanceRecomputeService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly attendanceRepo: IAttendanceRepository,
    private readonly punchRepo: IAttendancePunchRepository,
    private readonly employeeShiftRepo: IEmployeeShiftRepository,
  ) {}

  async recomputeForEmployeeDate(params: {
    employeeId: string
    date: Date
    now?: Date
    createAbsentForMissing?: boolean
    targetDateOnly?: Date
  }): Promise<IRecomputeAttendanceResult> {
    const {
      employeeId,
      date,
      now = new Date(),
      createAbsentForMissing = false,
      targetDateOnly,
    } = params

    const anchor = getAttendanceDateOnly(date)
    const rangeStart = addDays(anchor, -2)
    const rangeEnd = addDays(anchor, 1)

    const rawShifts = this.employeeShiftRepo.listByEmployeeAndDateRange
      ? await this.employeeShiftRepo.listByEmployeeAndDateRange(employeeId, rangeStart, rangeEnd)
      : await this.prisma.employeeShift.findMany({
          where: {
            employeeId,
            assignedDate: { gte: rangeStart, lte: rangeEnd },
            status: { notIn: [ShiftStatus.CANCELLED, ShiftStatus.HOLIDAY_PENDING] },
          },
          include: { shift: true },
        })
    // Guard against HOLIDAY_PENDING shifts polluting midpoint regions or generating ABSENT rows.
    const shifts = rawShifts.filter(
      (item) =>
        item.status !== ShiftStatus.CANCELLED && item.status !== ShiftStatus.HOLIDAY_PENDING,
    )

    if (shifts.length === 0) {
      return { records: [], resolvedActionByPunchId: new Map() }
    }

    const regions = buildShiftRegions(
      shifts.map((item) => ({
        employeeShiftId: item.id,
        date: item.assignedDate,
        shift: item.shift,
      })),
    )

    const windowStart = regions[0].regionStart
    const windowEnd = regions[regions.length - 1].regionEnd
    const shiftIds = regions.map((region) => region.employeeShiftId)

    const [windowPunches, pinnedPunches, approvedOtApps, approvedLeaveApps, existingRecords] =
      await Promise.all([
        this.punchRepo.listByEmployeeBetween(employeeId, windowStart, windowEnd),
        this.prisma.attendancePunch.findMany({
          where: { employeeId, employeeShiftId: { in: shiftIds } },
        }),
        this.prisma.application.findMany({
          where: {
            employeeId,
            type: ApplicationType.OVERTIME,
            status: APPLICATION_STATUS.APPROVED,
            overtimeDetail: { employeeShiftId: { in: shiftIds } },
          },
          include: { overtimeDetail: true },
        }),
        createAbsentForMissing
          ? this.prisma.application.findMany({
              where: {
                employeeId,
                type: ApplicationType.LEAVE,
                status: APPLICATION_STATUS.APPROVED,
                startDate: { lte: rangeEnd },
                endDate: { gte: rangeStart },
              },
              select: { startDate: true, endDate: true },
            })
          : Promise.resolve([]),
        this.prisma.attendanceRecord.findMany({
          where: { employeeShiftId: { in: shiftIds } },
          include: { realShift: true },
        }),
      ])

    const punchesById = new Map(windowPunches.map((punch) => [punch.id, punch]))
    for (const pinned of pinnedPunches) {
      punchesById.set(pinned.id, pinned)
    }

    const approvedOvertimeByShiftId = new Map<string, number>()
    for (const app of approvedOtApps) {
      const shiftId = app.overtimeDetail?.employeeShiftId
      if (!shiftId) continue
      const minutes = Math.max(
        0,
        Math.round(
          (new Date(app.endDate).getTime() - new Date(app.startDate).getTime()) /
            ATTENDANCE_TIME_RULES.MILLISECONDS_PER_MINUTE,
        ),
      )
      approvedOvertimeByShiftId.set(
        shiftId,
        (approvedOvertimeByShiftId.get(shiftId) ?? 0) + minutes,
      )
    }

    const existingByShiftId = new Map(
      existingRecords.map((record) => [record.employeeShiftId, record]),
    )

    const { results, resolvedActionByPunchId } = reconcileShiftPunches({
      regions,
      punches: [...punchesById.values()],
      approvedOvertimeByShiftId,
      now,
    })

    const savedRecords: IAttendanceRecordDTO[] = []
    const filterDateTime = targetDateOnly ? getAttendanceDateOnly(targetDateOnly).getTime() : null

    for (const result of results) {
      const shiftDateTime = getAttendanceDateOnly(result.region.date).getTime()
      if (filterDateTime !== null && shiftDateTime !== filterDateTime) {
        continue
      }

      const existing = existingByShiftId.get(result.region.employeeShiftId)
      // Never overwrite approved leave records during punch reconciliation or ABSENT backfill.
      if (existing?.realShift?.isPaidLeave || existing?.realShift?.isUnpaidLeave) {
        continue
      }

      if (!result.hasPunches) {
        if (!createAbsentForMissing) continue
        const isClosed = now.getTime() >= result.region.regionEnd.getTime()
        if (!isClosed || existing) continue

        const isCoveredByLeave = approvedLeaveApps.some((leave) => {
          const start = getAttendanceDateOnly(leave.startDate).getTime()
          const end = getAttendanceDateOnly(leave.endDate).getTime()
          return shiftDateTime >= start && shiftDateTime <= end
        })
        if (isCoveredByLeave) continue

        const absentRecord = await this.attendanceRepo.upsertReconciledRecord({
          employeeId,
          employeeShiftId: result.region.employeeShiftId,
          date: getAttendanceDateOnly(result.region.date),
          checkInAt: null,
          checkInLat: null,
          checkInLng: null,
          checkOutAt: null,
          checkOutLat: null,
          checkOutLng: null,
          status: ATTENDANCE_STATUS.ABSENT,
          punchIssue: "NONE",
          lateMinutes: 0,
          earlyLeaveMinutes: 0,
          overtimeMinutes: 0,
          totalWorkMinutes: 0,
          realShift: null,
        })
        savedRecords.push(absentRecord)
        continue
      }

      const checkInAt = result.checkInPunch ? new Date(result.checkInPunch.punchedAt) : null
      const checkOutAt = result.checkOutPunch ? new Date(result.checkOutPunch.punchedAt) : null
      const shiftTimeZone = result.region.shift.timezone
      const actualStartTime = checkInAt ? getMinutesFromDateTime(checkInAt, shiftTimeZone) : null
      const actualEndTime = checkOutAt ? getMinutesFromDateTime(checkOutAt, shiftTimeZone) : null

      const upserted = await this.attendanceRepo.upsertReconciledRecord({
        employeeId,
        employeeShiftId: result.region.employeeShiftId,
        date: getAttendanceDateOnly(result.region.date),
        checkInAt,
        checkInLat: result.checkInPunch?.lat ?? null,
        checkInLng: result.checkInPunch?.lng ?? null,
        checkOutAt,
        checkOutLat: result.checkOutPunch?.lat ?? null,
        checkOutLng: result.checkOutPunch?.lng ?? null,
        status: result.metrics.status,
        punchIssue: result.metrics.punchIssue,
        lateMinutes: result.metrics.lateMinutes,
        earlyLeaveMinutes: result.metrics.earlyLeaveMinutes,
        overtimeMinutes: result.metrics.overtimeMinutes,
        totalWorkMinutes: result.metrics.totalWorkMinutes,
        realShift:
          actualStartTime !== null
            ? {
                actualStartTime,
                actualEndTime,
                isMatched:
                  actualEndTime !== null &&
                  isActualShiftMatched(actualStartTime, actualEndTime, result.region.shift),
              }
            : null,
      })
      savedRecords.push(upserted)
    }

    return { records: savedRecords, resolvedActionByPunchId }
  }
}
