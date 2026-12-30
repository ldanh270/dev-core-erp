import type { CalendarTab } from "@/config/rules/calendar.config"
import { useLocale } from "@/hooks/use-locale"

interface ICalendarLegendProps {
  activeTab: CalendarTab
  showAllShifts: boolean
}

/**
 * Presentational color-key legend explaining planned shift, actual punch, and holiday blocks.
 */
export function CalendarLegend({ activeTab, showAllShifts }: ICalendarLegendProps) {
  const { t } = useLocale()
  const showPlannedLegend = showAllShifts && activeTab === "planned"
  const showActualLegend = !showPlannedLegend && activeTab === "actual"

  return !showPlannedLegend && !showActualLegend ? null : (
    <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <span
          className={`size-2.5  rounded-full ${showPlannedLegend ? "bg-primary" : "bg-success"}`}
        />
        {showPlannedLegend
          ? t("attendance:scannerCalendar.calendar.legend.myShift")
          : t("attendance:scannerCalendar.calendar.legend.plannedOrMatched")}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          className={`size-2.5  rounded-full ${showPlannedLegend ? "bg-muted" : "bg-warning"}`}
        />
        {showPlannedLegend
          ? t("attendance:scannerCalendar.calendar.legend.otherShift")
          : t("attendance:scannerCalendar.calendar.legend.offShiftActual")}
      </span>
    </div>
  )
}
