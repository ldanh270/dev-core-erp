/** Controls employee filtering and week selection for the company work-schedule table. */
import { DatePicker } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLocale } from "@/hooks/use-locale"
import { formatDateParam } from "@/utils/attendance/format-date-param"

import { CalendarDays, ChevronLeft, ChevronRight, Search } from "lucide-react"

type WeekMoveDirection = -1 | 1

const PREVIOUS_WEEK_DIRECTION: WeekMoveDirection = -1
const NEXT_WEEK_DIRECTION: WeekMoveDirection = 1

interface IWorkScheduleToolbarProps {
  employeeSearch: string
  selectedDate: Date
  weekRangeLabel: string
  onEmployeeSearchChange: (value: string) => void
  onMoveWeek: (direction: WeekMoveDirection) => void
  onSelectedDateChange: (value: string) => void
}

/** Renders search, schedule-type filter, and action controls for the company work schedule view. */
export function WorkScheduleToolbar({
  employeeSearch,
  selectedDate,
  weekRangeLabel,
  onEmployeeSearchChange,
  onMoveWeek,
  onSelectedDateChange,
}: IWorkScheduleToolbarProps) {
  const { t } = useLocale()

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-10 items-center gap-2 rounded-full border border-border bg-muted/30 px-3.5 text-sm font-semibold text-foreground shadow-xs">
          <CalendarDays className="size-4  text-primary shrink-0" />
          <span>{weekRangeLabel}</span>
        </div>
        <div className="w-44">
          <DatePicker
            value={formatDateParam(selectedDate)}
            size="default"
            clearable={false}
            onChange={(val) => {
              if (val) onSelectedDateChange(val)
            }}
          />
        </div>
        <div className="relative w-72 max-w-full">
          <Search className="absolute top-1/2 left-4 size-4  -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label={t("attendance:scannerCalendar.toolbar.searchAriaLabel")}
            className="pl-10"
            placeholder={t("attendance:scannerCalendar.toolbar.searchPlaceholder")}
            value={employeeSearch}
            onChange={(event) => {
              onEmployeeSearchChange(event.target.value)
            }}
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button
          aria-label={t("attendance:scannerCalendar.toolbar.previousWeek")}
          variant="outline"
          size="icon"
          className="size-10  rounded-full"
          onClick={() => {
            onMoveWeek(PREVIOUS_WEEK_DIRECTION)
          }}
        >
          <ChevronLeft className="size-4 " />
        </Button>
        <Button
          aria-label={t("attendance:scannerCalendar.toolbar.nextWeek")}
          variant="outline"
          size="icon"
          className="size-10  rounded-full"
          onClick={() => {
            onMoveWeek(NEXT_WEEK_DIRECTION)
          }}
        >
          <ChevronRight className="size-4 " />
        </Button>
      </div>
    </div>
  )
}
