import { DatePicker } from "@/components/common"
import { Button } from "@/components/ui/button"
import { CALENDAR_WEEK_DAY_COUNT } from "@/config/rules/calendar.config"
import { useLocale } from "@/hooks/use-locale"
import { addDays } from "@/utils/attendance/add-days"
import { formatDateParam } from "@/utils/attendance/format-date-param"

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"

/** Props for the weekly schedule toolbar controls. */
export interface ICompanyWorkSchedulesToolbarProps {
  weekRangeLabel: string
  selectedDate: Date
  onSelectDate: (date: Date) => void
}

/**
 * Presentational week-picker and prev/next navigation toolbar for company work schedules.
 *
 * @param props - Current week label, selected date, and date-change callback.
 */
export function CompanyWorkSchedulesToolbar({
  weekRangeLabel,
  selectedDate,
  onSelectDate,
}: ICompanyWorkSchedulesToolbarProps) {
  const { t } = useLocale()

  return (
    <div className="flex items-center gap-2 shrink-0">
      <div className="flex h-10 items-center gap-2 rounded-full border border-border bg-muted/30 px-3.5 text-sm font-semibold text-foreground shadow-xs">
        <CalendarDays className="size-4 text-primary shrink-0" />
        <span>{weekRangeLabel}</span>
      </div>
      <div className="w-44">
        <DatePicker
          value={formatDateParam(selectedDate)}
          size="default"
          clearable={false}
          onChange={(val) => {
            if (val) onSelectDate(new Date(val))
          }}
        />
      </div>
      <Button
        aria-label={t("attendance:scannerCalendar.toolbar.previousWeek")}
        variant="outline"
        size="icon"
        className="rounded-full size-10 shrink-0"
        onClick={() => onSelectDate(addDays(selectedDate, -1 * CALENDAR_WEEK_DAY_COUNT))}
      >
        <ChevronLeft className="size-4" />
      </Button>
      <Button
        aria-label={t("attendance:scannerCalendar.toolbar.nextWeek")}
        variant="outline"
        size="icon"
        className="rounded-full size-10 shrink-0"
        onClick={() => onSelectDate(addDays(selectedDate, CALENDAR_WEEK_DAY_COUNT))}
      >
        <ChevronRight className="size-4" />
      </Button>
    </div>
  )
}
