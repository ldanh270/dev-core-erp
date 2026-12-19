import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"

import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react"

interface IHolidaysYearToolbarProps {
  year: number
  isAdmin: boolean
  onPreviousYear: () => void
  onNextYear: () => void
  onOpenCreate: () => void
}

/**
 * Presenter toolbar for navigating between calendar years and triggering holiday creation.
 * Encapsulates previous/next year controls and administrative action permissions.
 */
export function HolidaysYearToolbar({
  year,
  isAdmin,
  onPreviousYear,
  onNextYear,
  onOpenCreate,
}: IHolidaysYearToolbarProps) {
  const { t } = useLocale()

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <CalendarDays className="size-4 text-muted-foreground" />
        <span className="font-semibold text-foreground">
          {t("attendance:holidaysShifts.holidays.toolbar.yearLabel", { year })}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {isAdmin ? (
          <Button
            size="default"
            className="rounded-full shadow-xs gap-1.5 font-semibold cursor-pointer"
            onClick={onOpenCreate}
          >
            <Plus className="size-4" />
            {t("attendance:holidaysShifts.holidays.toolbar.addHoliday")}
          </Button>
        ) : null}
        <Button
          variant="outline"
          size="icon"
          className="rounded-full size-8 cursor-pointer"
          onClick={onPreviousYear}
          aria-label={t("datePicker.prevYear")}
        >
          <ChevronLeft className="size-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="rounded-full size-8 cursor-pointer"
          onClick={onNextYear}
          aria-label={t("datePicker.nextYear")}
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}
