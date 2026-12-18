import { DataTablePage } from "@/components/common"
import { PermissionMatrixStatsCards } from "@/components/features/security/PermissionMatrixStatsCards"
import { PermissionMatrixToolbarActions } from "@/components/features/security/PermissionMatrixToolbarActions"
import { usePermissionMatrixColumns } from "@/components/features/security/use-permission-matrix-columns"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { usePermissionMatrix } from "@/hooks/security/use-permission-matrix"
import { useLocale } from "@/hooks/use-locale"
import type { IRouteManifestEntry } from "@/types/system/route.types"

/**
 * PermissionMatrix page component.
 * Pure orchestrator displaying system route access manifests and required permissions.
 */
export default function PermissionMatrix() {
  const { t } = useLocale()
  const {
    loading,
    search,
    methodFilter,
    sortBy,
    currentPage,
    pageSize,
    stats,
    paginatedData,
    totalItems,
    totalPages,
    handleSearch,
    handleClearSearch,
    handleSortChange,
    handleMethodChange,
    handlePageChange,
    handlePageSizeChange,
  } = usePermissionMatrix()

  const columns = usePermissionMatrixColumns()

  return (
    <DataTablePage<IRouteManifestEntry>
      title={t("security:accessLogs.permissionMatrix.title")}
      description={t("security:accessLogs.permissionMatrix.description")}
      subHeader={<PermissionMatrixStatsCards stats={stats} />}
      search={{
        value: search,
        placeholder: t("security:accessLogs.permissionMatrix.searchPlaceholder"),
        onSearch: handleSearch,
        onClear: handleClearSearch,
      }}
      toolbarActions={
        <PermissionMatrixToolbarActions
          sortBy={sortBy}
          onSortChange={handleSortChange}
          methodFilter={methodFilter}
          onMethodChange={handleMethodChange}
        />
      }
      columns={columns}
      data={paginatedData}
      keyExtractor={(row, index) => `${row.method}-${row.path}-${index}`}
      isLoading={loading}
      emptyState={{
        title: t("security:accessLogs.permissionMatrix.empty.title"),
        description: t("security:accessLogs.permissionMatrix.empty.description"),
      }}
      pagination={{
        currentPage,
        totalPages,
        totalItems,
        itemsPerPage: pageSize,
        onPageChange: handlePageChange,
        onItemsPerPageChange: handlePageSizeChange,
        pageSizeOptions: SYSTEM_CONFIG.PAGINATION.PAGE_SIZE_OPTIONS as unknown as number[],
      }}
    />
  )
}
