import {
  ApplicationDetailContent,
  ApplicationDetailFooterActions,
} from "@/components/features/application/ApplicationDetail"
import { ApplicationList } from "@/components/features/application/ApplicationList"
import { ApplicationModals } from "@/components/features/application/ApplicationModals"
import { LeavesSummaryTab } from "@/components/features/application/LeavesSummaryTab"
import { useApplicationDashboard } from "@/hooks/application/use-application-dashboard"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"

import { Plus } from "lucide-react"

/**
 * Coordinates route-scoped application lists, leaves view, and the lazy detail view.
 * Thin declarative composition shell powered by useApplicationDashboard presenter hook.
 */
export default function ApplicationDashboard() {
  const { t, locale } = useLocale()
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  const {
    view,
    selectedApp,
    isDetailLoading,
    showSubmitModal,
    setShowSubmitModal,
    rejectTarget,
    setRejectTarget,
    swapConfirmTarget,
    setSwapConfirmTarget,
    activeTab,
    activeAppHook,
    myApps,
    manageApps,
    allApps,
    handleRejectConfirm,
    handleSwapRejectConfirm,
    handleRowClick,
    handleBackToList,
  } = useApplicationDashboard()

  const modals = (
    <ApplicationModals
      showSubmitModal={showSubmitModal}
      onCloseSubmit={() => {
        setShowSubmitModal(false)
      }}
      onSuccessSubmit={() => {
        myApps.refetch()
        manageApps.refetch()
        allApps.refetch()
      }}
      rejectTarget={rejectTarget}
      onCloseReject={() => {
        setRejectTarget(null)
      }}
      onConfirmReject={(reason) => {
        void handleRejectConfirm(reason)
      }}
      isRejectProcessing={manageApps.processingId === rejectTarget?.id}
      swapConfirmTarget={swapConfirmTarget}
      onCloseSwapReject={() => {
        setSwapConfirmTarget(null)
      }}
      onConfirmSwapReject={(reason) => {
        void handleSwapRejectConfirm(reason)
      }}
      isSwapRejectProcessing={manageApps.processingId === swapConfirmTarget?.id}
    />
  )

  return activeTab === "leaves" ? (
    <LeavesSummaryTab
      onOpenCreate={() => {
        setShowSubmitModal(true)
      }}
      extraContent={modals}
    />
  ) : (
    <ApplicationList
      key={activeTab}
      mode={activeTab}
      title={
        activeTab === "manage"
          ? t("application:dashboard.manageTitle")
          : activeTab === "mine"
            ? t("application:dashboard.mineTitle")
            : t("application:dashboard.allTitle")
      }
      description={
        activeTab === "manage"
          ? t("application:dashboard.manageDescription")
          : activeTab === "mine"
            ? t("application:dashboard.mineDescription")
            : t("application:dashboard.allDescription")
      }
      primaryAction={{
        label: t("application:dashboard.createAction"),
        icon: Plus,
        onClick: () => {
          setShowSubmitModal(true)
        },
      }}
      onRowClick={(app) => {
        void handleRowClick(app)
      }}
      activeRowKey={view === "detail" ? (selectedApp?.id ?? null) : null}
      detailDrawer={{
        isOpen: view === "detail",
        onClose: handleBackToList,
        title: () =>
          selectedApp
            ? t("application:detail.titleWithCode", {
                code: selectedApp.id.slice(0, 8).toUpperCase(),
              })
            : t("application:detail.titleFallback"),
        description: () =>
          selectedApp
            ? `${selectedApp.employee?.fullName || t("application:list.notAvailable")} · ${new Date(selectedApp.createdAt).toLocaleDateString(dateLocale)}`
            : t("application:detail.loadingDescription"),
        widthClassName: "w-full sm:max-w-2xl",
        render: () => (
          <ApplicationDetailContent application={selectedApp} isLoading={isDetailLoading} />
        ),
        footer: () => (
          <ApplicationDetailFooterActions
            application={selectedApp}
            mode={activeTab}
            onClose={handleBackToList}
            onApprove={async (app) => {
              await manageApps.handleApprove(app.id)
              handleBackToList()
            }}
            onReject={setRejectTarget}
            onSwapConfirm={async (app) => {
              await manageApps.handleSwapConfirm(app.id)
              handleBackToList()
            }}
            onSwapReject={setSwapConfirmTarget}
            onRevokeMutated={() => {
              myApps.refetch()
              manageApps.refetch()
              allApps.refetch()
            }}
          />
        ),
      }}
      hookState={activeAppHook}
      extraContent={modals}
    />
  )
}
