import { Skeleton } from "@/components/ui/skeleton"
import { useEmployeePartTimeAvailabilityView } from "@/hooks/attendance/use-employee-part-time-availability-view"

import { EmployeePartTimeAvailabilityForm } from "./EmployeePartTimeAvailabilityForm"

/**
 * Renders the employee self-service part-time availability shell with a loading gate
 * around `EmployeePartTimeAvailabilityForm`.
 * Presentation only; week navigation and data fetching live in `useEmployeePartTimeAvailabilityView`.
 */
export function EmployeePartTimeAvailabilityView() {
  const {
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
  } = useEmployeePartTimeAvailabilityView()

  return isLoading ? (
    <Skeleton className="h-40 w-full rounded-xl" />
  ) : (
    <EmployeePartTimeAvailabilityForm
      key={`${weekStartKey}-${availability?.id ?? "new"}`}
      availability={availability}
      weekStart={weekStart}
      weekStartKey={weekStartKey}
      weekRangeLabel={weekRangeLabel}
      earliestWeekStart={earliestWeekStart}
      earliestWeekStartKey={earliestWeekStartKey}
      canGoToPreviousWeek={canGoToPreviousWeek}
      onWeekStartChange={handleWeekStartChange}
      onShiftWeek={shiftWeek}
    />
  )
}
