import { Badge } from "@/components/ui/badge"
import { getDayOfWeekFullLabel } from "@/config/entities/attendance.config"
import type { WeeklyScheduleSettingsFormValues } from "@/hooks/attendance/use-weekly-schedule-config-form"

import { type Control, useWatch } from "react-hook-form"

/** Props accepted by `SchedulePreviewBadge`. */
export interface ISchedulePreviewBadgeProps {
  control: Control<WeeklyScheduleSettingsFormValues>
}

/** Preview badge reflecting the live trigger schedule human-readable label. */
export function SchedulePreviewBadge({ control }: ISchedulePreviewBadgeProps) {
  const triggerDayOfWeek = useWatch({ control, name: "triggerDayOfWeek" })
  const triggerHour = useWatch({ control, name: "triggerHour" })
  const triggerMinute = useWatch({ control, name: "triggerMinute" })

  const dayLabel = triggerDayOfWeek !== undefined ? getDayOfWeekFullLabel(triggerDayOfWeek) : "..."

  return (
    <Badge
      variant="secondary"
      className="rounded-full border-primary/10 bg-primary/5 px-3.5 py-1 text-xs font-normal text-primary"
    >
      Kích hoạt {dayLabel} hàng tuần lúc {triggerHour?.toString().padStart(2, "0") || "00"}:
      {triggerMinute?.toString().padStart(2, "0") || "00"}
    </Badge>
  )
}
