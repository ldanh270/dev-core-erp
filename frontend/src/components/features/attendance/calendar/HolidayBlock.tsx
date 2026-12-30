import { useLocale } from "@/hooks/use-locale"
import type { IHoliday } from "@/types/attendance.types"

interface IHolidayBlockProps {
  holiday: IHoliday
}

/**
 * Presentational overlay banner marking a public or company holiday on the weekly calendar.
 */
export function HolidayBlock({ holiday }: IHolidayBlockProps) {
  const { t } = useLocale()

  return (
    <div className="absolute inset-1   z-30 flex flex-col justify-center rounded-lg border-l-4 border-success bg-success/10 px-2.5 py-2 shadow-sm">
      <p className="text-xs/tight font-bold  text-success">
        {t("attendance:scannerCalendar.calendar.holidayLabel")}
      </p>
      <p className="mt-1 text-xs font-semibold text-success/80">{holiday.name}</p>
    </div>
  )
}
