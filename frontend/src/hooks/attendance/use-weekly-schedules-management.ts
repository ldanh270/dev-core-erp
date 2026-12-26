import { useConfirm } from "@/components/common"
import { SYSTEM_CONFIG } from "@/config/system.config"
import {
  useDeleteWeeklyScheduleTemplate,
  useWeeklyScheduleTemplates,
} from "@/hooks/attendance/use-weekly-schedule-templates"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { toast } from "@/lib/toast"
import type { IWeeklyScheduleTemplate } from "@/types/attendance.types"

import { useCallback, useMemo, useState } from "react"

/**
 * Encapsulates URL-synced WeeklySchedules state, search filters, pagination, and template mutations.
 */
export function useWeeklySchedulesManagement() {
  const { t } = useLocale()
  const confirm = useConfirm()
  const { hasPermission } = usePermission()
  const canReadSchedules = hasPermission("attendance.weekly_schedule.read")

  const { data: templates = [], isLoading } = useWeeklyScheduleTemplates({
    enabled: canReadSchedules,
  })
  const deleteMutation = useDeleteWeeklyScheduleTemplate()

  const {
    page,
    setPage: setCurrentPage,
    pageSize,
    setPageSize,
    search: searchQuery,
    setSearch: handleSearch,
  } = useTableUrlState({
    defaultPageSize: SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT,
  })
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<IWeeklyScheduleTemplate | null>(null)
  const [applying, setApplying] = useState<IWeeklyScheduleTemplate | null>(null)

  const handleCreate = useCallback(() => {
    setEditing(null)
    setDialogOpen(true)
  }, [])

  const handleEdit = useCallback((template: IWeeklyScheduleTemplate) => {
    setEditing(template)
    setDialogOpen(true)
  }, [])

  const handleDelete = useCallback(
    async (id: string) => {
      const confirmed = await confirm({
        title: t("attendance:holidaysShifts.weeklySchedules.deleteConfirm.title"),
        description: t("attendance:holidaysShifts.weeklySchedules.deleteConfirm.description"),
        confirmText: t("actions.delete"),
        variant: "destructive",
      })
      if (!confirmed) return
      deleteMutation.mutate(id, {
        onSuccess: () => {
          toast.success(t("attendance:holidaysShifts.weeklySchedules.deleteConfirm.success"))
        },
      })
    },
    [confirm, deleteMutation, t],
  )

  const filteredTemplates = useMemo(() => {
    if (!canReadSchedules) return []
    if (!searchQuery.trim()) return templates
    const query = searchQuery.toLowerCase().trim()
    return templates.filter(
      (template) =>
        template.name.toLowerCase().includes(query) ||
        (template.description && template.description.toLowerCase().includes(query)),
    )
  }, [canReadSchedules, templates, searchQuery])

  const totalItems = filteredTemplates.length
  const totalPages = Math.ceil(totalItems / pageSize) || 1
  const safeCurrentPage = Math.min(Math.max(page, 1), totalPages)

  const paginatedData = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize
    return filteredTemplates.slice(startIndex, startIndex + pageSize)
  }, [filteredTemplates, safeCurrentPage, pageSize])

  const paginationConfig = useMemo(
    () => ({
      currentPage: safeCurrentPage,
      totalPages,
      totalItems,
      itemsPerPage: pageSize,
      onPageChange: setCurrentPage,
      onItemsPerPageChange: setPageSize,
    }),
    [pageSize, safeCurrentPage, setCurrentPage, setPageSize, totalItems, totalPages],
  )

  return {
    templates: paginatedData,
    isLoading,
    searchQuery,
    totalItems,
    totalPages,
    currentPage: safeCurrentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    paginationConfig,
    dialogOpen,
    setDialogOpen,
    editing,
    applying,
    setApplying,
    handleCreate,
    handleEdit,
    handleDelete,
    handleSearch,
  }
}
