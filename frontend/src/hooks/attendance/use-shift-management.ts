import { useConfirm } from "@/components/common"
import { useDeleteShift, useShifts } from "@/hooks/attendance/use-shifts"
import { useLocale } from "@/hooks/use-locale"
import { useClientPagination } from "@/hooks/use-pagination"
import type { IWorkingShift } from "@/types/attendance.types"

import { useCallback, useMemo, useState } from "react"

/**
 * Encapsulates ShiftManagement state, search filtering, pagination, and modal toggles.
 * Adheres strictly to Single Responsibility Principle (SRP).
 */
export function useShiftManagement() {
  const { t } = useLocale()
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
        title: t("attendance:holidaysShifts.shifts.deleteConfirm.title"),
        description: t("attendance:holidaysShifts.shifts.deleteConfirm.description"),
        confirmText: t("actions.delete"),
        variant: "destructive",
      })
      if (!confirmed) return
      deleteMutation.mutate(id)
    },
    [confirm, deleteMutation, t],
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
    searchQuery,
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
