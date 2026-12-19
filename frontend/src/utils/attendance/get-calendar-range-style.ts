import {
  type CalendarTab,
  DEFAULT_CALENDAR_HOUR_RANGE,
  type ICalendarHourRange,
} from "@/config/rules/calendar.config"
import type { IAttendanceRecord, IScheduleDay, IWorkingShift } from "@/types/attendance.types"
import { getMinutesFromDateTime } from "@/utils/attendance/get-minutes-from-date-time"

const MINUTES_PER_HOUR = 60
const MIN_HOUR = 0
const MAX_HOUR = 24
const RANGE_PADDING_HOURS = 1

function normalizeRange(startTime: number, endTime: number): [number, number] {
  return [startTime, endTime <= startTime ? endTime + MAX_HOUR * MINUTES_PER_HOUR : endTime]
}

export interface IResolveCalendarHourRangeOptions {
  activeTab: CalendarTab
  showAllShifts: boolean
  scheduleDaysByDay: Map<number, IScheduleDay>
  recordsByDate: Map<string, IAttendanceRecord>
  activeShifts: IWorkingShift[]
}

/**
 * Computes a tight hour window fitted to the week's visible shifts and records,
 * falling back to `DEFAULT_CALENDAR_HOUR_RANGE` (08:00–18:00) when empty.
 */
export function resolveCalendarHourRange({
  activeTab,
  showAllShifts,
  scheduleDaysByDay,
  recordsByDate,
  activeShifts,
}: IResolveCalendarHourRangeOptions): ICalendarHourRange {
  const ranges: [number, number][] = []

  if (showAllShifts && activeTab === "planned") {
    for (const shift of activeShifts) {
      ranges.push(normalizeRange(shift.startTime, shift.endTime))
    }
  } else {
    for (const day of scheduleDaysByDay.values()) {
      if (day.shift) {
        ranges.push(normalizeRange(day.shift.startTime, day.shift.endTime))
      }
    }
  }

  if (activeTab === "actual") {
    for (const record of recordsByDate.values()) {
      const start = getMinutesFromDateTime(record.checkInAt)
      const end = getMinutesFromDateTime(record.checkOutAt)
      if (start !== undefined && end !== undefined) {
        ranges.push(normalizeRange(start, end))
      }
    }
  }

  if (ranges.length === 0) return DEFAULT_CALENDAR_HOUR_RANGE

  const minStart = Math.min(...ranges.map(([start]) => start))
  const maxEnd = Math.max(...ranges.map(([, end]) => end))

  return {
    startHour: Math.max(MIN_HOUR, Math.floor(minStart / MINUTES_PER_HOUR) - RANGE_PADDING_HOURS),
    endHour: Math.min(MAX_HOUR, Math.ceil(maxEnd / MINUTES_PER_HOUR) + RANGE_PADDING_HOURS),
  }
}

/** Maps shift start/end minutes to top/height percentages within the active calendar hour range. */
export function getCalendarRangeStyle(
  startTime: number,
  endTime: number,
  hourRange: ICalendarHourRange = DEFAULT_CALENDAR_HOUR_RANGE,
): { top: string; height: string } | undefined {
  const rangeStartMinutes = hourRange.startHour * MINUTES_PER_HOUR
  const rangeEndMinutes = hourRange.endHour * MINUTES_PER_HOUR
  const totalMinutes = rangeEndMinutes - rangeStartMinutes

  if (totalMinutes <= 0) return undefined

  const [, normalizedEndTime] = normalizeRange(startTime, endTime)
  const startMinutes = Math.max(startTime, rangeStartMinutes)
  const endMinutes = Math.min(normalizedEndTime, rangeEndMinutes)

  if (endMinutes <= startMinutes) return undefined

  const top = ((startMinutes - rangeStartMinutes) / totalMinutes) * 100
  const height = ((endMinutes - startMinutes) / totalMinutes) * 100

  return {
    top: `${top}%`,
    height: `${height}%`,
  }
}
