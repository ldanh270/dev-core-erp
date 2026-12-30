import { ATTENDANCE_QUERY_KEYS } from "@/config/entities/attendance.config"
import { CALENDAR_WEEK_DAY_COUNT, type CalendarTab } from "@/config/rules/calendar.config"
import { useAttendanceRecords } from "@/hooks/attendance/use-attendance"
import { useProfile } from "@/hooks/use-profile"
import { holidaysApi, schedulesApi, shiftsApi } from "@/lib/api/attendance.api"
import { useAuthStore } from "@/store/auth-store"
import { formatDateParam } from "@/utils/attendance/format-date-param"
import { getDayLabel } from "@/utils/attendance/get-day-label"
import { getRecordDateKey } from "@/utils/attendance/get-record-date-key"
import { getWeekDates } from "@/utils/attendance/get-week-dates"
import { getWeekRangeLabel } from "@/utils/attendance/get-week-range-label"
import { getWeekStart } from "@/utils/attendance/get-week-start"
import { mapPlannedWeekToScheduleDays } from "@/utils/attendance/map-planned-week-to-schedule-days.util"
import {
  doesHolidayApplyToEmployee,
  groupHolidaysByDate,
} from "@/utils/attendance/pick-holiday-for-employee.util"
import { resolveScheduleDay } from "@/utils/attendance/resolve-schedule-day"

import { useCallback, useMemo, useState } from "react"

import { useQuery } from "@tanstack/react-query"

/** Options controlling tab mode and optional full-shift overlay for `useWeeklyScheduleCalendar`. */
export interface IUseWeeklyScheduleCalendarOptions {
  showAllShifts: boolean
  showTabs: boolean
  view: CalendarTab
}

/**
 * Fetches and correlates the authenticated employee's planned week, template schedule fallback,
 * attendance records, scoped holidays, and optional company shifts for `WeeklyScheduleCalendar`.
 *
 * @param options - Display mode flags (`showAllShifts`, `showTabs`, initial `view`).
 * @returns Week navigation state, active tab controls, loading/empty flags, and indexed calendar maps.
 */
export function useWeeklyScheduleCalendar({
  showAllShifts,
  showTabs,
  view,
}: IUseWeeklyScheduleCalendarOptions) {
  const [selectedTab, setSelectedTab] = useState<CalendarTab>(view)
  const activeTab = showTabs ? selectedTab : view
  const [weekStart, setWeekStart] = useState(() => getWeekStart(new Date()))
  const weekDays = useMemo(() => getWeekDates(weekStart, getDayLabel), [weekStart])
  const todayDayOfWeek = new Date().getDay()
  const weekStartIso = formatDateParam(weekStart)
  const weekEndIso = weekDays[CALENDAR_WEEK_DAY_COUNT - 1].dateKey
  const weekRangeLabel = useMemo(() => getWeekRangeLabel(weekDays), [weekDays])
  const { data: profile } = useProfile()
  const user = useAuthStore((state) => state.user)

  const { data: plannedWeek, isLoading: isPlannedWeekLoading } = useQuery({
    queryKey: ATTENDANCE_QUERY_KEYS.MY_PLANNED_WEEK(weekStartIso),
    queryFn: () => schedulesApi.getMyPlannedWeek(weekStartIso),
  })

  const { data: schedule, isLoading: isScheduleLoading } = useQuery({
    queryKey: ATTENDANCE_QUERY_KEYS.MY_SCHEDULE(weekStartIso),
    queryFn: () => schedulesApi.getMy(weekStartIso),
  })

  const { data: shifts, isLoading: isShiftsLoading } = useQuery({
    queryKey: ATTENDANCE_QUERY_KEYS.SHIFTS,
    queryFn: shiftsApi.getAll,
    enabled: showAllShifts,
  })

  const { data: records, isLoading: isRecordsLoading } = useAttendanceRecords({
    startDate: weekStartIso,
    endDate: weekEndIso,
    personalOnly: true,
  })

  const { data: holidays, isLoading: isHolidaysLoading } = useQuery({
    queryKey: ATTENDANCE_QUERY_KEYS.HOLIDAYS_RANGE(weekStartIso, weekEndIso),
    queryFn: () => holidaysApi.getAll({ startDate: weekStartIso, endDate: weekEndIso }),
  })

  const scheduleDaysByDay = useMemo(() => {
    const mapped = mapPlannedWeekToScheduleDays(plannedWeek)
    // Older API responses may omit plannedWeek, so retain the weekly-template fallback.
    if (mapped.size === 0) {
      for (const day of weekDays) {
        const scheduleDay = resolveScheduleDay(schedule, day.date)
        if (scheduleDay) {
          mapped.set(day.dayOfWeek, scheduleDay)
        }
      }
    }
    return mapped
  }, [plannedWeek, schedule, weekDays])

  const activeShifts = useMemo(
    () =>
      shifts?.filter((shift) => shift.isActive).toSorted((a, b) => a.startTime - b.startTime) ?? [],
    [shifts],
  )

  const recordsByDate = useMemo(
    () => new Map(records?.map((record) => [getRecordDateKey(record), record]) ?? []),
    [records],
  )

  const holidaysByDate = useMemo(() => {
    const holidayGroups = groupHolidaysByDate(holidays ?? [])
    return new Map(
      [...holidayGroups.entries()].flatMap(([dateKey, list]) => {
        const applicable = list.filter((holiday) =>
          doesHolidayApplyToEmployee(holiday, {
            id: user?.id ?? "",
            // Position scope is resolved from the authenticated employee profile.
            positionId: profile?.positionId,
          }),
        )
        return applicable[0] ? [[dateKey, applicable[0]] as const] : []
      }),
    )
  }, [holidays, profile?.positionId, user?.id])

  const isCalendarLoading =
    isPlannedWeekLoading ||
    isScheduleLoading ||
    isRecordsLoading ||
    isHolidaysLoading ||
    (showAllShifts && isShiftsLoading)

  const hasPlannedSchedule = showAllShifts ? activeShifts.length > 0 : scheduleDaysByDay.size > 0
  const hasActualRecords = Boolean(records?.length)
  const hasHoliday = holidaysByDate.size > 0
  const isCalendarEmpty =
    activeTab === "planned"
      ? !hasPlannedSchedule && !hasHoliday
      : !hasPlannedSchedule && !hasActualRecords && !hasHoliday

  const handleTabChange = useCallback((value: string) => {
    setSelectedTab(value as CalendarTab)
  }, [])

  return {
    selectedTab,
    activeTab,
    weekDays,
    todayDayOfWeek,
    weekStartIso,
    weekRangeLabel,
    setWeekStart,
    handleTabChange,
    scheduleDaysByDay,
    recordsByDate,
    holidaysByDate,
    activeShifts,
    isCalendarLoading,
    isCalendarEmpty,
  }
}
