import { DataTablePage, ExportButton } from "@/components/common"
import { ActivityLogDetailContent } from "@/components/features/security/ActivityLogDetailDrawer"
import { ActivityLogsCategoryFilter } from "@/components/features/security/ActivityLogsCategoryFilter"
import { ActivityLogsDateRangeToolbar } from "@/components/features/security/ActivityLogsDateRangeToolbar"
import { ActivityLogsHeaderActions } from "@/components/features/security/ActivityLogsHeaderActions"
import { ExportLogsModal } from "@/components/features/security/ExportLogsModal"
import { useActivityLogsColumns } from "@/components/features/security/use-activity-logs-columns"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useActivityLogsMaster } from "@/hooks/security/use-activity-logs-master"
import { useLocale } from "@/hooks/use-locale"
import type { IActivityLogItem } from "@/types/security.types"
import { EXPORT_FORMAT, type ExportFormat } from "@/utils/export"

import { useState } from "react"

/**
 * Standardized ActivityLogs component powered by DataTablePage master component.
 * Integrates internal viewport scrolling, debounced search, responsive filters, and pinned pagination.
 */
export default function ActivityLogs() {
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

  return (
    <DataTablePage<IActivityLogItem>
      title={t("security:accessLogs.activityLogs.title")}
      description={t("security:accessLogs.activityLogs.description")}
      headerActions={
        <div className="flex items-center gap-2">
          <ExportButton
            onExport={(format) => {
              setExportFormat(format)
              setIsExportModalOpen(true)
            }}
            disabled={isLoading}
          />
          <ActivityLogsHeaderActions
            isFetching={isFetching}
            onRefresh={() => {
              void refetch()
            }}
          />
        </div>
      }
      search={{
        placeholder: t("security:accessLogs.activityLogs.searchPlaceholder"),
        value: searchTerm,
        onSearch: handleSearch,
        onClear: () => {
          handleSearch("")
        },
      }}
      filters={
        <ActivityLogsCategoryFilter
          category={query.category || "ALL"}
          onCategoryChange={(val) => {
            handleFilterChange("category", val)
          }}
        />
      }
      toolbarActions={
        <ActivityLogsDateRangeToolbar
          fromDate={query.fromDate}
          toDate={query.toDate}
          onDateRangeChange={({ startDate, endDate }) => {
            handleFilterChange("fromDate", startDate)
            handleFilterChange("toDate", endDate)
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
        render: () => <ActivityLogDetailContent logId={viewingLogId} />,
        widthClassName: "w-full sm:max-w-lg",
      }}
      isLoading={isLoading}
      isFetching={isFetching}
      emptyState={{
        title: t("security:accessLogs.activityLogs.empty.title"),
        description: t("security:accessLogs.activityLogs.empty.description"),
      }}
      onResetFilters={() => {
        handleSearch("")
        handleFilterChange("category", "ALL")
        handleFilterChange("fromDate", undefined)
        handleFilterChange("toDate", undefined)
      }}
      pagination={{
        currentPage,
        totalPages: totalPages || SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE,
        totalItems,
        itemsPerPage: pageSize,
        onPageChange: (p) => {
          setQuery((prev) => ({ ...prev, page: p }))
        },
        onItemsPerPageChange: (limit) => {
          setQuery((prev) => ({ ...prev, limit, page: SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE }))
        },
        pageSizeOptions: SYSTEM_CONFIG.PAGINATION.PAGE_SIZE_OPTIONS as unknown as number[],
      }}
      extraContent={
        <ExportLogsModal
          isOpen={isExportModalOpen}
          onClose={() => {
            setIsExportModalOpen(false)
          }}
          query={query}
          format={exportFormat}
        />
      }
    />
  )
}
