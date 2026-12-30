import type { ICalendarHourRange } from "@/config/rules/calendar.config"
import { cn, minutesToTime } from "@/lib/utils"
import type { IScheduleDay } from "@/types/attendance.types"
import { getCalendarRangeStyle } from "@/utils/attendance/get-calendar-range-style"

interface IPlannedShiftBlockProps {
  scheduleDay: IScheduleDay
  hourRange?: ICalendarHourRange
  isMuted?: boolean
  labelPlacement?: "default" | "top" | "bottom" | "hidden"
}

/**
 * Presentational timetable block displaying an employee's scheduled working shift window.
 */
export function PlannedShiftBlock({
  scheduleDay,
  hourRange,
  isMuted = false,
  labelPlacement = "default",
}: IPlannedShiftBlockProps) {
  const shift = scheduleDay.shift
  const shiftStyle = shift
    ? getCalendarRangeStyle(shift.startTime, shift.endTime, hourRange)
    : undefined

  return !shift || !shiftStyle ? null : (
    <div
      className={cn(
        "absolute inset-x-1 z-10 flex flex-col rounded-lg border-l-4 border-success bg-success/10 px-2.5 py-2 shadow-xs",
        isMuted && "opacity-60",
        labelPlacement === "bottom" && "justify-end",
      )}
      style={shiftStyle}
    >
      {labelPlacement !== "hidden" ? (
        <>
          <p className="truncate text-xs/tight font-bold  text-success">{shift.name}</p>
          <p className="mt-0.5 text-xs font-semibold text-success/80">
            {minutesToTime(shift.startTime)}–{minutesToTime(shift.endTime)}
          </p>
        </>
      ) : null}
    </div>
  )
}
