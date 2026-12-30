import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useLocale } from "@/hooks/use-locale"

import { CalendarClock, Info, Settings2 } from "lucide-react"

/**
 * Renders the contextual sidebar explaining monthly payroll cycle cutoffs and automation windows.
 */
export function CycleContextPanel() {
  const { t } = useLocale()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="size-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Settings2 className="size-4 text-primary" strokeWidth={2} />
          </div>
          <h3 className="text-lg font-medium tracking-tight">
            {t("payroll:managementPayslips.cycle.context.title")}
          </h3>
        </div>
        <p className="text-muted-foreground text-sm/relaxed">
          {t("payroll:managementPayslips.cycle.context.description")}
        </p>
      </div>

      <Separator className="bg-border/50" />

      <div className="flex items-start gap-3">
        <CalendarClock className="size-4 text-muted-foreground mt-0.5" strokeWidth={2} />
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <h4 className="text-sm font-medium text-foreground">
              {t("payroll:managementPayslips.cycle.context.automationTitle")}
            </h4>
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="size-3.5 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs text-xs">
                  {t("payroll:managementPayslips.cycle.context.automationTooltip")}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <p className="text-xs/relaxed text-muted-foreground">
            {t("payroll:managementPayslips.cycle.context.automationDescription")}
          </p>
        </div>
      </div>
    </div>
  )
}
