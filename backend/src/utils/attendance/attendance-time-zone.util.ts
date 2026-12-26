/** Centralizes conversion between persisted instants and IANA attendance timezones. */
import { ATTENDANCE_TIME_RULES } from "@/configs/rules/attendance.config.ts"

import tzLookup from "tz-lookup"

export interface IAttendanceLocalParts {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
  /** 0 = Sunday ... 6 = Saturday */
  dayOfWeek: number
}

/** Validates an IANA timezone identifier via Intl.DateTimeFormat. */
export function isValidTimeZone(timeZone: string): boolean {
  if (!timeZone || typeof timeZone !== "string") return false
  try {
    new Intl.DateTimeFormat("en-US", { timeZone })
    return true
  } catch {
    return false
  }
}

/** Resolves a shift/location timezone, falling back to the configured default. */
export function resolveAttendanceTimeZone(timeZone?: string | null): string {
  if (timeZone && isValidTimeZone(timeZone)) return timeZone
  return ATTENDANCE_TIME_RULES.TIME_ZONE
}

/** Derives an IANA timezone from geographic coordinates during shift setup (offline). */
export function suggestTimeZoneFromCoordinates(lat: number, lng: number): string {
  try {
    const resolved = tzLookup(lat, lng)
    return isValidTimeZone(resolved) ? resolved : ATTENDANCE_TIME_RULES.TIME_ZONE
  } catch {
    return ATTENDANCE_TIME_RULES.TIME_ZONE
  }
}

/** Breaks a UTC instant into local wall-clock calendar and time parts for a timezone. */
export function getAttendanceLocalParts(
  value: Date | string,
  timeZone: string = ATTENDANCE_TIME_RULES.TIME_ZONE,
): IAttendanceLocalParts {
  const tz = resolveAttendanceTimeZone(timeZone)
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    weekday: "short",
    hourCycle: "h23",
  }).formatToParts(new Date(value))

  const readNum = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0)
  const weekday = parts.find((part) => part.type === "weekday")?.value ?? "Sun"
  const weekdayMap = new Map<string, number>([
    ["Sun", 0],
    ["Mon", 1],
    ["Tue", 2],
    ["Wed", 3],
    ["Thu", 4],
    ["Fri", 5],
    ["Sat", 6],
  ])

  return {
    year: readNum("year"),
    month: readNum("month"),
    day: readNum("day"),
    hour: readNum("hour"),
    minute: readNum("minute"),
    second: readNum("second"),
    dayOfWeek: weekdayMap.get(weekday) ?? 0,
  }
}

/**
 * Computes the timezone's offset from UTC (in minutes, e.g. +420 for Asia/Ho_Chi_Minh,
 * -240 for America/New_York during EDT) at the given instant.
 */
export function getTimeZoneOffsetMinutes(
  instant: Date,
  timeZone: string = ATTENDANCE_TIME_RULES.TIME_ZONE,
): number {
  const parts = getAttendanceLocalParts(instant, timeZone)
  const asUtcMs = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  )
  return Math.round((asUtcMs - instant.getTime()) / ATTENDANCE_TIME_RULES.MILLISECONDS_PER_MINUTE)
}

/** Converts a stored instant to minutes from midnight in the given timezone. */
export function getAttendanceClockMinutes(
  value: Date | string,
  timeZone: string = ATTENDANCE_TIME_RULES.TIME_ZONE,
): number {
  const parts = getAttendanceLocalParts(value, timeZone)
  return parts.hour * ATTENDANCE_TIME_RULES.MINUTES_PER_HOUR + parts.minute
}

/** Returns the attendance calendar date at UTC midnight for stable persisted date keys. */
export function getAttendanceDateOnly(
  value: Date | string,
  timeZone: string = ATTENDANCE_TIME_RULES.TIME_ZONE,
): Date {
  const parts = getAttendanceLocalParts(value, timeZone)
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day))
}

/** Formats a stored instant as HH:mm:ss in the given timezone. */
export function formatAttendanceClockTime(
  value: Date | string,
  timeZone: string = ATTENDANCE_TIME_RULES.TIME_ZONE,
): string {
  const tz = resolveAttendanceTimeZone(timeZone)
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(new Date(value))
}

/**
 * Creates a UTC instant whose wall-clock time matches `(date, minutes)` in `timeZone`.
 * Uses two-pass offset resolution so DST transition days resolve accurately without
 * hardcoding a static UTC offset.
 */
export function toAttendanceInstant(
  date: Date,
  minutes: number,
  timeZone: string = ATTENDANCE_TIME_RULES.TIME_ZONE,
): Date {
  const tz = resolveAttendanceTimeZone(timeZone)
  const wallUtcGuessMs = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    0,
    minutes,
  )
  const firstOffsetMs =
    getTimeZoneOffsetMinutes(new Date(wallUtcGuessMs), tz) *
    ATTENDANCE_TIME_RULES.MILLISECONDS_PER_MINUTE
  const firstPass = new Date(wallUtcGuessMs - firstOffsetMs)
  const refinedOffsetMs =
    getTimeZoneOffsetMinutes(firstPass, tz) * ATTENDANCE_TIME_RULES.MILLISECONDS_PER_MINUTE
  return new Date(wallUtcGuessMs - refinedOffsetMs)
}
