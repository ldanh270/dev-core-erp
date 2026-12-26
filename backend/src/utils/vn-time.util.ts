/** Canonical business timezone for Vietnamese HR/leave calendar boundaries (`UTC+07:00`). */
export const VN_BUSINESS_TIMEZONE = "Asia/Ho_Chi_Minh" as const

/** Decomposed local date and clock components in `Asia/Ho_Chi_Minh`. */
export interface IVnDateParts {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  minutesOfDay: number
  dateKey: string
  utcMidnight: Date
}

const vnFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: VN_BUSINESS_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

/**
 * Extracts calendar year, month, day, and minutes-from-midnight in `Asia/Ho_Chi_Minh`.
 * Prevents midnight-to-07:00 UTC rollover bugs on New Year's Day and same-day leave cutoffs.
 *
 * @param instant - Reference timestamp (defaults to `new Date()`).
 * @returns Structured Vietnam-local calendar and clock parts.
 */
export function getVnDateParts(instant: Date = new Date()): IVnDateParts {
  const parts = vnFormatter.formatToParts(instant)
  const lookup = new Map(parts.map((p) => [p.type, p.value]))

  const year = Number(lookup.get("year"))
  const month = Number(lookup.get("month"))
  const day = Number(lookup.get("day"))
  const hour = Number(lookup.get("hour") ?? 0)
  const minute = Number(lookup.get("minute") ?? 0)
  const dateKey = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`

  return {
    year,
    month,
    day,
    hour,
    minute,
    minutesOfDay: hour * 60 + minute,
    dateKey,
    utcMidnight: new Date(Date.UTC(year, month - 1, day)),
  }
}

/**
 * Returns the current calendar year in `Asia/Ho_Chi_Minh`.
 */
export function getVnCurrentYear(instant: Date = new Date()): number {
  return getVnDateParts(instant).year
}
