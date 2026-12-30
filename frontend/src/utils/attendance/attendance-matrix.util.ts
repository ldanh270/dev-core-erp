/** Date and display-format helpers consumed by attendance matrix components. */
import { CHECK_IN_VARIANCE_STATUS } from "@/config/entities/attendance.config"
import { ATTENDANCE_TIME_RULES } from "@/config/rules/attendance.config"
import { i18n } from "@/i18n"
import type { IAttendanceMatrixShift } from "@/types/attendance.types"

import { eachDayOfInterval, format, isAfter, parseISO } from "date-fns"

/** Builds every ISO date key in an inclusive matrix range. */
export function getMatrixDates(start: string, end: string): string[] {
  const startDate = parseISO(start)
  const endDate = parseISO(end)
  if (isAfter(startDate, endDate)) return []
  return eachDayOfInterval({ start: startDate, end: endDate }).map((date) =>
    format(date, "yyyy-MM-dd"),
  )
}

/** Formats an API timestamp in the browser's attendance clock. */
export function formatClock(value?: string): string {
  return value ? format(new Date(value), "HH:mm") : "--:--"
}

/** Formats scheduled-vs-actual check-in variance for a status pill. */
export function formatVariance(shift: IAttendanceMatrixShift): string {
  const value = shift.checkInVarianceMinutes
  if (value === undefined) return i18n.t("attendance:recordsSummary.matrixUtil.notCheckedIn")
  if (shift.status === CHECK_IN_VARIANCE_STATUS.ON_TIME) {
    return i18n.t("attendance:recordsSummary.matrixUtil.onTime")
  }
  const absolute = Math.abs(value)
  const hours = Math.floor(absolute / ATTENDANCE_TIME_RULES.MINUTES_PER_HOUR)
  const minutes = absolute % ATTENDANCE_TIME_RULES.MINUTES_PER_HOUR
  const duration = [
    hours ? i18n.t("attendance:recordsSummary.matrixUtil.hours", { count: hours }) : "",
    minutes ? i18n.t("attendance:recordsSummary.matrixUtil.minutes", { count: minutes }) : "",
  ]
    .filter(Boolean)
    .join(" ")
  return shift.status === CHECK_IN_VARIANCE_STATUS.EARLY
    ? i18n.t("attendance:recordsSummary.matrixUtil.earlyDuration", { duration })
    : i18n.t("attendance:recordsSummary.matrixUtil.lateDuration", { duration })
}
