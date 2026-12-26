import { DataTablePage } from "@/components/common"
import EmployeePayslipHistoryDialog from "@/components/features/payroll/EmployeePayslipHistoryDialog"
import EmployeeSalaryConfigDialog from "@/components/features/payroll/EmployeeSalaryConfigDialog"
import { useEmployeeSalaryColumns } from "@/components/features/payroll/use-employee-salary-columns"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useEmployeeSalaryManagement } from "@/hooks/payroll/use-employee-salary-management"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"

import { Inbox } from "lucide-react"

/**
 * EmployeeSalary — Enterprise employee salary and template assignment page.
 * Powered by DataTablePage master component with viewport-locked internal scrolling,
 * sticky header, standardized column widths, and pinned pagination footer.
 */
export default function EmployeeSalary() {
  const { t } = useLocale()
  const {
    page,
    limit,
    searchQuery,
    employees,
    totalItems,
    totalPages,
    isEmployeesLoading,
    isEmployeesFetching,
    templates,
    configDialogOpen,
    setConfigDialogOpen,
    historyDialogOpen,
    setHistoryDialogOpen,
    selectedEmployee,
    handleOpenConfigDialog,
    handleOpenHistoryDialog,
    handleSearch,
    handlePageChange,
    handleLimitChange,
  } = useEmployeeSalaryManagement()

  const columns = useEmployeeSalaryColumns({
    page,
    limit,
    templates,
    onOpenConfigDialog: handleOpenConfigDialog,
    onOpenHistoryDialog: handleOpenHistoryDialog,
  })

  return (
    <>
      <DataTablePage<IEmployee>
        title={t("payroll:salaryTemplates.employeeSalary.page.title")}
        description={t("payroll:salaryTemplates.employeeSalary.page.description")}
        variant="viewport"
        data={employees}
        columns={columns}
        isLoading={isEmployeesLoading}
        isFetching={isEmployeesFetching}
        keyExtractor={(emp) => emp.id}
        search={{
          value: searchQuery,
          debounceMs: SYSTEM_CONFIG.SEARCH.DEBOUNCE_MS,
          onSearch: handleSearch,
          placeholder: t("payroll:salaryTemplates.employeeSalary.page.searchPlaceholder"),
        }}
        emptyState={{
          icon: Inbox,
          title: searchQuery.trim()
            ? t("payroll:salaryTemplates.employeeSalary.page.emptySearchTitle")
            : t("payroll:salaryTemplates.employeeSalary.page.emptyTitle"),
          description: searchQuery.trim()
            ? t("payroll:salaryTemplates.employeeSalary.page.emptySearchDescription", {
                keyword: searchQuery,
              })
            : t("payroll:salaryTemplates.employeeSalary.page.emptyDescription"),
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

      <EmployeeSalaryConfigDialog
        open={configDialogOpen}
        onOpenChange={setConfigDialogOpen}
        employee={selectedEmployee}
      />

      <EmployeePayslipHistoryDialog
        open={historyDialogOpen}
        onOpenChange={setHistoryDialogOpen}
        employee={selectedEmployee}
      />
    </>
  )
}
