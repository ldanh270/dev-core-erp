import {
  ATTENDANCE_PUNCH_DIRECTION,
  ATTENDANCE_PUNCH_ISSUE,
  ATTENDANCE_STATUS,
} from "@/configs/entities/attendance.config.ts"
import { ATTENDANCE_TIME_RULES } from "@/configs/rules/attendance.config.ts"
import type {
  IAttendanceMetricsDTO,
  IAttendanceShiftDTO,
} from "@/types/attendance.types.ts"
import {
  getShiftDateTimes,
  getShiftDurationMinutes,
} from "@/utils/attendance/attendance-shift.util.ts"
import { toAttendanceInstant } from "@/utils/attendance/attendance-time-zone.util.ts"

export interface IComputeAttendanceMetricsParams {
  checkInAt: Date | null
  checkOutAt: Date | null
  shift: IAttendanceShiftDTO
  shiftDate: Date
  approvedOvertimeMinutes?: number
  isRegionClosed?: boolean
}

export interface IComputedAttendanceMetrics extends IAttendanceMetricsDTO {
  status: NonNullable<IAttendanceMetricsDTO["status"]>
  punchIssue: NonNullable<IAttendanceMetricsDTO["punchIssue"]>
  lateMinutes: number
  earlyLeaveMinutes: number
  overtimeMinutes: number
  totalWorkMinutes: number
  totalPaidMinutes: number
}

function getBreakDateTimes(
  scheduledStart: Date,
  shift: IAttendanceShiftDTO,
): { breakStart: Date; breakEnd: Date } | null {
  if (shift.breakStartTime == null || shift.breakEndTime == null) return null

  const tz = shift.timezone ?? undefined
  const baseDate = new Date(
    Date.UTC(
      scheduledStart.getUTCFullYear(),
      scheduledStart.getUTCMonth(),
      scheduledStart.getUTCDate(),
    ),
  )
  // Handle local date shift when UTC midnight differs from local midnight.
  const shiftStartInstant = toAttendanceInstant(baseDate, shift.startTime, tz)
  const dateOffsetDays = Math.round(
    (scheduledStart.getTime() - shiftStartInstant.getTime()) /
      ATTENDANCE_TIME_RULES.MILLISECONDS_PER_DAY,
  )
  baseDate.setUTCDate(baseDate.getUTCDate() + dateOffsetDays)

  let breakStart = toAttendanceInstant(baseDate, shift.breakStartTime, tz)
  let breakEnd = toAttendanceInstant(baseDate, shift.breakEndTime, tz)
  if (shift.breakStartTime < shift.startTime) {
    const nextDay = new Date(baseDate)
    nextDay.setUTCDate(nextDay.getUTCDate() + 1)
    breakStart = toAttendanceInstant(nextDay, shift.breakStartTime, tz)
  }
  if (shift.breakEndTime < shift.startTime) {
    const nextDay = new Date(baseDate)
    nextDay.setUTCDate(nextDay.getUTCDate() + 1)
    breakEnd = toAttendanceInstant(nextDay, shift.breakEndTime, tz)
  }
  return { breakStart, breakEnd }
}

function getBreakDurationMinutes(scheduledStart: Date, shift: IAttendanceShiftDTO): number {
  const bounds = getBreakDateTimes(scheduledStart, shift)
  if (!bounds) return 0
  return Math.max(
    0,
    Math.round(
      (bounds.breakEnd.getTime() - bounds.breakStart.getTime()) /
        ATTENDANCE_TIME_RULES.MILLISECONDS_PER_MINUTE,
    ),
  )
}

function getBreakOverlapMinutes(
  rangeStart: Date,
  rangeEnd: Date,
  scheduledStart: Date,
  shift: IAttendanceShiftDTO,
): number {
  const bounds = getBreakDateTimes(scheduledStart, shift)
  if (!bounds) return 0
  const overlapStart = Math.max(rangeStart.getTime(), bounds.breakStart.getTime())
  const overlapEnd = Math.min(rangeEnd.getTime(), bounds.breakEnd.getTime())
  return Math.max(
    0,
    Math.round((overlapEnd - overlapStart) / ATTENDANCE_TIME_RULES.MILLISECONDS_PER_MINUTE),
  )
}

/**
 * Computes attendance metrics strictly clamped inside [scheduledStart, scheduledEnd].
 * No grace period is applied; overtime comes exclusively from approved OT capped by actual stay.
 * Unpaid break overlap is subtracted from work, late, and early-leave minutes so their sum matches shiftNet.
 */
