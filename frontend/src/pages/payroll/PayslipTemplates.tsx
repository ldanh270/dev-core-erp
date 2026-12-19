import { DataTablePage } from "@/components/common"
import { BulkAssignPayslipTemplateDialog } from "@/components/features/payroll/BulkAssignPayslipTemplateDialog"
import { CreatePayslipTemplateForm } from "@/components/features/payroll/CreatePayslipTemplateForm"
import { DeletePayslipTemplateDialog } from "@/components/features/payroll/DeletePayslipTemplateDialog"
import { usePayslipTemplatesColumns } from "@/components/features/payroll/use-payslip-templates-columns"
import { FORM_VIEW_MODE } from "@/config/entities/payroll.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { usePayslipTemplatesManagement } from "@/hooks/payroll/use-payslip-templates-management"
import { useLocale } from "@/hooks/use-locale"
import type { IPayslipTemplate } from "@/types/payroll.types"

import { Inbox, Plus } from "lucide-react"

/**
 * PayslipTemplates — Standardized payslip template management page.
 * Powered by DataTablePage master component with viewport-locked internal scrolling,
 * sticky header, standardized column widths, and pinned pagination footer.
 */
export default function PayslipTemplates() {
  const { t } = useLocale()
  const {
    view,
    setView,
    selectedTemplate,
    templateToDelete,
    setTemplateToDelete,
    templateToAssign,
    setTemplateToAssign,
    searchTerm,
    page,
    limit,
    isLoading,
    isDeleting,
    paginatedTemplates,
    totalItems,
    totalPages,
    handleDelete,
    handleOpenCreate,
    handleOpenEdit,
    handleOpenView,
    handleCloseForm,
    handleSearch,
    handlePageChange,
    handleLimitChange,
  } = usePayslipTemplatesManagement()

  const columns = usePayslipTemplatesColumns({
    page,
    limit,
    onOpenView: handleOpenView,
    onOpenEdit: handleOpenEdit,
    onAssign: setTemplateToAssign,
    onDelete: setTemplateToDelete,
  })

  return view !== FORM_VIEW_MODE.LIST ? (
    <CreatePayslipTemplateForm
      initialData={selectedTemplate}
      isReadOnly={view === FORM_VIEW_MODE.VIEW}
      onSuccess={handleCloseForm}
      onCancel={handleCloseForm}
      onEdit={() => {
        if (selectedTemplate) {
          setView(FORM_VIEW_MODE.EDIT)
        }
      }}
    />
  ) : (
    <>
      <DataTablePage<IPayslipTemplate>
        title={t("payroll:salaryTemplates.payslipTemplates.page.title")}
        description={t("payroll:salaryTemplates.payslipTemplates.page.description")}
        variant="viewport"
        data={paginatedTemplates}
        columns={columns}
        isLoading={isLoading}
        keyExtractor={(template) => template.id}
        onRowClick={handleOpenView}
        search={{
          value: searchTerm,
          debounceMs: SYSTEM_CONFIG.SEARCH.DEBOUNCE_MS,
          onSearch: handleSearch,
          placeholder: t("payroll:salaryTemplates.payslipTemplates.page.searchPlaceholder"),
        }}
        primaryAction={{
          label: t("payroll:salaryTemplates.payslipTemplates.page.createAction"),
          icon: Plus,
          onClick: handleOpenCreate,
        }}
        emptyState={{
          icon: Inbox,
          title: searchTerm.trim()
            ? t("payroll:salaryTemplates.payslipTemplates.page.emptySearchTitle")
            : t("payroll:salaryTemplates.payslipTemplates.page.emptyTitle"),
          description: searchTerm.trim()
            ? t("payroll:salaryTemplates.payslipTemplates.page.emptySearchDescription", {
                keyword: searchTerm,
              })
            : t("payroll:salaryTemplates.payslipTemplates.page.emptyDescription"),
        }}
        pagination={{
          currentPage: page,
          totalPages,
          totalItems,
          itemsPerPage: limit,
          onPageChange: handlePageChange,
          onItemsPerPageChange: handleLimitChange,
          pageSizeOptions: SYSTEM_CONFIG.PAGINATION.PAGE_SIZE_OPTIONS as unknown as number[],
        }}
      />

      <DeletePayslipTemplateDialog
        template={templateToDelete}
        onClose={() => {
          setTemplateToDelete(null)
        }}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
      />

      {templateToAssign && (
        <BulkAssignPayslipTemplateDialog
          open={Boolean(templateToAssign)}
          onOpenChange={(open) => {
            if (!open) setTemplateToAssign(null)
          }}
          template={templateToAssign}
        />
      )}
    </>
  )
}
