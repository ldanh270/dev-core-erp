import { DataTablePage } from "@/components/common"
import { ActivityLogDetailContent } from "@/components/features/security/ActivityLogDetailContent"
import { ActivityLogsHeaderActions } from "@/components/features/security/ActivityLogsHeaderActions"
import { useLoginHistoryPage } from "@/hooks/security/use-login-history-page"
import type { IActivityLogItem } from "@/types/security.types"

/**
 * Renders the personal login/logout history page backed by `DataTablePage`.
 * UI only; query state, column filtering, and pagination handlers live in `useLoginHistoryPage`.
 */
export default function LoginHistory() {
  const {
    t,
    columns,
    rows,
    viewingLogId,
    setViewingLogId,
    isLoading,
    isFetching,
    pagination,
    handleRefresh,
    handleCloseDetailDrawer,
  } = useLoginHistoryPage()

  return (
    <DataTablePage<IActivityLogItem>
      title={t("security:accessLogs.loginHistory.title")}
      description={t("security:accessLogs.loginHistory.description")}
      headerActions={
        <ActivityLogsHeaderActions isFetching={isFetching} onRefresh={handleRefresh} />
      }
      columns={columns}
      data={rows}
      keyExtractor={(log) => log.id}
      onRowClick={(log) => {
        setViewingLogId(log.id)
      }}
      activeRowKey={viewingLogId}
      detailDrawer={{
        isOpen: Boolean(viewingLogId),
        onClose: handleCloseDetailDrawer,
        title: () => t("security:accessLogs.activityLogs.detail.drawerTitle"),
        description: () => t("security:accessLogs.activityLogs.detail.pageDrawerDescription"),
        render: () => <ActivityLogDetailContent logId={viewingLogId} scope="me" />,
        widthClassName: "w-full sm:max-w-lg",
      }}
      isLoading={isLoading}
      isFetching={isFetching}
      emptyState={{
        title: t("security:accessLogs.activityLogs.empty.title"),
        description: t("security:accessLogs.activityLogs.empty.description"),
      }}
      pagination={pagination}
    />
  )
}
