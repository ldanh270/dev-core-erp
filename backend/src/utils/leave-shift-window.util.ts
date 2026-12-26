import { type ILeaveSession, LEAVE_SESSION } from "@/configs/entities/leave.config.ts"

/** Standard fallback 8-hour shift (`08:00–17:00` with `12:00–13:00` break) for unscheduled weekdays. */
export const DEFAULT_VIRTUAL_SHIFT = {
  startTime: 480,
  endTime: 1020,
  breakStartTime: 720,
  breakEndTime: 780,
  workDayValue: 1,
} as const

/** Minimal shift geometry required to compute partial-shift leave fractions. */
export interface IShiftTimeGeometry {
  startTime: number
  endTime: number
  breakStartTime?: number | null
  breakEndTime?: number | null
  workDayValue: number
}

/** Optional custom leave clock range in minutes from midnight (`[0..1440]`). */
export interface ICustomLeaveMinuteRange {
  startMinute?: number | null
  endMinute?: number | null
}

/** Computed leave window, work-day deduction weight, and remaining required work window. */
export interface IShiftLeaveWindowResult {
  leaveStartMinute: number
  leaveEndMinute: number
  fraction: number
  deductedDays: number
  isFullShiftLeave: boolean
  requiredWorkStartMinute: number | null
  requiredWorkEndMinute: number | null
  requiredWorkMinutes: number
}

function roundTwoDecimals(value: number): number {
  return Math.round(Math.max(0, value) * 100) / 100
}

function intervalOverlap(startA: number, endA: number, startB: number, endB: number): number {
  return Math.max(0, Math.min(endA, endB) - Math.max(startA, startB))
}

/**
 * Computes the leave window, fractional `workDayValue` deduction, and remaining required work window
 * for a full-day, morning, afternoon, or custom minute-range leave session on a shift.
 *
 * @param shift - Scheduled or fallback virtual shift boundaries and `workDayValue`.
 * @param session - Requested leave session (`FULL_DAY | MORNING | AFTERNOON | CUSTOM`).
 * @param customRange - Optional `[startMinute, endMinute]` when `session === CUSTOM`.
 * @returns Fractional deduction and remaining required work interval for attendance reconciliation.
 */
export function computeShiftLeaveWindow(
  shift: IShiftTimeGeometry,
  session: ILeaveSession,
  customRange?: ICustomLeaveMinuteRange,
): IShiftLeaveWindowResult {
  const shiftStart = shift.startTime
  const shiftEnd = Math.max(shift.startTime + 1, shift.endTime)
  const hasValidBreak =
    shift.breakStartTime != null &&
    shift.breakEndTime != null &&
    shift.breakStartTime > shiftStart &&
    shift.breakEndTime > shift.breakStartTime &&
    shift.breakEndTime < shiftEnd

  const breakStart = hasValidBreak ? (shift.breakStartTime as number) : null
  const breakEnd = hasValidBreak ? (shift.breakEndTime as number) : null
  const breakMinutes =
    breakStart !== null && breakEnd !== null
      ? intervalOverlap(shiftStart, shiftEnd, breakStart, breakEnd)
      : 0
  const totalShiftWorkMinutes = Math.max(1, shiftEnd - shiftStart - breakMinutes)
  const midpoint = Math.round((shiftStart + shiftEnd) / 2)

  let leaveStartMinute = shiftStart
  let leaveEndMinute = shiftEnd

  if (session === LEAVE_SESSION.MORNING) {
    leaveStartMinute = shiftStart
    leaveEndMinute = breakStart ?? midpoint
  } else if (session === LEAVE_SESSION.AFTERNOON) {
    leaveStartMinute = breakEnd ?? midpoint
    leaveEndMinute = shiftEnd
  } else if (session === LEAVE_SESSION.CUSTOM) {
    const rawStart = customRange?.startMinute ?? shiftStart
    const rawEnd = customRange?.endMinute ?? shiftEnd
    leaveStartMinute = Math.max(shiftStart, Math.min(shiftEnd, rawStart))
    leaveEndMinute = Math.max(leaveStartMinute, Math.min(shiftEnd, rawEnd))
  }

  const grossLeaveOverlap = intervalOverlap(leaveStartMinute, leaveEndMinute, shiftStart, shiftEnd)
  const leaveBreakOverlap =
    breakStart !== null && breakEnd !== null
      ? intervalOverlap(leaveStartMinute, leaveEndMinute, breakStart, breakEnd)
      : 0
  const netLeaveWorkMinutes = Math.max(0, grossLeaveOverlap - leaveBreakOverlap)
  const fraction =
    session === LEAVE_SESSION.FULL_DAY
      ? 1
      : Math.min(1, Math.max(0, netLeaveWorkMinutes / totalShiftWorkMinutes))
  const deductedDays = roundTwoDecimals(shift.workDayValue * fraction)
  const isFullShiftLeave = fraction >= 0.999 || deductedDays >= roundTwoDecimals(shift.workDayValue)
  const requiredWorkMinutes = Math.max(0, totalShiftWorkMinutes - netLeaveWorkMinutes)

  if (isFullShiftLeave) {
    return {
      leaveStartMinute,
      leaveEndMinute,
      fraction: 1,
      deductedDays: roundTwoDecimals(shift.workDayValue),
      isFullShiftLeave: true,
      requiredWorkStartMinute: null,
      requiredWorkEndMinute: null,
      requiredWorkMinutes: 0,
    }
  }

  // Determine remaining contiguous required work window when leave covers the start or end of shift.
  let requiredWorkStartMinute = shiftStart
  let requiredWorkEndMinute = shiftEnd

  if (leaveStartMinute <= shiftStart) {
    requiredWorkStartMinute =
      breakStart !== null &&
      breakEnd !== null &&
      leaveEndMinute >= breakStart &&
      leaveEndMinute <= breakEnd
        ? breakEnd
        : leaveEndMinute
  }
  if (leaveEndMinute >= shiftEnd) {
    requiredWorkEndMinute =
      breakStart !== null &&
      breakEnd !== null &&
      leaveStartMinute >= breakStart &&
      leaveStartMinute <= breakEnd
        ? breakStart
        : leaveStartMinute
  }

  return {
    leaveStartMinute,
    leaveEndMinute,
    fraction,
    deductedDays,
    isFullShiftLeave: false,
    requiredWorkStartMinute,
    requiredWorkEndMinute,
    requiredWorkMinutes,
  }
}
