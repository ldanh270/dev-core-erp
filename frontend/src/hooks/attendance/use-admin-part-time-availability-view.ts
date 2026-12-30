import { PART_TIME_AVAILABILITY_ASSIGNABLE_STATUSES } from "@/config/entities/part-time-availability.config"
import { usePartTimeAvailabilityList } from "@/hooks/attendance/use-part-time-availability"
import { formatDateParam } from "@/utils/attendance/format-date-param"
import { getWeekDates } from "@/utils/attendance/get-week-dates"
import { getWeekRangeLabel } from "@/utils/attendance/get-week-range-label"
import { getWeekStart } from "@/utils/attendance/get-week-start"
import { getEarliestRequestableWeekStart } from "@/utils/attendance/part-time-availability.util"

import { useCallback, useMemo, useState } from "react"

const DAYS_PER_WEEK = 7

/**
 * Manages upcoming-week navigation, minimum-week clamping, and assignable availability
 * roster filtering for `AdminPartTimeAvailabilityView`.
 *
 * @returns Week boundaries, assignable availability items, loading state, and navigation callbacks.
 */
export function useAdminPartTimeAvailabilityView() {
  // Shift assignment starts from the upcoming week, not historical weeks.
  const earliestWeekStart = useMemo(() => getEarliestRequestableWeekStart(), [])
  const earliestWeekStartKey = formatDateParam(earliestWeekStart)

  const [weekStart, setWeekStart] = useState(() => getEarliestRequestableWeekStart())
  const weekStartKey = formatDateParam(weekStart)
  // Block navigating earlier than the earliest assignable week (matches employee submission rule).
  const canGoToPreviousWeek = weekStart.getTime() > earliestWeekStart.getTime()
  const weekDays = useMemo(() => getWeekDates(weekStart), [weekStart])
  const weekRangeLabel = useMemo(() => getWeekRangeLabel(weekDays), [weekDays])
  const { data: items = [], isLoading } = usePartTimeAvailabilityList(weekStartKey)

  // Only submitted/approved rows are actionable for shift assignment.
  const assignableItems = useMemo(
    () => items.filter((item) => PART_TIME_AVAILABILITY_ASSIGNABLE_STATUSES.includes(item.status)),
    [items],
  )

  const handleWeekStartChange = useCallback((nextWeekStart: Date) => {
    setWeekStart(getWeekStart(nextWeekStart))
  }, [])

  const shiftWeek = useCallback(
    (offset: number) => {
      const next = new Date(weekStart)
      next.setDate(next.getDate() + offset * DAYS_PER_WEEK)
      handleWeekStartChange(next)
    },
    [handleWeekStartChange, weekStart],
  )

  return {
    earliestWeekStart,
    earliestWeekStartKey,
    weekStart,
    weekStartKey,
    weekRangeLabel,
    canGoToPreviousWeek,
    assignableItems,
    isLoading,
    handleWeekStartChange,
    shiftWeek,
  }
}
