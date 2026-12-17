import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useLocale } from "@/hooks/use-locale"

import { CalendarClock, Info, Settings2 } from "lucide-react"

/** Context explanatory panel for weekly schedule automated run settings. */
export function WeeklyScheduleConfigContextPanel() {
  const { t } = useLocale()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-4 flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
            <Settings2 className="size-4 text-primary" strokeWidth={2} />
          </div>
          <h3 className="text-lg font-medium tracking-tight">
            {t("attendance:holidaysShifts.weeklySchedules.config.contextPanel.systemConfigTitle")}
          </h3>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {t(
            "attendance:holidaysShifts.weeklySchedules.config.contextPanel.systemConfigDescription",
          )}
        </p>
      </div>

      <Separator className="bg-border/50" />

      <div className="flex items-start gap-3">
        <CalendarClock className="mt-0.5 size-4 text-muted-foreground" strokeWidth={2} />
        <div>
          <div className="mb-1 flex items-center gap-1.5">
            <h4 className="text-sm font-medium text-foreground">
              {t("attendance:holidaysShifts.weeklySchedules.config.contextPanel.automationTitle")}
            </h4>
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="size-3.5 cursor-help text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs text-xs">
                  {t(
                    "attendance:holidaysShifts.weeklySchedules.config.contextPanel.automationTooltip",
                  )}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {t(
              "attendance:holidaysShifts.weeklySchedules.config.contextPanel.automationDescription",
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
