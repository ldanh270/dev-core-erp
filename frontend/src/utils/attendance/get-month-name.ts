import { MONTH_LABELS } from "@/config/entities/attendance.config"
import { i18n } from "@/i18n"

/** Resolves a zero-based month index to its localized display name. */
export function getMonthName(month: number): string {
  return MONTH_LABELS.get(month) ?? i18n.t("common:calendar.unknownMonth")
}
