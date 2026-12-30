/** Formats a date as YYYY-MM-DD for API query params and map keys. */
export function formatDateParam(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")

  return `${date.getFullYear()}-${month}-${day}`
}

/**
 * Formats a `Date` as `YYYY-MM-DD` within an IANA timezone, falling back to local
 * formatting if the runtime rejects the timezone identifier.
 */
export function formatDateParamInTimeZone(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date)
  } catch {
    return formatDateParam(date)
  }
}
