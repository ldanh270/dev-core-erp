import { DataTablePage, ExportButton } from "@/components/common"
import { EmployeeDetailsDrawer } from "@/components/features/employees/EmployeeDetailsDrawer"
import { EmployeeEditDrawer } from "@/components/features/employees/EmployeeEditDrawer"
import { useEmployeeListColumns } from "@/components/features/employees/employee-list-columns"
import { ROUTES } from "@/config/routes.config"
import { useEmployeeMaster } from "@/hooks/employees/use-employee-master"
import { useLocale } from "@/hooks/use-locale"
import { routerNavigate } from "@/lib/router-navigator"

import { Plus } from "lucide-react"

/**
 * Standardized Employee List view powered by DataTablePage master component.
 * Pure dumb UI; query, pagination, search, and action handlers live in `useEmployeeMaster`.
 */
export default function EmployeeList() {
  const { t } = useLocale()
  const {
    query,
    tabsConfig,
    paginationConfig,
    editEmployee,
    setEditEmployee,
    viewingEmployeeId,
    setViewingEmployeeId,
    data,
    isLoading,
    isFetching,
    handleSearchKeyword,
    handleResetFilters,
    handleExport,
    handleDelete,
    handleReinstate,
    handleUnlock,
    isAdminOrManager,
  } = useEmployeeMaster()

  const columns = useEmployeeListColumns({
    isAdminOrManager,
    onDelete: handleDelete,
    onReinstate: handleReinstate,
    onUnlock: handleUnlock,
    onEdit: setEditEmployee,
    onView: setViewingEmployeeId,
  })

  return (
    <DataTablePage
      title={t("employees:directoryWizard.list.pageTitle")}
      description={t("employees:directoryWizard.list.pageDescription")}
      primaryAction={
        isAdminOrManager
          ? {
              label: t("employees:directoryWizard.list.addEmployee"),
              icon: Plus,
              onClick: () => routerNavigate(ROUTES.HRM.CREATE_EMPLOYEE),
            }
          : undefined
      }
      toolbarActions={<ExportButton onExport={handleExport} disabled={isLoading} />}
      tabs={tabsConfig}
      search={{
        placeholder: t("employees:directoryWizard.list.searchPlaceholder"),
        value: query.search || "",
        onSearch: handleSearchKeyword,
      }}
      columns={columns}
      data={data?.data || []}
      keyExtractor={(employee) => employee.id}
      onRowClick={(employee) => {
        setViewingEmployeeId(employee.id)
      }}
      activeRowKey={viewingEmployeeId}
      isLoading={isLoading}
      isFetching={isFetching}
      emptyState={{
        title: t("employees:directoryWizard.list.emptyTitle"),
        description: t("employees:directoryWizard.list.emptyDescription"),
      }}
      onResetFilters={handleResetFilters}
      pagination={paginationConfig}
      extraContent={
        <>
          <EmployeeEditDrawer
            isOpen={Boolean(editEmployee)}
            onClose={() => setEditEmployee(null)}
            employee={editEmployee}
          />
          <EmployeeDetailsDrawer
            employeeId={viewingEmployeeId}
            onClose={() => setViewingEmployeeId(null)}
            onEdit={setEditEmployee}
          />
        </>
      }
    />
  )
}
