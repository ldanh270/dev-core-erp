import { useMyPartTimeAvailability } from "@/hooks/attendance/use-part-time-availability"
import { formatDateParam } from "@/utils/attendance/format-date-param"
import { getWeekDates } from "@/utils/attendance/get-week-dates"
import { getWeekRangeLabel } from "@/utils/attendance/get-week-range-label"
import {
  clampToEarliestRequestableWeek,
  getEarliestRequestableWeekStart,
} from "@/utils/attendance/part-time-availability.util"

import { useCallback, useMemo, useState } from "react"

const DAYS_PER_WEEK = 7

/**
 * Manages week selection clamping and personal availability fetching for
 * `EmployeePartTimeAvailabilityView`.
 *
 * @returns Selected week boundaries, personal availability payload, loading flag, and handlers.
 */
export function useEmployeePartTimeAvailabilityView() {
  const earliestWeekStart = useMemo(() => getEarliestRequestableWeekStart(), [])
  const earliestWeekStartKey = formatDateParam(earliestWeekStart)

  const [weekStart, setWeekStart] = useState(() => getEarliestRequestableWeekStart())
  const weekStartKey = formatDateParam(weekStart)
  const weekDays = useMemo(() => getWeekDates(weekStart), [weekStart])
  const weekRangeLabel = useMemo(() => getWeekRangeLabel(weekDays), [weekDays])

  const { data: availability, isLoading } = useMyPartTimeAvailability(weekStartKey)

  const canGoToPreviousWeek = weekStart.getTime() > earliestWeekStart.getTime()

  const handleWeekStartChange = useCallback((nextWeekStart: Date) => {
    setWeekStart(clampToEarliestRequestableWeek(nextWeekStart))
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
    availability,
    isLoading,
    weekStart,
    weekStartKey,
    weekRangeLabel,
    earliestWeekStart,
    earliestWeekStartKey,
    canGoToPreviousWeek,
    handleWeekStartChange,
    shiftWeek,
  }
}
