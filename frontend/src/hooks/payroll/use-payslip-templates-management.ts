import { FORM_VIEW_MODE, type FormViewMode } from "@/config/entities/payroll.config"
import { PAYROLL_MESSAGES } from "@/config/messages/payroll.message"
import { SYSTEM_CONFIG } from "@/config/system.config"
import {
  useDeletePayslipTemplate,
  usePayslipTemplates,
} from "@/hooks/payroll/use-payslip-templates"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { toast } from "@/lib/toast"
import type { IPayslipTemplate } from "@/types/payroll.types"

import { useCallback, useMemo, useState } from "react"

/**
 * Custom hook orchestrating URL-synced payslip template listing, delete confirmations, and assignment dialogs.
 */
export function usePayslipTemplatesManagement() {
  const {
    page,
    setPage: handlePageChange,
    pageSize: limit,
    setPageSize: handleLimitChange,
    search: searchTerm,
    setSearch: handleSearch,
  } = useTableUrlState({
    defaultPageSize: SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT,
  })

  const [view, setView] = useState<FormViewMode>(FORM_VIEW_MODE.LIST)
  const [selectedTemplate, setSelectedTemplate] = useState<IPayslipTemplate | null>(null)
  const [templateToDelete, setTemplateToDelete] = useState<IPayslipTemplate | null>(null)
  const [templateToAssign, setTemplateToAssign] = useState<IPayslipTemplate | null>(null)

  const { data: templates, isLoading } = usePayslipTemplates()
  const { mutateAsync: deleteTemplate, isPending: isDeleting } = useDeletePayslipTemplate()

  const handleDelete = useCallback(async () => {
    if (!templateToDelete) return
    try {
      await deleteTemplate(templateToDelete.id)
      toast.success(PAYROLL_MESSAGES.SUCCESS.DELETE_PAYSLIP_TEMPLATE)
      setTemplateToDelete(null)
    } catch {
      toast.error(PAYROLL_MESSAGES.ERRORS.DELETE_PAYSLIP_TEMPLATE)
    }
  }, [templateToDelete, deleteTemplate])

  const handleOpenCreate = useCallback(() => {
    setSelectedTemplate(null)
    setView(FORM_VIEW_MODE.CREATE)
  }, [])

  const handleOpenEdit = useCallback((template: IPayslipTemplate) => {
    setSelectedTemplate(template)
    setView(FORM_VIEW_MODE.EDIT)
  }, [])

  const handleOpenView = useCallback((template: IPayslipTemplate) => {
    setSelectedTemplate(template)
    setView(FORM_VIEW_MODE.VIEW)
  }, [])

  const handleCloseForm = useCallback(() => {
    setView(FORM_VIEW_MODE.LIST)
    setSelectedTemplate(null)
  }, [])

  const filteredTemplates = useMemo(() => {
    if (!templates) return []
    const s = searchTerm.toLowerCase().trim()
    if (!s) return templates
    return templates.filter((template) => template.name.toLowerCase().includes(s))
  }, [templates, searchTerm])

  const totalPages = Math.ceil(filteredTemplates.length / limit) || 1
  const safePage = Math.min(Math.max(page, 1), totalPages)

  const paginatedTemplates = useMemo(() => {
    return filteredTemplates.slice((safePage - 1) * limit, safePage * limit)
  }, [filteredTemplates, safePage, limit])

  return {
    view,
    setView,
    selectedTemplate,
    templateToDelete,
    setTemplateToDelete,
    templateToAssign,
    setTemplateToAssign,
    searchTerm,
    page: safePage,
    limit,
    isLoading,
    isDeleting,
    paginatedTemplates,
    totalItems: filteredTemplates.length,
    totalPages,
    handleDelete,
    handleOpenCreate,
    handleOpenEdit,
    handleOpenView,
    handleCloseForm,
    handleSearch,
    handlePageChange,
    handleLimitChange,
  }
}
