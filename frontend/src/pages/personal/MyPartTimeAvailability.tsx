import { PageContainer } from "@/components/common"
import { EmployeePartTimeAvailabilityView } from "@/components/features/attendance/part-time-availability/EmployeePartTimeAvailabilityView"
import { Skeleton } from "@/components/ui/skeleton"
import { ROUTES } from "@/config/routes.config"
import { useProfile } from "@/hooks/use-profile"
import { isPartTimeWorkSchedule } from "@/utils/employee/is-part-time-work-schedule.util"

import { Navigate } from "react-router-dom"

/**
 * Part-time employee availability page.
 * Redirects full-time employees to their fixed weekly schedule view.
 */
export default function MyPartTimeAvailability() {
  const { data: profile, isLoading } = useProfile()

  if (!isLoading && (!profile || !isPartTimeWorkSchedule(profile))) {
    return <Navigate to={ROUTES.ATTENDANCE.MY_SCHEDULE} replace />
  }

  return (
    <PageContainer variant="default">
      {isLoading ? (
        <Skeleton className="h-40 w-full rounded-xl" />
      ) : (
        <EmployeePartTimeAvailabilityView />
      )}
    </PageContainer>
  )
}