export function computeAttendanceMetrics(
  params: IComputeAttendanceMetricsParams,
): IComputedAttendanceMetrics {
  const {
    checkInAt,
    checkOutAt,
    shift,
    shiftDate,
    approvedOvertimeMinutes = 0,
    isRegionClosed = false,
  } = params

  const { start: scheduledStart, end: scheduledEnd } = getShiftDateTimes(
    new Date(shiftDate),
    shift,
  )

  if (!checkInAt && !checkOutAt) {
    return {
      status: ATTENDANCE_STATUS.ABSENT,
      punchIssue: ATTENDANCE_PUNCH_ISSUE.NONE,
      lateMinutes: 0,
      earlyLeaveMinutes: 0,
      overtimeMinutes: 0,
      totalWorkMinutes: 0,
      totalPaidMinutes: 0,
    }
  }

  if (!checkInAt || !checkOutAt) {
    const punchIssue = !checkInAt
      ? ATTENDANCE_PUNCH_ISSUE.MISSING_CHECK_IN
      : ATTENDANCE_PUNCH_ISSUE.MISSING_CHECK_OUT

    let status: IComputedAttendanceMetrics["status"] = ATTENDANCE_STATUS.ABSENT
    if (!isRegionClosed) {
      if (checkInAt) {
        status =
          checkInAt.getTime() > scheduledStart.getTime()
            ? ATTENDANCE_STATUS.LATE
            : ATTENDANCE_STATUS.ON_TIME
      } else if (checkOutAt) {
        status =
          checkOutAt.getTime() < scheduledEnd.getTime()
            ? ATTENDANCE_STATUS.EARLY_LEAVE
            : ATTENDANCE_STATUS.ON_TIME
      }
    }

    return {
      status,
      punchIssue,
      lateMinutes: 0,
      earlyLeaveMinutes: 0,
      overtimeMinutes: 0,
      totalWorkMinutes: 0,
      totalPaidMinutes: 0,
    }
  }

  const shiftGrossMinutes = getShiftDurationMinutes(shift.startTime, shift.endTime)
  const shiftBreakMinutes = getBreakDurationMinutes(scheduledStart, shift)
  const shiftNetMinutes = Math.max(0, shiftGrossMinutes - shiftBreakMinutes)

  const effStart = new Date(Math.max(checkInAt.getTime(), scheduledStart.getTime()))
  const effEnd = new Date(Math.min(checkOutAt.getTime(), scheduledEnd.getTime()))
  const inShiftGross = Math.max(
    0,
    Math.round((effEnd.getTime() - effStart.getTime()) / ATTENDANCE_TIME_RULES.MILLISECONDS_PER_MINUTE),
  )
  const inShiftBreak =
    inShiftGross > 0 ? getBreakOverlapMinutes(effStart, effEnd, scheduledStart, shift) : 0
  const totalWorkMinutes = Math.min(shiftNetMinutes, Math.max(0, inShiftGross - inShiftBreak))

  const rawLate = Math.max(
    0,
    Math.round(
      (checkInAt.getTime() - scheduledStart.getTime()) /
        ATTENDANCE_TIME_RULES.MILLISECONDS_PER_MINUTE,
    ),
  )
  const lateBreak =
    rawLate > 0 ? getBreakOverlapMinutes(scheduledStart, checkInAt, scheduledStart, shift) : 0
  const lateMinutes = Math.min(shiftNetMinutes, Math.max(0, rawLate - lateBreak))

  const rawEarly = Math.max(
    0,
    Math.round(
      (scheduledEnd.getTime() - checkOutAt.getTime()) /
        ATTENDANCE_TIME_RULES.MILLISECONDS_PER_MINUTE,
    ),
  )
  const earlyBreak =
    rawEarly > 0 ? getBreakOverlapMinutes(checkOutAt, scheduledEnd, scheduledStart, shift) : 0
  const earlyLeaveMinutes = Math.min(shiftNetMinutes, Math.max(0, rawEarly - earlyBreak))

  const actualAfterShiftMinutes = Math.max(
    0,
    Math.round(
      (checkOutAt.getTime() - scheduledEnd.getTime()) /
        ATTENDANCE_TIME_RULES.MILLISECONDS_PER_MINUTE,
    ),
  )
  const overtimeMinutes = Math.min(Math.max(0, approvedOvertimeMinutes), actualAfterShiftMinutes)

  let status: IComputedAttendanceMetrics["status"] = ATTENDANCE_STATUS.ON_TIME
  if (lateMinutes > 0 && earlyLeaveMinutes > 0) {
    status = ATTENDANCE_STATUS.LATE_AND_EARLY_LEAVE
  } else if (lateMinutes > 0) {
    status = ATTENDANCE_STATUS.LATE
  } else if (earlyLeaveMinutes > 0) {
    status = ATTENDANCE_STATUS.EARLY_LEAVE
  }

  return {
    status,
    punchIssue: ATTENDANCE_PUNCH_ISSUE.NONE,
    lateMinutes,
    earlyLeaveMinutes,
    overtimeMinutes,
    totalWorkMinutes,
    totalPaidMinutes: totalWorkMinutes + overtimeMinutes,
  }
}

/** Formats human-readable status tags from record metrics (used by API DTOs, exports, and UI). */
export function buildAttendanceStatusFlags(metrics: {
  lateMinutes?: number
  earlyLeaveMinutes?: number
  overtimeMinutes?: number
  punchIssue?: string
}): string[] {
  const flags: string[] = []
  if (metrics.punchIssue === "MISSING_CHECK_IN") flags.push("MISSING_CHECK_IN")
  if (metrics.punchIssue === "MISSING_CHECK_OUT") flags.push("MISSING_CHECK_OUT")
  if ((metrics.lateMinutes ?? 0) > 0) flags.push("LATE")
  if ((metrics.earlyLeaveMinutes ?? 0) > 0) flags.push("EARLY_LEAVE")
  if ((metrics.overtimeMinutes ?? 0) > 0) flags.push("OVERTIME")
  return flags
}

/** Classifies a single punch timestamp relative to the shift midpoint (<= mid is IN, > mid is OUT). */
export function classifyPunchDirectionByMidpoint(
  punchedAt: Date,
  midpoint: Date,
): (typeof ATTENDANCE_PUNCH_DIRECTION)[keyof typeof ATTENDANCE_PUNCH_DIRECTION] {
  return punchedAt.getTime() <= midpoint.getTime()
    ? ATTENDANCE_PUNCH_DIRECTION.IN
    : ATTENDANCE_PUNCH_DIRECTION.OUT
}
