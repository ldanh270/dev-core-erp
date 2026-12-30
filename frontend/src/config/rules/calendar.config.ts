export const CALENDAR_WEEK_DAY_COUNT = 7

/** Default office-hours window used when a week has no scheduled shifts or actual records. */
export const CALENDAR_START_HOUR = 8

export const CALENDAR_END_HOUR = 18

export interface ICalendarHourRange {
  startHour: number
  endHour: number
}

export const DEFAULT_CALENDAR_HOUR_RANGE: ICalendarHourRange = {
  startHour: CALENDAR_START_HOUR,
  endHour: CALENDAR_END_HOUR,
}

/** Generates the ordered hourly time-slot labels used to render the calendar grid vertical axis. */
export function buildCalendarHours(startHour: number, endHour: number): number[] {
  return Array.from({ length: endHour - startHour + 1 }, (_, index) => startHour + index)
}

export const CALENDAR_HOURS = buildCalendarHours(CALENDAR_START_HOUR, CALENDAR_END_HOUR)

export type CalendarTab = "planned" | "actual"
