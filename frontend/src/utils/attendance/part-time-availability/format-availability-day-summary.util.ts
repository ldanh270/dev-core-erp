import { i18n } from "@/i18n"
import { minutesToTime } from "@/lib/utils"
import type { IPartTimeAvailabilityDay } from "@/types/part-time-availability.types"

/**
 * Produces a compact localized summary of one day's availability for list and card displays.
 */
export function formatAvailabilityDaySummary(day: IPartTimeAvailabilityDay | undefined): string {
  if (!day || day.isBusyAllDay) return i18n.t("attendance:partTime.daySummary.busyAllDay")
  if (day.slots.length === 0) return i18n.t("attendance:partTime.daySummary.notDeclared")

  return day.slots
    .map((slot) => `${minutesToTime(slot.startTime)}–${minutesToTime(slot.endTime)}`)
    .join(", ")
}
