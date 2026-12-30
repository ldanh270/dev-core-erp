import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"

interface IAttendanceMonthPickerProps {
  year: number
  month: number
  onPrev: () => void
  onNext: () => void
  className?: string
}

function getMonthKey(month: number) {
  switch (month) {
    case 0:
      return "calendar.months.m0" as const
    case 1:
      return "calendar.months.m1" as const
    case 2:
      return "calendar.months.m2" as const
    case 3:
      return "calendar.months.m3" as const
    case 4:
      return "calendar.months.m4" as const
    case 5:
      return "calendar.months.m5" as const
    case 6:
      return "calendar.months.m6" as const
    case 7:
      return "calendar.months.m7" as const
    case 8:
      return "calendar.months.m8" as const
    case 9:
      return "calendar.months.m9" as const
    case 10:
      return "calendar.months.m10" as const
    case 11:
      return "calendar.months.m11" as const
    default:
      return "calendar.unknownMonth" as const
  }
}

/**
 * Presentational month/year navigator used in attendance matrix and summary toolbars.
 */
export function AttendanceMonthPicker({
  year,
  month,
  onPrev,
  onNext,
  className,
}: IAttendanceMonthPickerProps) {
  const { t } = useLocale()

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Button
        variant="outline"
        size="icon"
        className="rounded-full size-9 shrink-0"
        aria-label={t("attendance:recordsSummary.monthPicker.prevMonthAriaLabel")}
        onClick={onPrev}
      >
        <ChevronLeft className="size-4" />
      </Button>

      <div className="flex h-9 items-center justify-center min-w-36 px-4 rounded-full border border-border bg-muted/30 text-sm font-semibold text-foreground shadow-xs">
        <CalendarDays className="size-4 text-muted-foreground mr-2 shrink-0" />
        <span>
          {t(getMonthKey(month))} {year}
        </span>
      </div>

      <Button
        variant="outline"
        size="icon"
        className="rounded-full size-9 shrink-0"
        aria-label={t("attendance:recordsSummary.monthPicker.nextMonthAriaLabel")}
        onClick={onNext}
      >
        <ChevronRight className="size-4" />
      </Button>
    </div>
  )
}
