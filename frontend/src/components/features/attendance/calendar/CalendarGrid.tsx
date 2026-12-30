import { EmptyState } from "@/components/common"
import { CalendarDayColumn } from "@/components/features/attendance/calendar/CalendarDayColumn"
import {
  type CalendarTab,
  type ICalendarHourRange,
  buildCalendarHours,
} from "@/config/rules/calendar.config"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type {
  IAttendanceRecord,
  IHoliday,
  IScheduleDay,
  IWorkingShift,
} from "@/types/attendance.types"
import { resolveCalendarHourRange } from "@/utils/attendance/get-calendar-range-style"
import type { IWeekDay } from "@/utils/attendance/get-week-dates"

import { Loader2 } from "lucide-react"

interface ICalendarGridSegmentProps {
  weekDays: IWeekDay[]
  todayDayOfWeek: number
  activeTab: CalendarTab
  showAllShifts: boolean
  hourRange: ICalendarHourRange
  scheduleDaysByDay: Map<number, IScheduleDay>
  recordsByDate: Map<string, IAttendanceRecord>
  holidaysByDate: Map<string, IHoliday>
  activeShifts: IWorkingShift[]
  fillHeight?: boolean
}

function CalendarGridSegment({
  weekDays,
  todayDayOfWeek,
  activeTab,
  showAllShifts,
  hourRange,
  scheduleDaysByDay,
  recordsByDate,
  holidaysByDate,
  activeShifts,
  fillHeight = false,
}: ICalendarGridSegmentProps) {
  const { t } = useLocale()
  const hours = buildCalendarHours(hourRange.startHour, hourRange.endHour)
  const dayColumnCount = weekDays.length
  const gridTemplate = fillHeight
    ? `4.25rem repeat(${dayColumnCount}, minmax(0, 1fr))`
    : `4.25rem repeat(${dayColumnCount}, minmax(5.5rem, 1fr))`

  return (
    <div
      className={cn(
        "overflow-x-auto rounded-lg border border-border/70",
        fillHeight && "flex min-h-0 flex-1 flex-col overflow-hidden",
      )}
    >
      <div
        className={cn("w-full min-w-0", fillHeight && "flex min-h-0 flex-1 flex-col")}
        style={fillHeight ? undefined : { minWidth: `${4.25 + dayColumnCount * 5.5}rem` }}
      >
        <div
          className="grid shrink-0 border-b border-border/60 bg-secondary/40 text-center text-xs font-bold text-muted-foreground"
          style={{ gridTemplateColumns: gridTemplate }}
        >
          <div className="px-2.5 py-2 text-left">
            {t("attendance:scannerCalendar.calendar.hourHeader")}
          </div>
          {weekDays.map((day) => (
            <div
              key={day.shortDate}
              className={cn("px-2 py-1.5", day.dayOfWeek === todayDayOfWeek && "text-primary")}
            >
              <div className="uppercase opacity-75">{day.label}</div>
              <div className="mt-0.5">{day.shortDate}</div>
            </div>
          ))}
        </div>

        <div className={cn(fillHeight && "min-h-0 flex-1 overflow-y-auto")}>
          <div className="relative grid bg-card" style={{ gridTemplateColumns: gridTemplate }}>
            <div className="divide-y divide-border/40 border-r border-border/60">
              {hours.map((hour) => (
                <div
                  key={hour}
                  className="flex h-9 items-start px-2.5 py-1 text-xs font-medium text-muted-foreground tabular-nums"
                >
                  {hour}:00
                </div>
              ))}
            </div>

            {weekDays.map((day) => (
              <CalendarDayColumn
                key={day.shortDate}
                day={day}
                todayDayOfWeek={todayDayOfWeek}
                activeTab={activeTab}
                showAllShifts={showAllShifts}
                hourRange={hourRange}
                scheduleDay={scheduleDaysByDay.get(day.dayOfWeek)}
                record={recordsByDate.get(day.dateKey)}
                holiday={holidaysByDate.get(day.dateKey)}
                activeShifts={activeShifts}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

interface ICalendarGridProps {
  weekDays: IWeekDay[]
  todayDayOfWeek: number
  activeTab: CalendarTab
  showAllShifts: boolean
  isLoading: boolean
  isEmpty: boolean
  /** Forces the 2-row (4+3 day) layout when rendered inside a narrow split pane. */
  compact?: boolean
  scheduleDaysByDay: Map<number, IScheduleDay>
  recordsByDate: Map<string, IAttendanceRecord>
  holidaysByDate: Map<string, IHoliday>
  activeShifts: IWorkingShift[]
}

/** Renders the weekly employee shift calendar grid with holiday markers, shift blocks, and attendance badges. */
export function CalendarGrid({
  weekDays,
  todayDayOfWeek,
  activeTab,
  showAllShifts,
  isLoading,
  isEmpty,
  compact = false,
  scheduleDaysByDay,
  recordsByDate,
  holidaysByDate,
  activeShifts,
}: ICalendarGridProps) {
  const { t } = useLocale()
  const hourRange = resolveCalendarHourRange({
    activeTab,
    showAllShifts,
    scheduleDaysByDay,
    recordsByDate,
    activeShifts,
  })
  const segmentProps = {
    todayDayOfWeek,
    activeTab,
    showAllShifts,
    hourRange,
    scheduleDaysByDay,
    recordsByDate,
    holidaysByDate,
    activeShifts,
  }
  const compactSegments = [weekDays.slice(0, 4), weekDays.slice(4)]

  return (
    <div className="relative flex min-h-0 flex-1 flex-col gap-3">
      {isLoading ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center rounded-lg bg-background/60 backdrop-blur-xs">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : null}

      {isEmpty && !isLoading ? (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 justify-center px-4">
          <div className="rounded-xl border border-border/80 bg-card/95 px-4 py-3 shadow-sm backdrop-blur-xs">
            <EmptyState
              className="py-0"
              message={
                activeTab === "planned"
                  ? t("attendance:scannerCalendar.calendar.emptyPlanned")
                  : t("attendance:scannerCalendar.calendar.emptyActual")
              }
            />
          </div>
        </div>
      ) : null}

      {compact ? (
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto">
          {compactSegments.map((segmentDays, index) => (
            <CalendarGridSegment key={index} weekDays={segmentDays} {...segmentProps} />
          ))}
        </div>
      ) : (
        <>
          <div className="hidden min-h-0 flex-1 flex-col xl:flex">
            <CalendarGridSegment weekDays={weekDays} fillHeight {...segmentProps} />
          </div>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto xl:hidden">
            {compactSegments.map((segmentDays, index) => (
              <CalendarGridSegment key={index} weekDays={segmentDays} {...segmentProps} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
