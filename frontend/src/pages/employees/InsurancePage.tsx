import { DataTablePage, ExportButton } from "@/components/common"
import { EmployeeEditDrawer } from "@/components/features/employees/EmployeeEditDrawer"
import { useInsuranceColumns } from "@/components/features/employees/insurance-columns"
import { useInsuranceManagement } from "@/hooks/employees/use-insurance-management"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"

/**
 * Standardized Social & Health Insurance management page.
 * Thin declarative composition shell powered by DataTablePage and useInsuranceManagement hook.
 */
export default function InsurancePage() {
  const { t } = useLocale()
  const {
    employees,
    isLoading,
    isFetching,
    totalItems,
    totalPages,
    currentPage,
    pageSize,
    searchTerm,
    editingEmployee,
    setEditingEmployee,
    handleSearch,
    handlePageChange,
    handleLimitChange,
    handleExport,
  } = useInsuranceManagement()

  const columns = useInsuranceColumns()

  return (
    <DataTablePage<IEmployee>
      title={t("employees:contractsInsurance.insurancePage.title")}
      description={t("employees:contractsInsurance.insurancePage.description")}
      density="compact"
      toolbarActions={<ExportButton onExport={handleExport} disabled={isLoading} />}
      search={{
        placeholder: t("employees:contractsInsurance.insurancePage.searchPlaceholder"),
        value: searchTerm,
        onSearch: handleSearch,
      }}
      onResetFilters={() => {
        handleSearch("")
      }}
      columns={columns}
      data={employees}
      keyExtractor={(employee) => employee.id}
      onRowClick={setEditingEmployee}
      activeRowKey={editingEmployee?.id ?? null}
      isLoading={isLoading}
      isFetching={isFetching}
      pagination={{
        currentPage,
        totalPages,
        totalItems,
        itemsPerPage: pageSize,
        onPageChange: handlePageChange,
        onItemsPerPageChange: handleLimitChange,
      }}
      extraContent={
        <EmployeeEditDrawer
          isOpen={Boolean(editingEmployee)}
          onClose={() => {
            setEditingEmployee(null)
          }}
          employee={editingEmployee}
        />
      }
    />
  )
}
