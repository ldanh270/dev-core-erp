import { useConfirm } from "@/components/common"
import { ATTENDANCE_MESSAGES } from "@/config/messages/attendance.message"
import { useDeleteShift, useShifts } from "@/hooks/attendance/use-shifts"
import { useClientPagination } from "@/hooks/use-pagination"
import type { IWorkingShift } from "@/types/attendance.types"

import { useCallback, useMemo, useState } from "react"

const { SHIFT_MANAGEMENT } = ATTENDANCE_MESSAGES

/**
 * Encapsulates ShiftManagement state, search filtering, pagination, and modal toggles.
 * Adheres strictly to Single Responsibility Principle (SRP).
 */
export function useShiftManagement() {
  const confirm = useConfirm()
  const { data: shifts = [], isLoading } = useShifts()
  const deleteMutation = useDeleteShift()

  const [searchQuery, setSearchQuery] = useState("")
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editing, setEditing] = useState<IWorkingShift | null>(null)

  const handleCreate = useCallback(() => {
    setEditing(null)
    setSheetOpen(true)
  }, [])

  const handleEdit = useCallback((shift: IWorkingShift) => {
    setEditing(shift)
    setSheetOpen(true)
  }, [])

  const handleDelete = useCallback(
    async (id: string) => {
      const confirmed = await confirm({
        title: "Xóa ca làm việc",
        description: SHIFT_MANAGEMENT.DELETE_CONFIRM,
        confirmText: "Xóa",
        variant: "destructive",
      })
      if (!confirmed) return
      deleteMutation.mutate(id)
    },
    [confirm, deleteMutation],
  )

  const filteredShifts = useMemo(() => {
    if (!searchQuery.trim()) return shifts
    const query = searchQuery.toLowerCase().trim()
    return shifts.filter((shift) => shift.name.toLowerCase().includes(query))
  }, [shifts, searchQuery])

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
  } = useClientPagination(filteredShifts)

  const handleSearch = useCallback(
    (value: string) => {
      setSearchQuery(value)
      resetPage()
    },
    [resetPage],
  )

  return {
    shifts: paginatedData,
    isLoading,
    totalItems,
    totalPages,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    paginationConfig,
    sheetOpen,
    setSheetOpen,
    editing,
    handleCreate,
    handleEdit,
    handleDelete,
    handleSearch,
  }
}
