import { SYSTEM_CONFIG } from "@/config/system.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { usePayslipTemplates } from "@/hooks/payroll/use-employee-salary-config"
import { useTableUrlState } from "@/hooks/use-table-url-state"

import { useCallback, useState } from "react"

/**
 * Custom hook orchestrating employee salary query, search filters, modal states, and pagination.
 */
export interface ISelectedSalaryEmployee {
  id: string
  fullName: string
  position?: string
}

/** Custom hook orchestrating URL-synced employee salary query, search filters, modal states, and pagination. */
export function useEmployeeSalaryManagement() {
  const {
    page,
    setPage: handlePageChange,
    pageSize: limit,
    setPageSize: handleLimitChange,
    search: searchQuery,
    setSearch: handleSearch,
  } = useTableUrlState({
    defaultPageSize: SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT,
  })

  const [configDialogOpen, setConfigDialogOpen] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<ISelectedSalaryEmployee | null>(null)
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false)

  const {
    data: employeeData,
    isLoading: isEmployeesLoading,
    isFetching: isEmployeesFetching,
  } = useEmployees({
    page,
    limit,
    search: searchQuery.trim() || undefined,
  })

  const { data: templates } = usePayslipTemplates()

  const handleOpenConfigDialog = useCallback((emp: ISelectedSalaryEmployee) => {
    setSelectedEmployee(emp)
    setConfigDialogOpen(true)
  }, [])

  const handleOpenHistoryDialog = useCallback((emp: ISelectedSalaryEmployee) => {
    setSelectedEmployee(emp)
    setHistoryDialogOpen(true)
  }, [])

  return {
    page,
    limit,
    searchQuery,
    employees: employeeData?.data ?? [],
    totalItems: employeeData?.meta.total || 0,
    totalPages: employeeData?.meta.totalPages || 1,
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
  }
}
