import {
  COMPONENT_SOURCE,
  FORM_VIEW_MODE,
  type FormViewMode,
} from "@/config/entities/payroll.config"
import { PAYROLL_MESSAGES } from "@/config/messages/payroll.message"
import { SYSTEM_CONFIG } from "@/config/system.config"
import {
  useDeleteSalaryComponent,
  useSalaryComponents,
} from "@/hooks/payroll/use-salary-components"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { toast } from "@/lib/toast"
import type { ISalaryComponent } from "@/types/payroll.types"

import { useCallback, useMemo, useState } from "react"

/**
 * Encapsulates salary component list querying, tab/search filtering, and create/edit/delete dialog state.
 */
export function useSalaryComponentsManagement() {
  const { data: components, isLoading } = useSalaryComponents()
  const { mutateAsync: deleteComponent, isPending: isDeleting } = useDeleteSalaryComponent()

  const {
    page,
    setPage,
    pageSize: limit,
    setPageSize: handlePageSizeChange,
    search: searchTerm,
    setSearch: handleSearch,
    activeTab,
    setActiveTab,
  } = useTableUrlState({
    defaultPageSize: SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT,
  })

  const [view, setView] = useState<FormViewMode>(FORM_VIEW_MODE.LIST)
  const [selectedComponent, setSelectedComponent] = useState<ISalaryComponent | null>(null)
  const [componentToDelete, setComponentToDelete] = useState<ISalaryComponent | null>(null)

  const handleCreate = useCallback(() => {
    setSelectedComponent(null)
    setView(FORM_VIEW_MODE.CREATE)
  }, [])

  const handleEdit = useCallback((comp: ISalaryComponent) => {
    setSelectedComponent(comp)
    setView(comp.isSystem ? FORM_VIEW_MODE.VIEW : FORM_VIEW_MODE.EDIT)
  }, [])

  const handleCloseForm = useCallback(() => {
    setView(FORM_VIEW_MODE.LIST)
    setSelectedComponent(null)
  }, [])

  const handleDelete = useCallback(async () => {
    if (!componentToDelete) return
    try {
      await deleteComponent(componentToDelete.id)
      toast.success(PAYROLL_MESSAGES.SUCCESS.DELETE_SALARY_COMPONENT)
      setComponentToDelete(null)
    } catch (err) {
      const error = err as {
        response?: { data?: { message?: string; error?: { message?: string } } }
      }
      toast.error(
        error.response?.data?.error?.message ||
          error.response?.data?.message ||
          PAYROLL_MESSAGES.ERRORS.DELETE_SALARY_COMPONENT,
      )
    }
  }, [componentToDelete, deleteComponent])

  const counts = useMemo(() => {
    const list = components ?? []
    return {
      all: list.length,
      system: list.filter((c) => c.source === COMPONENT_SOURCE.SYSTEM).length,
      constant: list.filter((c) => c.source === COMPONENT_SOURCE.CONSTANT).length,
      formula: list.filter((c) => c.source === COMPONENT_SOURCE.FORMULA).length,
    }
  }, [components])

  const filteredComponents = useMemo(() => {
    if (!components) return []
    const s = searchTerm.toLowerCase().trim()
    return components.filter((c) => {
      if (activeTab === "system" && c.source !== COMPONENT_SOURCE.SYSTEM) return false
      if (activeTab === "constant" && c.source !== COMPONENT_SOURCE.CONSTANT) return false
      if (activeTab === "formula" && c.source !== COMPONENT_SOURCE.FORMULA) return false
      if (!s) return true
      return (
        c.name.toLowerCase().includes(s) ||
        c.code.toLowerCase().includes(s) ||
        c.formula.toLowerCase().includes(s)
      )
    })
  }, [components, searchTerm, activeTab])

  const totalPages = Math.ceil(filteredComponents.length / limit) || 1
  const safePage = Math.min(Math.max(page, 1), totalPages)

  const paginatedComponents = useMemo(() => {
    return filteredComponents.slice((safePage - 1) * limit, safePage * limit)
  }, [filteredComponents, safePage, limit])

  return {
    components: paginatedComponents,
    isLoading,
    searchTerm,
    activeTab,
    setActiveTab,
    counts,
    totalItems: filteredComponents.length,
    totalPages,
    currentPage: safePage,
    setCurrentPage: setPage,
    pageSize: limit,
    setPageSize: handlePageSizeChange,
    view,
    selectedComponent,
    componentToDelete,
    setComponentToDelete,
    isDeleting,
    handleCreate,
    handleEdit,
    handleCloseForm,
    handleDelete,
    handleSearch,
  }
}
