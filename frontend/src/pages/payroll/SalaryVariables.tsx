import { DataTablePage, useConfirm } from "@/components/common"
import { SalaryVariableFormPage } from "@/components/features/payroll/SalaryVariableFormPage"
import { useSalaryVariablesColumns } from "@/components/features/payroll/use-salary-variables-columns"
import { FORM_VIEW_MODE } from "@/config/entities/payroll.config"
import {
  type VariableRow,
  useSalaryVariablesManagement,
} from "@/hooks/payroll/use-salary-variables-management"
import { useLocale } from "@/hooks/use-locale"

import { Inbox, Plus } from "lucide-react"

/**
 * SalaryVariables — Standardized salary calculation variables management page.
 * Thin declarative composition shell powered by DataTablePage, useSalaryVariablesManagement, and useSalaryVariablesColumns.
 */
export default function SalaryVariables() {
  const { t } = useLocale()
  const confirm = useConfirm()
  const {
    variables,
    isLoading,
    searchTerm,
    totalItems,
    totalPages,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    activeTab,
    setActiveTab,
    view,
    selectedVariable,
    systemCount,
    customCount,
    totalCount,
    deleteMutation,
    handleCreate,
    handleEdit,
    handleCloseForm,
    handleSearch,
  } = useSalaryVariablesManagement()

  const columns = useSalaryVariablesColumns({
    currentPage,
    pageSize,
    confirm,
    onEdit: handleEdit,
    onDelete: (id) => deleteMutation.mutate(id),
    isDeleting: deleteMutation.isPending,
  })

  return view === FORM_VIEW_MODE.CREATE || view === FORM_VIEW_MODE.EDIT ? (
    <SalaryVariableFormPage
      initialData={selectedVariable}
      onSuccess={handleCloseForm}
      onCancel={handleCloseForm}
    />
  ) : (
    <DataTablePage<VariableRow>
      title={t("payroll:salaryTemplates.salaryVariables.page.title")}
      description={t("payroll:salaryTemplates.salaryVariables.page.description")}
      density="compact"
      primaryAction={{
        label: t("payroll:salaryTemplates.salaryVariables.page.createAction"),
        icon: Plus,
        onClick: handleCreate,
      }}
      tabs={{
        items: [
          {
            id: "all",
            label: t("payroll:salaryTemplates.salaryVariables.page.tabAll"),
            count: totalCount,
          },
          {
            id: "system",
            label: t("payroll:salaryTemplates.salaryVariables.page.tabSystem"),
            count: systemCount,
          },
          {
            id: "custom",
            label: t("payroll:salaryTemplates.salaryVariables.page.tabCustom"),
            count: customCount,
          },
        ],
        activeTab,
        onTabChange: setActiveTab,
      }}
      search={{
        placeholder: t("payroll:salaryTemplates.salaryVariables.page.searchPlaceholder"),
        value: searchTerm,
        onSearch: handleSearch,
      }}
      columns={columns}
      data={variables}
      keyExtractor={(item) => item.id}
      onRowClick={(item) => {
        if (!item.isSystem) {
          handleEdit(item)
        }
      }}
      isLoading={isLoading}
      emptyState={{
        icon: Inbox,
        title: t("payroll:salaryTemplates.salaryVariables.page.emptyTitle"),
        description: t("payroll:salaryTemplates.salaryVariables.page.emptyDescription"),
      }}
      pagination={{
        currentPage,
        totalPages,
        totalItems,
        itemsPerPage: pageSize,
        onPageChange: setCurrentPage,
        onItemsPerPageChange: setPageSize,
      }}
    />
  )
}
