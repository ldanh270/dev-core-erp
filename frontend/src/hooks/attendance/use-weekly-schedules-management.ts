import { useConfirm } from "@/components/common"
import { ATTENDANCE_MESSAGES } from "@/config/messages/attendance.message"
import {
  useDeleteWeeklyScheduleTemplate,
  useWeeklyScheduleTemplates,
} from "@/hooks/attendance/use-weekly-schedule-templates"
import { useClientPagination } from "@/hooks/use-pagination"
import { usePermission } from "@/hooks/use-permission"
import { toast } from "@/lib/toast"
import type { IWeeklyScheduleTemplate } from "@/types/attendance.types"

import { useCallback, useMemo, useState } from "react"

const { WEEKLY_SCHEDULES: WEEKLY_SCHEDULE_MSGS } = ATTENDANCE_MESSAGES

/**
 * Encapsulates WeeklySchedules state, search filters, pagination, and template mutations.
 * Adheres strictly to Single Responsibility Principle (SRP).
 */
export function useWeeklySchedulesManagement() {
  const confirm = useConfirm()
  const { hasPermission } = usePermission()
  const canReadSchedules = hasPermission("attendance.weekly_schedule.read")

  const { data: templates = [], isLoading } = useWeeklyScheduleTemplates()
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
        title: "Xóa mẫu lịch tuần",
        description: WEEKLY_SCHEDULE_MSGS.DELETE_CONFIRM,
        confirmText: "Xóa",
        variant: "destructive",
      })
      if (!confirmed) return
      deleteMutation.mutate(id, {
        onSuccess: () => {
          toast.success(WEEKLY_SCHEDULE_MSGS.DELETE_SUCCESS)
        },
      })
    },
    [confirm, deleteMutation],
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
