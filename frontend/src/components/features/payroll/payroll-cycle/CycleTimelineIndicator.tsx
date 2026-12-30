import type { SettingsFormValues } from "@/hooks/payroll/use-payroll-cycle-form"
import { useLocale } from "@/hooks/use-locale"

import { type Control, useWatch } from "react-hook-form"

/** Props contract for `CycleTimelineIndicator`. */
export interface ICycleTimelineIndicatorProps {
  control: Control<SettingsFormValues>
}

/**
 * Displays a live summary banner illustrating the monthly auto-generate and auto-approve dates.
 *
 * @param props - React Hook Form control used to watch `triggerDay` and `approvalDay` (`ICycleTimelineIndicatorProps`).
 */
export function CycleTimelineIndicator({ control }: ICycleTimelineIndicatorProps) {
  const { t } = useLocale()
  const triggerDay = useWatch({ control, name: "triggerDay" })
  const approvalDay = useWatch({ control, name: "approvalDay" })

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs">
      <div className="flex items-center gap-2 font-medium text-primary">
        <span className="size-2 rounded-full bg-primary animate-pulse" />
        {t("payroll:managementPayslips.cycle.timeline.title")}
      </div>
      <p className="text-muted-foreground leading-relaxed">
        {t("payroll:managementPayslips.cycle.timeline.prefix")}
        <strong className="text-foreground">{triggerDay}</strong>
        {t("payroll:managementPayslips.cycle.timeline.middle")}
        <strong className="text-foreground">{approvalDay}</strong>
        {t("payroll:managementPayslips.cycle.timeline.suffix")}
      </p>
    </div>
  )
}
