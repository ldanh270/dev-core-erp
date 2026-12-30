import { getAttendanceDateOnly } from "@/utils/attendance/attendance-time-zone.util.ts"

/** Executes the get seed employee shift dates seeding step. */
export function getSeedEmployeeShiftDates(now: Date): Date[] {
  const end = getAttendanceDateOnly(now)
  const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - 3, 1))
  const dates: Date[] = []
  for (const date = new Date(start); date <= end; date.setUTCDate(date.getUTCDate() + 1)) {
    dates.push(new Date(date))
  }
  return dates
}
