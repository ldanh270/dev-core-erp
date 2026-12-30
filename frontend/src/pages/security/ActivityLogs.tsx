import { DataTablePage, ExportButton } from "@/components/common"
import { ActivityLogDetailContent } from "@/components/features/security/ActivityLogDetailContent"
import { ActivityLogsCategoryFilter } from "@/components/features/security/ActivityLogsCategoryFilter"
import { ActivityLogsDateRangeToolbar } from "@/components/features/security/ActivityLogsDateRangeToolbar"
import { ActivityLogsHeaderActions } from "@/components/features/security/ActivityLogsHeaderActions"
import { ExportLogsModal } from "@/components/features/security/ExportLogsModal"
import { useActivityLogsPage } from "@/hooks/security/use-activity-logs-page"
import type { IActivityLogItem } from "@/types/security.types"

/**
 * Renders the system Activity Logs table page with category/date filters, detail drawer, and export modal.
 * UI only; query coordination, URL filters, and modal state live in `useActivityLogsPage`.
 */
export default function ActivityLogs() {
  const {
    t,
    query,
    rows,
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
  } = useActivityLogsPage()

  return (
    <DataTablePage<IActivityLogItem>
      title={t("security:accessLogs.activityLogs.title")}
      description={t("security:accessLogs.activityLogs.description")}
      headerActions={
        <div className="flex items-center gap-2">
          <ExportButton onExport={handleOpenExport} disabled={isLoading} />
          <ActivityLogsHeaderActions isFetching={isFetching} onRefresh={handleRefresh} />
        </div>
      }
      search={{
        placeholder: t("security:accessLogs.activityLogs.searchPlaceholder"),
        value: searchTerm,
        onSearch: handleSearch,
        onClear: handleClearSearch,
      }}
      filters={
        <ActivityLogsCategoryFilter
          category={query.category || "ALL"}
          onCategoryChange={handleCategoryChange}
        />
      }
      toolbarActions={
        <ActivityLogsDateRangeToolbar
          fromDate={query.fromDate}
          toDate={query.toDate}
          onDateRangeChange={handleDateRangeChange}
        />
      }
      columns={columns}
      data={rows}
      keyExtractor={(log) => log.id}
      onRowClick={handleRowClick}
      activeRowKey={viewingLogId}
      detailDrawer={{
        isOpen: Boolean(viewingLogId),
        onClose: handleCloseDetailDrawer,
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
      onResetFilters={handleResetFilters}
      pagination={pagination}
      extraContent={
        <ExportLogsModal
          isOpen={isExportModalOpen}
          onClose={handleCloseExport}
          query={query}
          format={exportFormat}
        />
      }
    />
  )
}
