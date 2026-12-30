import type { ICalendarHourRange } from "@/config/rules/calendar.config"
import { useLocale } from "@/hooks/use-locale"
import { cn, minutesToTime } from "@/lib/utils"
import type { IAttendanceRecord, IScheduleDay } from "@/types/attendance.types"
import { getCalendarRangeStyle } from "@/utils/attendance/get-calendar-range-style"
import { getMinutesFromDateTime } from "@/utils/attendance/get-minutes-from-date-time"
import { isActualShiftMatched } from "@/utils/attendance/is-actual-shift-matched"

interface IActualWorkBlockProps {
  record: IAttendanceRecord
  scheduleDay?: IScheduleDay
  hourRange?: ICalendarHourRange
  labelPlacement?: "default" | "top" | "bottom"
}

/**
 * Presentational timetable block rendering an employee's recorded actual check-in/out interval.
 */
export function ActualWorkBlock({
  record,
  scheduleDay,
  hourRange,
  labelPlacement = "default",
}: IActualWorkBlockProps) {
  const { t } = useLocale()
  const actualStart = getMinutesFromDateTime(record.checkInAt)
  const actualEnd = getMinutesFromDateTime(record.checkOutAt)
  const actualStyle =
    actualStart !== undefined && actualEnd !== undefined
      ? getCalendarRangeStyle(actualStart, actualEnd, hourRange)
      : undefined
  const isMatched = record.realShift?.isMatched ?? isActualShiftMatched(record, scheduleDay)
  const overlaysPlanned = labelPlacement === "bottom"

  return actualStart === undefined || actualEnd === undefined || !actualStyle ? null : (
    <div
      className={cn(
        "absolute z-20 flex flex-col rounded-lg border-l-4 px-2.5 py-2 shadow-sm",
        overlaysPlanned ? "inset-x-1" : "inset-x-3",
        labelPlacement === "bottom" && "justify-end",
        isMatched
          ? "border-success bg-success/15 text-success"
          : "border-warning bg-warning/15 text-warning",
      )}
      style={actualStyle}
    >
      <p className="truncate text-xs/tight font-bold ">
        {isMatched
          ? t("attendance:scannerCalendar.calendar.actualBlock.onShift")
          : t("attendance:scannerCalendar.calendar.actualBlock.actualTime")}
      </p>
      <p className="mt-0.5 text-xs font-semibold opacity-80">
        {minutesToTime(actualStart)}–{minutesToTime(actualEnd)}
      </p>
    </div>
  )
}
