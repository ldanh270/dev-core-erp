import { WORK_WEEK_DISPLAY_DAY_ORDER } from "@/config/entities/attendance.config"
import { PART_TIME_AVAILABILITY_ASSIGN_LABELS } from "@/config/entities/part-time-availability.config"
import type {
  IPartTimeWeeklyAvailability,
  ISuggestPartTimeEmployeeSuggestion,
} from "@/types/part-time-availability.types"
import { getWeekDates } from "@/utils/attendance/get-week-dates"
import { formatAvailabilityDaySummary } from "@/utils/attendance/part-time-availability.util"

import { useCallback, useMemo, useState } from "react"

/** Pre-computed weekday cell view-model rendered inside an admin availability roster card. */
export interface IAdminPartTimeAvailabilityDayCell {
  dayOfWeek: number
  shortDate: string | undefined
  summary: string
}

/** Options required to prepare card display data and drawer state for one employee. */
export interface IUseAdminPartTimeAvailabilityCardOptions {
  availability: IPartTimeWeeklyAvailability
  weekStart: Date
  suggestion?: ISuggestPartTimeEmployeeSuggestion
}

function getAssignedDaySummary(
  summaries: Partial<Record<number, string>> | undefined,
  dayOfWeek: number,
): string | undefined {
  return Object.entries(summaries ?? {}).find(([key]) => Number(key) === dayOfWeek)?.[1]
}

/**
 * Manages assign-drawer visibility and derives formatted weekday cells for
 * `AdminPartTimeAvailabilityCard`.
 *
 * @param options - Employee weekly availability, week start date, and optional suggestion metadata.
 * @returns Drawer open state, open/close callbacks, employee display strings, and weekday cells.
 */
export function useAdminPartTimeAvailabilityCard({
  availability,
  weekStart,
  suggestion,
}: IUseAdminPartTimeAvailabilityCardOptions) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const weekDates = useMemo(() => getWeekDates(weekStart), [weekStart])
  const dayMap = useMemo(
    () => new Map(availability.days.map((day) => [day.dayOfWeek, day])),
    [availability.days],
  )

  const dayCells = useMemo<IAdminPartTimeAvailabilityDayCell[]>(
    () =>
      WORK_WEEK_DISPLAY_DAY_ORDER.map((dayOfWeek) => {
        const weekDay = weekDates.find((entry) => entry.dayOfWeek === dayOfWeek)
        const summary = availability.hasAssignedShifts
          ? (getAssignedDaySummary(availability.assignedDaySummaries, dayOfWeek) ??
            PART_TIME_AVAILABILITY_ASSIGN_LABELS.OFF_DAY)
          : formatAvailabilityDaySummary(dayMap.get(dayOfWeek))

        return {
          dayOfWeek,
          shortDate: weekDay?.shortDate,
          summary,
        }
      }),
    [availability.assignedDaySummaries, availability.hasAssignedShifts, dayMap, weekDates],
  )

  const employeeName = availability.employee?.fullName ?? availability.employeeId
  const topReason = suggestion?.reasons[0]

  const openDrawer = useCallback(() => {
    setDrawerOpen(true)
  }, [])

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false)
  }, [])

  return {
    drawerOpen,
    openDrawer,
    closeDrawer,
    dayCells,
    employeeName,
    topReason,
  }
}
