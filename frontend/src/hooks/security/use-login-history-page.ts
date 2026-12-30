import { useActivityLogsColumns } from "@/components/features/security/use-activity-logs-columns"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useLoginHistoryMaster } from "@/hooks/security/use-login-history-master"
import { useLocale } from "@/hooks/use-locale"

import { useMemo } from "react"

/**
 * Coordinates personal login-history table queries, filtered columns (excluding
 * the redundant employee column), pagination state, and detail drawer controls.
 *
 * @returns Translation helper, table columns, query data/loading flags, and view callbacks.
 */
export function useLoginHistoryPage() {
  const { t } = useLocale()
  const { query, setQuery, viewingLogId, setViewingLogId, data, isLoading, isFetching, refetch } =
    useLoginHistoryMaster()

  const allColumns = useActivityLogsColumns(setViewingLogId)
  const columns = useMemo(
    () => allColumns.filter((column) => column.id !== "employee"),
    [allColumns],
  )

  const handleRefresh = () => {
    void refetch()
  }

  const handleCloseDetailDrawer = () => {
    setViewingLogId(null)
  }

  const handlePageChange = (page: number) => {
    setQuery((prev) => ({ ...prev, page }))
  }

  const handleItemsPerPageChange = (limit: number) => {
    setQuery((prev) => ({ ...prev, limit, page: SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE }))
  }

  return {
    t,
    columns,
    rows: data?.data || [],
    viewingLogId,
    setViewingLogId,
    isLoading,
    isFetching,
    pagination: {
      currentPage: query.page || SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE,
      totalPages: data?.meta.totalPages || SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE,
      totalItems: data?.meta.total ?? 0,
      itemsPerPage: query.limit || 10,
      onPageChange: handlePageChange,
      onItemsPerPageChange: handleItemsPerPageChange,
      pageSizeOptions: SYSTEM_CONFIG.PAGINATION.PAGE_SIZE_OPTIONS as unknown as number[],
    },
    handleRefresh,
    handleCloseDetailDrawer,
  }
}
