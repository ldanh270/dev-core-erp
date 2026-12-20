import { ATTENDANCE_TIME_RULES } from "@/configs/rules/attendance.config.ts"
import type { IAttendanceShiftDTO } from "@/types/attendance.types.ts"
import {
  getAttendanceClockMinutes,
  toAttendanceInstant,
} from "@/utils/attendance/attendance-time-zone.util.ts"

/** Shift duration in minutes — handles overnight shifts that cross midnight. */
export function getShiftDurationMinutes(startTime: number, endTime: number): number {
  if (endTime >= startTime) {
    return endTime - startTime
  }
  return ATTENDANCE_TIME_RULES.MINUTES_PER_DAY - startTime + endTime
}

/** True when current clock time falls inside the shift's minute window (inclusive). */
export function isWithinShiftWindow(
  currentMinutes: number,
  startTime: number,
  endTime: number,
): boolean {
  if (endTime >= startTime) {
    return currentMinutes >= startTime && currentMinutes <= endTime
  }
  return currentMinutes >= startTime || currentMinutes <= endTime
}

/** Extract minutes-since-midnight from a Date in the attendance timezone. */
export function getMinutesFromDateTime(date: Date): number {
  return getAttendanceClockMinutes(date)
}

/** Exact match check for scheduled vs actual start/end — drives RealShift.isMatched. */
export function isActualShiftMatched(
  actualStartTime: number,
  actualEndTime: number,
  shift: IAttendanceShiftDTO | null | undefined,
): boolean {
  return Boolean(shift && actualStartTime === shift.startTime && actualEndTime === shift.endTime)
}

/** Type guard for cross-midnight shifts where endTime < startTime. */
export function isOvernightShift(
  shift: IAttendanceShiftDTO | null | undefined,
): shift is IAttendanceShiftDTO {
  return Boolean(shift && shift.endTime < shift.startTime)
}

/** Convert minute-based shift template to concrete Date objects on a calendar day. */
export function getShiftDateTimes(
  baseDate: Date,
  shift: IAttendanceShiftDTO,
): { start: Date; end: Date } {
  const start = toAttendanceInstant(baseDate, shift.startTime)
  const end = toAttendanceInstant(baseDate, shift.endTime)
  if (shift.endTime < shift.startTime) {
    end.setUTCDate(end.getUTCDate() + 1)
  }

  return { start, end }
}
