import { HOLIDAY_TYPE_LABELS, type IHolidayType } from "@/config/entities/attendance.config"
import { i18n } from "@/i18n"

/** Resolves a holiday type enum to its localized display label. */
export function getHolidayTypeLabel(type: IHolidayType): string {
  return HOLIDAY_TYPE_LABELS.get(type) ?? i18n.t("attendance:scannerCalendar.holidayType.unknown")
}
