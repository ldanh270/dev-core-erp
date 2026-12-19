import { Badge } from "@/components/ui/badge"
import type { WeeklyScheduleSettingsFormValues } from "@/hooks/attendance/use-weekly-schedule-config-form"
import { useLocale } from "@/hooks/use-locale"

import { type Control, useWatch } from "react-hook-form"

/** Props accepted by `SchedulePreviewBadge`. */
export interface ISchedulePreviewBadgeProps {
  control: Control<WeeklyScheduleSettingsFormValues>
}

/** Preview badge reflecting the live trigger schedule human-readable label. */
export function SchedulePreviewBadge({ control }: ISchedulePreviewBadgeProps) {
  const { t } = useLocale()
  const triggerDayOfWeek = useWatch({ control, name: "triggerDayOfWeek" })
  const triggerHour = useWatch({ control, name: "triggerHour" })
  const triggerMinute = useWatch({ control, name: "triggerMinute" })

  const getDayOfWeekFullText = (dayOfWeek: number): string => {
    switch (dayOfWeek) {
      case 0:
        return t("calendar.weekdaysFull.sun")
      case 1:
        return t("calendar.weekdaysFull.mon")
      case 2:
        return t("calendar.weekdaysFull.tue")
      case 3:
        return t("calendar.weekdaysFull.wed")
      case 4:
        return t("calendar.weekdaysFull.thu")
      case 5:
        return t("calendar.weekdaysFull.fri")
      case 6:
        return t("calendar.weekdaysFull.sat")
      default:
        return t("calendar.unknownWeekday")
    }
  }

  const dayLabel = triggerDayOfWeek !== undefined ? getDayOfWeekFullText(triggerDayOfWeek) : "..."
  const hour = triggerHour?.toString().padStart(2, "0") || "00"
  const minute = triggerMinute?.toString().padStart(2, "0") || "00"

  return (
    <Badge
      variant="secondary"
      className="rounded-full border-primary/10 bg-primary/5 px-3.5 py-1 text-xs font-normal text-primary"
    >
      {t("attendance:holidaysShifts.weeklySchedules.config.previewBadge", {
        day: dayLabel,
        hour,
        minute,
      })}
    </Badge>
  )
}
