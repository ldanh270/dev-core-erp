import { DAY_OF_WEEK_LABELS } from "@/config/entities/attendance.config"
import { i18n } from "@/i18n"

/** Resolves a day-of-week index to its localized short label. */
export function getDayLabel(dayOfWeek: number): string {
  return DAY_OF_WEEK_LABELS.get(dayOfWeek) ?? i18n.t("common:calendar.unknownWeekday")
}
