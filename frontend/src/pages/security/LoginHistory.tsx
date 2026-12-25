import { DataTablePage } from "@/components/common"
import { ActivityLogDetailContent } from "@/components/features/security/ActivityLogDetailDrawer"
import { ActivityLogsHeaderActions } from "@/components/features/security/ActivityLogsHeaderActions"
import { useActivityLogsColumns } from "@/components/features/security/use-activity-logs-columns"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useLoginHistoryMaster } from "@/hooks/security/use-login-history-master"
import { useLocale } from "@/hooks/use-locale"
import type { IActivityLogItem } from "@/types/security.types"

import { useMemo } from "react"

/**
 * LoginHistory page — Personal view of login/logout activities.
 * Powered by the shared DataTablePage master component.
 */
export default function LoginHistory() {
  const { t } = useLocale()
  const { query, setQuery, viewingLogId, setViewingLogId, data, isLoading, isFetching, refetch } =
    useLoginHistoryMaster()

  const allColumns = useActivityLogsColumns(setViewingLogId)
  const columns = useMemo(
    () => allColumns.filter((column) => column.id !== "employee"),
    [allColumns],
  )

  return (
    <DataTablePage<IActivityLogItem>
      title={t("security:accessLogs.loginHistory.title")}
      description={t("security:accessLogs.loginHistory.description")}
      headerActions={
        <ActivityLogsHeaderActions
          isFetching={isFetching}
          onRefresh={() => {
            void refetch()
          }}
        />
      }
      columns={columns}
      data={data?.data || []}
      keyExtractor={(log) => log.id}
      onRowClick={(log) => {
        setViewingLogId(log.id)
      }}
      activeRowKey={viewingLogId}
      detailDrawer={{
        isOpen: Boolean(viewingLogId),
        onClose: () => {
          setViewingLogId(null)
        },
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
      pagination={{
        currentPage: query.page || SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE,
        totalPages: data?.meta.totalPages || SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE,
        totalItems: data?.meta.total ?? 0,
        itemsPerPage: query.limit || 10,
        onPageChange: (page) => {
          setQuery((prev) => ({ ...prev, page }))
        },
        onItemsPerPageChange: (limit) => {
          setQuery((prev) => ({ ...prev, limit, page: SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE }))
        },
        pageSizeOptions: SYSTEM_CONFIG.PAGINATION.PAGE_SIZE_OPTIONS as unknown as number[],
      }}
    />
  )
}
