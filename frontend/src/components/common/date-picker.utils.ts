/** Ordered weekday translation keys starting Monday for calendar headers. */
export const CALENDAR_WEEKDAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const

/** Ordered month translation keys indexed 0..11 matching `Date#getMonth`. */
export const CALENDAR_MONTH_KEYS = [
  "m0",
  "m1",
  "m2",
  "m3",
  "m4",
  "m5",
  "m6",
  "m7",
  "m8",
  "m9",
  "m10",
  "m11",
] as const

/**
 * Converts an ISO `YYYY-MM-DD` date string into `DD/MM/YYYY` display format.
 * Returns the original string unchanged when it does not match the three-part ISO pattern.
 *
 * @param dateStr - ISO calendar date string, or `null`/empty when unset.
 * @returns Formatted `DD/MM/YYYY` string, or `""` when input is empty.
 */
export function formatDisplayDate(dateStr?: string | null): string {
  if (!dateStr) return ""
  const parts = dateStr.split("-")
  if (parts.length === 3) {
    const [y, m, d] = parts
    return `${d}/${m}/${y}`
  }
  return dateStr
}

/**
 * Parses an ISO `YYYY-MM-DD` date string into a local-midnight `Date` instance
 * to avoid UTC timezone day-shift artifacts in calendar rendering.
 *
 * @param dateStr - ISO calendar date string, or `null`/empty when unset.
 * @returns Parsed local `Date` instance, or `null` if input is empty or malformed.
 */
export function parseDate(dateStr?: string | null): Date | null {
  if (!dateStr) return null
  const parts = dateStr.split("-")
  if (parts.length === 3) {
    const y = parseInt(parts[0], 10)
    const m = parseInt(parts[1], 10) - 1
    const d = parseInt(parts[2], 10)
    return new Date(y, m, d)
  }
  return null
}

/**
 * Serializes a local `Date` instance into a zero-padded ISO `YYYY-MM-DD` calendar string.
 *
 * @param d - Local `Date` object whose year, month, and day fields should be serialized.
 * @returns ISO calendar string formatted as `YYYY-MM-DD`.
 */
export function formatDateToIso(d: Date): string {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}
