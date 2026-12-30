import { ApplicationForgotCardSection } from "@/components/features/application/detail/ApplicationForgotCardSection"
import { ApplicationGeneralInfoCard } from "@/components/features/application/detail/ApplicationGeneralInfoCard"
import { ApplicationTimeTableCard } from "@/components/features/application/detail/ApplicationTimeTableCard"
import { Skeleton } from "@/components/ui/skeleton"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { useLocale } from "@/hooks/use-locale"
import type { IApplication } from "@/lib/api/application.api"

/** Props contract for `ApplicationDetailContent`. */
export interface IApplicationDetailContentProps {
  application: IApplication | null
  isLoading: boolean
}

/**
 * Renders the scrollable body cards of an application detail drawer (general info,
 * schedule table, and conditional forgot-card section) or loading skeletons.
 * Reusable inside `DataTablePage.detailDrawer` and `ApplicationDetail`.
 *
 * @param props - Loaded application entity and loading indicator (`IApplicationDetailContentProps`).
 */
export function ApplicationDetailContent({
  application,
  isLoading,
}: IApplicationDetailContentProps) {
  const { t } = useLocale()

  if (isLoading || !application) {
    return (
      <div className="space-y-4" aria-label={t("application:detail.loadingAriaLabel")}>
        <Skeleton className="h-48 w-full rounded-card" />
        <Skeleton className="h-64 w-full rounded-card" />
      </div>
    )
  }

  return (
    <div className="space-y-section">
      <ApplicationGeneralInfoCard application={application} />
      <ApplicationTimeTableCard application={application} />
      {application.type === APPLICATION_TYPES.FORGOT_CARD.LABEL && (
        <ApplicationForgotCardSection application={application} />
      )}
    </div>
  )
}
