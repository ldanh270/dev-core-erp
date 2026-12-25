import { DataTablePage } from "@/components/common"
import { CreateRequisitionDialog } from "@/components/features/recruitment/CreateRequisitionDialog"
import { RequisitionDetailsDrawer } from "@/components/features/recruitment/RequisitionDetailsDrawer"
import { RequisitionsPriorityFilter } from "@/components/features/recruitment/RequisitionsPriorityFilter"
import { getRequisitionsColumns } from "@/components/features/recruitment/use-requisitions-columns"
import { useRequisitionsManagement } from "@/hooks/recruitment/use-requisitions-management"
import { useLocale } from "@/hooks/use-locale"
import type { IJobRequisition } from "@/types/recruitment.types"

import { useMemo } from "react"

import { FileSearch, Plus } from "lucide-react"

/**
 * Tier 2 Page Orchestrator for Job Requisitions.
 * Coordinates list filtering, priority queries, detail drawers, and create dialogs.
 */
export default function RequisitionsPage() {
  const { t } = useLocale()
  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    keyword,
    priorityFilter,
    hasActiveFilters,
    isLoading,
    isFetching,
    totalItems,
    totalPages,
    paginatedRequisitions,
    tabsConfig,
    hasPermission,
    employeeId,
    isCreateOpen,
    isEditOpen,
    selectedRequisition,
    viewingRequisitionId,
    handleSearch,
    handlePriorityChange,
    handleResetFilters,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseModal,
    handleViewDetails,
    handleCloseDrawer,
  } = useRequisitionsManagement()

  const columns = useMemo(
    () =>
      getRequisitionsColumns({
        hasPermission,
        employeeId,
        onViewDetails: handleViewDetails,
        onEdit: handleOpenEdit,
        t,
      }),
    [hasPermission, employeeId, handleViewDetails, handleOpenEdit, t],
  )

  return (
    <>
      <DataTablePage<IJobRequisition>
        title={t("recruitment:coreDashboard.requisitions.title")}
        description={t("recruitment:coreDashboard.requisitions.description")}
        variant="viewport"
        data={paginatedRequisitions}
        columns={columns}
        isLoading={isLoading}
        isFetching={isFetching}
        tabs={tabsConfig}
        keyExtractor={(req) => req.id}
        search={{
          value: keyword,
          onSearch: handleSearch,
          placeholder: t("recruitment:coreDashboard.requisitions.searchPlaceholder"),
        }}
        filters={
          <RequisitionsPriorityFilter
            priorityFilter={priorityFilter}
            hasActiveFilters={hasActiveFilters}
            onPriorityChange={handlePriorityChange}
            onResetFilters={handleResetFilters}
          />
        }
        primaryAction={
          hasPermission("recruitment.create")
            ? {
                label: t("recruitment:coreDashboard.requisitions.createButton"),
                icon: Plus,
                onClick: handleOpenCreate,
              }
            : undefined
        }
        emptyState={{
          icon: FileSearch,
          title: hasActiveFilters
            ? t("recruitment:coreDashboard.requisitions.emptyState.filteredTitle")
            : t("recruitment:coreDashboard.requisitions.emptyState.defaultTitle"),
          description: hasActiveFilters
            ? t("recruitment:coreDashboard.requisitions.emptyState.filteredDescription")
            : t("recruitment:coreDashboard.requisitions.emptyState.defaultDescription"),
        }}
        pagination={{
          currentPage: page,
          totalPages,
          totalItems,
          itemsPerPage: pageSize,
          onPageChange: setPage,
          onItemsPerPageChange: (value) => {
            setPageSize(value)
            setPage(1)
          },
        }}
      />

      <CreateRequisitionDialog
        open={isCreateOpen || isEditOpen}
        onOpenChange={handleCloseModal}
        requisition={selectedRequisition}
      />

      <RequisitionDetailsDrawer
        requisitionId={viewingRequisitionId}
        onClose={handleCloseDrawer}
        onEdit={handleOpenEdit}
      />
    </>
  )
}
