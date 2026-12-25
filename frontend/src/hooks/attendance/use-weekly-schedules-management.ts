import { useConfirm } from "@/components/common"
import {
  useDeleteWeeklyScheduleTemplate,
  useWeeklyScheduleTemplates,
} from "@/hooks/attendance/use-weekly-schedule-templates"
import { useLocale } from "@/hooks/use-locale"
import { useClientPagination } from "@/hooks/use-pagination"
import { usePermission } from "@/hooks/use-permission"
import { toast } from "@/lib/toast"
import type { IWeeklyScheduleTemplate } from "@/types/attendance.types"

import { useCallback, useMemo, useState } from "react"

/**
 * Encapsulates WeeklySchedules state, search filters, pagination, and template mutations.
 * Adheres strictly to Single Responsibility Principle (SRP).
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

  const [searchQuery, setSearchQuery] = useState("")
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

  const {
    paginatedItems: paginatedData,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalItems,
    totalPages,
    resetPage,
    paginationConfig,
  } = useClientPagination(filteredTemplates)

  const handleSearch = useCallback(
    (value: string) => {
      setSearchQuery(value)
      resetPage()
    },
    [resetPage],
  )

  return {
    templates: paginatedData,
    isLoading,
    searchQuery,
    totalItems,
    totalPages,
    currentPage,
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
