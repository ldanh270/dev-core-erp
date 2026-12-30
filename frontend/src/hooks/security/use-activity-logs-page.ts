import { useActivityLogsColumns } from "@/components/features/security/use-activity-logs-columns"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useActivityLogsMaster } from "@/hooks/security/use-activity-logs-master"
import { useLocale } from "@/hooks/use-locale"
import type { IActivityLogItem } from "@/types/security.types"
import { EXPORT_FORMAT, type ExportFormat } from "@/utils/export"

import { useCallback, useMemo, useState } from "react"

/**
 * Coordinates Activity Logs page state, URL-synced filters, table columns,
 * pagination callbacks, detail drawer selection, and export modal controls.
 *
 * @returns Translation helper, table columns, query rows/flags, export modal state, and view handlers.
 */
export function useActivityLogsPage() {
  const { t } = useLocale()
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)
  const [exportFormat, setExportFormat] = useState<ExportFormat>(EXPORT_FORMAT.XLSX)

  const {
    query,
    setQuery,
    currentPage,
    pageSize,
    totalPages,
    totalItems,
    searchTerm,
    handleSearch,
    handleFilterChange,
    viewingLogId,
    setViewingLogId,
    data,
    isLoading,
    isFetching,
    refetch,
  } = useActivityLogsMaster()

  const columns = useActivityLogsColumns(setViewingLogId)

  const handleOpenExport = useCallback((format: ExportFormat) => {
    setExportFormat(format)
    setIsExportModalOpen(true)
  }, [])

  const handleCloseExport = useCallback(() => {
    setIsExportModalOpen(false)
  }, [])

  const handleRefresh = useCallback(() => {
    void refetch()
  }, [refetch])

  const handleClearSearch = useCallback(() => {
    handleSearch("")
  }, [handleSearch])

  const handleCategoryChange = useCallback(
    (category: string) => {
      handleFilterChange("category", category)
    },
    [handleFilterChange],
  )

  const handleDateRangeChange = useCallback(
    ({ startDate, endDate }: { startDate?: string; endDate?: string }) => {
      handleFilterChange("fromDate", startDate)
      handleFilterChange("toDate", endDate)
    },
    [handleFilterChange],
  )

  const handleRowClick = useCallback(
    (log: IActivityLogItem) => {
      setViewingLogId(log.id)
    },
    [setViewingLogId],
  )

  const handleCloseDetailDrawer = useCallback(() => {
    setViewingLogId(null)
  }, [setViewingLogId])

  const handleResetFilters = useCallback(() => {
    handleSearch("")
    handleFilterChange("category", "ALL")
    handleFilterChange("fromDate", undefined)
    handleFilterChange("toDate", undefined)
  }, [handleFilterChange, handleSearch])

  const handlePageChange = useCallback(
    (page: number) => {
      setQuery((prev) => ({ ...prev, page }))
    },
    [setQuery],
  )

  const handleItemsPerPageChange = useCallback(
    (limit: number) => {
      setQuery((prev) => ({ ...prev, limit, page: SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE }))
    },
    [setQuery],
  )

  const pagination = useMemo(
    () => ({
      currentPage,
      totalPages: totalPages || SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE,
      totalItems,
      itemsPerPage: pageSize,
      onPageChange: handlePageChange,
      onItemsPerPageChange: handleItemsPerPageChange,
      pageSizeOptions: SYSTEM_CONFIG.PAGINATION.PAGE_SIZE_OPTIONS as unknown as number[],
    }),
    [currentPage, totalPages, totalItems, pageSize, handlePageChange, handleItemsPerPageChange],
  )

  return {
    t,
    query,
    rows: data?.data || [],
    columns,
    searchTerm,
    viewingLogId,
    isLoading,
    isFetching,
    isExportModalOpen,
    exportFormat,
    pagination,
    handleSearch,
    handleClearSearch,
    handleOpenExport,
    handleCloseExport,
    handleRefresh,
    handleCategoryChange,
    handleDateRangeChange,
    handleRowClick,
    handleCloseDetailDrawer,
    handleResetFilters,
  }
}
