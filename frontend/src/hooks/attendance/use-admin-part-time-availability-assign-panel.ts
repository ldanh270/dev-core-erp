import type { IPartTimeWeeklyAvailability } from "@/types/part-time-availability.types"
import { getWeekDates } from "@/utils/attendance/get-week-dates"
import { isPartTimeAvailabilityAssignable } from "@/utils/attendance/part-time-availability.util"

import { useMemo } from "react"

/** Options for deriving employee header metadata and weekday availability lookups. */
export interface IUseAdminPartTimeAvailabilityAssignPanelOptions {
  availability: IPartTimeWeeklyAvailability
  weekStart: Date
}

/**
 * Computes assignability flags, weekday date descriptors, and day-indexed availability
 * lookups for `AdminPartTimeAvailabilityAssignPanel`.
 *
 * @param options - Employee weekly availability record and week start date.
 * @returns Derived week dates, `dayMap`, assignability flag, employee display name, and avatar initials.
 */
export function useAdminPartTimeAvailabilityAssignPanel({
  availability,
  weekStart,
}: IUseAdminPartTimeAvailabilityAssignPanelOptions) {
  const weekDates = useMemo(() => getWeekDates(weekStart), [weekStart])
  const canAssign = isPartTimeAvailabilityAssignable(availability.status)
  const dayMap = useMemo(
    () => new Map(availability.days.map((day) => [day.dayOfWeek, day])),
    [availability.days],
  )
  const employeeName = availability.employee?.fullName ?? availability.employeeId
  const avatarInitials = employeeName.substring(0, 2)

  return {
    weekDates,
    canAssign,
    dayMap,
    employeeName,
    avatarInitials,
  }
}
