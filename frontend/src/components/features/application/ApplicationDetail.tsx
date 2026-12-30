import { AppDrawer } from "@/components/common"
import { ApplicationDetailContent } from "@/components/features/application/detail/ApplicationDetailContent"
import { ApplicationDetailFooterActions } from "@/components/features/application/detail/ApplicationDetailFooterActions"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { IApplication } from "@/lib/api/application.api"

export { ApplicationDetailContent, ApplicationDetailFooterActions }

/** Props contract for `ApplicationDetail`. */
export interface IApplicationDetailProps {
  isOpen?: boolean
  application: IApplication | null
  isLoading: boolean
  mode: "mine" | "manage" | "all"
  onBack: () => void
  onApprove?: (app: IApplication) => void
  onReject?: (app: IApplication) => void
  onSwapConfirm?: (app: IApplication) => void
  onSwapReject?: (app: IApplication) => void
}

/**
 * Renders the standalone slide-over detail drawer for inspecting and acting on
 * an attendance or leave application outside of `DataTablePage`.
 *
 * @param props - Drawer visibility, application entity, view mode, and action callbacks (`IApplicationDetailProps`).
 */
export function ApplicationDetail({
  isOpen = true,
  application,
  isLoading,
  mode,
  onBack,
  onApprove,
  onReject,
  onSwapConfirm,
  onSwapReject,
}: IApplicationDetailProps) {
  const { t, locale } = useLocale()
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  return (
    <AppDrawer
      isOpen={isOpen}
      onClose={onBack}
      title={
        application
          ? t("application:detail.titleWithCode", {
              code: application.id.slice(0, 8).toUpperCase(),
            })
          : t("application:detail.titleFallback")
      }
      description={
        application
          ? `${application.employee?.fullName || t("application:list.notAvailable")} · ${new Date(application.createdAt).toLocaleDateString(dateLocale)}`
          : t("application:detail.loadingDescription")
      }
      widthClassName="w-full sm:max-w-2xl"
      contentClassName="p-modal-body"
      footerActions={
        <ApplicationDetailFooterActions
          application={application}
          mode={mode}
          onClose={onBack}
          onApprove={onApprove}
          onReject={onReject}
          onSwapConfirm={onSwapConfirm}
          onSwapReject={onSwapReject}
        />
      }
    >
      <ApplicationDetailContent application={application} isLoading={isLoading} />
    </AppDrawer>
  )
}
