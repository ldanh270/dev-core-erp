import { ActualWorkBlock } from "@/components/features/attendance/calendar/ActualWorkBlock"
import { HolidayBlock } from "@/components/features/attendance/calendar/HolidayBlock"
import { PlannedShiftBlock } from "@/components/features/attendance/calendar/PlannedShiftBlock"
import { ShiftOptionBlock } from "@/components/features/attendance/calendar/ShiftOptionBlock"
import {
  type CalendarTab,
  DEFAULT_CALENDAR_HOUR_RANGE,
  type ICalendarHourRange,
  buildCalendarHours,
} from "@/config/rules/calendar.config"
import { cn } from "@/lib/utils"
import type {
  IAttendanceRecord,
  IHoliday,
  IScheduleDay,
  IWorkingShift,
} from "@/types/attendance.types"
import { getMinutesFromDateTime } from "@/utils/attendance/get-minutes-from-date-time"
import type { IWeekDay } from "@/utils/attendance/get-week-dates"

interface ICalendarDayColumnProps {
  day: IWeekDay
  todayDayOfWeek: number
  activeTab: CalendarTab
  showAllShifts: boolean
  hourRange?: ICalendarHourRange
  scheduleDay?: IScheduleDay
  record?: IAttendanceRecord
  holiday?: IHoliday
  activeShifts: IWorkingShift[]
}

/**
 * Presentational day column inside the weekly timetable stacking shifts, actual work blocks, and holidays.
 */
export function CalendarDayColumn({
  day,
  todayDayOfWeek,
  activeTab,
  showAllShifts,
  hourRange = DEFAULT_CALENDAR_HOUR_RANGE,
  scheduleDay,
  record,
  holiday,
  activeShifts,
}: ICalendarDayColumnProps) {
  const hours = buildCalendarHours(hourRange.startHour, hourRange.endHour)
  const hasCompleteActual =
    activeTab === "actual" &&
    Boolean(record?.checkInAt && record?.checkOutAt) &&
    getMinutesFromDateTime(record?.checkInAt) !== undefined &&
    getMinutesFromDateTime(record?.checkOutAt) !== undefined

  const overlaysPlannedAndActual =
    activeTab === "actual" && hasCompleteActual && Boolean(scheduleDay)

  const showPlannedShift =
    !holiday &&
    Boolean(scheduleDay) &&
    ((activeTab === "planned" && !showAllShifts) || activeTab === "actual")

  return (
    <div
      className={cn(
        "relative divide-y divide-border/40 border-r border-border/60 last:border-r-0",
        day.dayOfWeek === todayDayOfWeek && "bg-primary/5",
      )}
    >
      {hours.map((hour) => (
        <div key={hour} className="h-9" />
      ))}
      {holiday ? <HolidayBlock holiday={holiday} /> : null}
      {!holiday && showAllShifts && activeTab === "planned"
        ? activeShifts.map((shift) => (
            <ShiftOptionBlock
              key={shift.id}
              shift={shift}
              hourRange={hourRange}
              isAssigned={shift.id === scheduleDay?.shiftId}
            />
          ))
        : null}
      {showPlannedShift && scheduleDay ? (
        <PlannedShiftBlock
          scheduleDay={scheduleDay}
          hourRange={hourRange}
          isMuted={activeTab === "actual"}
          labelPlacement={overlaysPlannedAndActual ? "top" : "default"}
        />
      ) : null}
      {!holiday && activeTab === "actual" && record && hasCompleteActual ? (
        <ActualWorkBlock
          record={record}
          scheduleDay={scheduleDay}
          hourRange={hourRange}
          labelPlacement={overlaysPlannedAndActual ? "bottom" : "default"}
        />
      ) : null}
    </div>
  )
}
