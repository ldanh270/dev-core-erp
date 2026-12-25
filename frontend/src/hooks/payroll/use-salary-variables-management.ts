import { FORM_VIEW_MODE, type FormViewMode } from "@/config/entities/payroll.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useDeleteSalaryVariable, useSalaryVariables } from "@/hooks/payroll/use-salary-variable"
import type { ISalaryVariable } from "@/hooks/payroll/use-salary-variable"
import { useLocale } from "@/hooks/use-locale"

import { useCallback, useMemo, useState } from "react"

export type VariableRow = Omit<ISalaryVariable, "value"> & {
  value: number | string
  isSystem?: boolean
}

const SYSTEM_VARIABLE_TIMESTAMP = new Date().toISOString()

/**
 * Custom hook to encapsulate SalaryVariables state, pagination, and deletion logic.
 * Adheres strictly to Single Responsibility Principle (SRP).
 */
export function useSalaryVariablesManagement() {
  const { t } = useLocale()
  const { data: userVariables, isLoading } = useSalaryVariables()
  const deleteMutation = useDeleteSalaryVariable()

  const [activeTab, setActiveTab] = useState<string>("all")
  const [view, setView] = useState<FormViewMode>(FORM_VIEW_MODE.LIST)
  const [selectedVariable, setSelectedVariable] = useState<ISalaryVariable | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState<number>(SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT)

  const handleCreate = useCallback(() => {
    setSelectedVariable(null)
    setView(FORM_VIEW_MODE.CREATE)
  }, [])

  const handleEdit = useCallback((variable: VariableRow) => {
    if (!variable.isSystem) {
      setSelectedVariable(variable as ISalaryVariable)
      setView(FORM_VIEW_MODE.EDIT)
    }
  }, [])

  const handleCloseForm = useCallback(() => {
    setView(FORM_VIEW_MODE.LIST)
    setSelectedVariable(null)
  }, [])

  const handleSearch = useCallback((val: string) => {
    setSearchTerm(val)
    setPage(1)
  }, [])

  const systemVariables: VariableRow[] = useMemo(
    () => [
      {
        id: "sys_baseSalary",
        code: "baseSalary",
        name: t("payroll:salaryTemplates.systemVariables.items.baseSalary.name"),
        value: t("payroll:salaryTemplates.systemVariables.items.baseSalary.source"),
        description: t("payroll:salaryTemplates.systemVariables.items.baseSalary.description"),
        isActive: true,
        isSystem: true,
        createdAt: SYSTEM_VARIABLE_TIMESTAMP,
        updatedAt: SYSTEM_VARIABLE_TIMESTAMP,
      },
      {
        id: "sys_workingDays",
        code: "workingDays",
        name: t("payroll:salaryTemplates.systemVariables.items.workingDays.name"),
        value: t("payroll:salaryTemplates.systemVariables.items.workingDays.source"),
        description: t("payroll:salaryTemplates.systemVariables.items.workingDays.description"),
        isActive: true,
        isSystem: true,
        createdAt: SYSTEM_VARIABLE_TIMESTAMP,
        updatedAt: SYSTEM_VARIABLE_TIMESTAMP,
      },
      {
        id: "sys_actualWorkingDays",
        code: "actualWorkingDays",
        name: t("payroll:salaryTemplates.systemVariables.items.actualWorkingDays.name"),
        value: t("payroll:salaryTemplates.systemVariables.items.actualWorkingDays.source"),
        description: t(
          "payroll:salaryTemplates.systemVariables.items.actualWorkingDays.description",
        ),
        isActive: true,
        isSystem: true,
        createdAt: SYSTEM_VARIABLE_TIMESTAMP,
        updatedAt: SYSTEM_VARIABLE_TIMESTAMP,
      },
      {
        id: "sys_overtimeMinutes",
        code: "overtimeMinutes",
        name: t("payroll:salaryTemplates.systemVariables.items.overtimeMinutes.name"),
        value: t("payroll:salaryTemplates.systemVariables.items.overtimeMinutes.source"),
        description: t("payroll:salaryTemplates.systemVariables.items.overtimeMinutes.description"),
        isActive: true,
        isSystem: true,
        createdAt: SYSTEM_VARIABLE_TIMESTAMP,
        updatedAt: SYSTEM_VARIABLE_TIMESTAMP,
      },
      {
        id: "sys_paidLeaveDays",
        code: "paidLeaveDays",
        name: t("payroll:salaryTemplates.systemVariables.items.paidLeaveDays.name"),
        value: t("payroll:salaryTemplates.systemVariables.items.paidLeaveDays.source"),
        description: t("payroll:salaryTemplates.systemVariables.items.paidLeaveDays.description"),
        isActive: true,
        isSystem: true,
        createdAt: SYSTEM_VARIABLE_TIMESTAMP,
        updatedAt: SYSTEM_VARIABLE_TIMESTAMP,
      },
      {
        id: "sys_unpaidLeaveDays",
        code: "unpaidLeaveDays",
        name: t("payroll:salaryTemplates.systemVariables.items.unpaidLeaveDays.name"),
        value: t("payroll:salaryTemplates.systemVariables.items.unpaidLeaveDays.source"),
        description: t("payroll:salaryTemplates.systemVariables.items.unpaidLeaveDays.description"),
        isActive: true,
        isSystem: true,
        createdAt: SYSTEM_VARIABLE_TIMESTAMP,
        updatedAt: SYSTEM_VARIABLE_TIMESTAMP,
      },
    ],
    [t],
  )

  const allVariables: VariableRow[] = useMemo(() => {
    const custom: VariableRow[] = (userVariables ?? []).map((v) => ({ ...v, isSystem: false }))
    return [...systemVariables, ...custom]
  }, [systemVariables, userVariables])

  const filteredVariables = useMemo(() => {
    return allVariables.filter((item) => {
      if (activeTab === "system" && !item.isSystem) return false
      if (activeTab === "custom" && item.isSystem) return false

      if (searchTerm.trim()) {
        const s = searchTerm.toLowerCase().trim()
        return (
          item.name.toLowerCase().includes(s) ||
          item.code.toLowerCase().includes(s) ||
          (item.description && item.description.toLowerCase().includes(s))
        )
      }
      return true
    })
  }, [allVariables, activeTab, searchTerm])

  const handleTabChange = useCallback((tab: string) => {
    setActiveTab(tab)
    setPage(1)
  }, [])

  const handlePageSizeChange = useCallback((nextLimit: number) => {
    setLimit(nextLimit)
    setPage(1)
  }, [])

  const totalPages = Math.ceil(filteredVariables.length / limit) || 1
  const safePage = Math.min(Math.max(page, 1), totalPages)

  const paginatedVariables = useMemo(() => {
    const start = (safePage - 1) * limit
    return filteredVariables.slice(start, start + limit)
  }, [filteredVariables, safePage, limit])

  const systemCount = systemVariables.length
  const customCount = userVariables?.length ?? 0
  const totalCount = systemCount + customCount

  return {
    variables: paginatedVariables,
    isLoading,
    searchTerm,
    totalItems: filteredVariables.length,
    totalPages,
    currentPage: safePage,
    setCurrentPage: setPage,
    pageSize: limit,
    setPageSize: handlePageSizeChange,
    activeTab,
    setActiveTab: handleTabChange,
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
  }
}
