import { useConfirm } from "@/components/common"
import { getShiftColumns } from "@/components/features/attendance/shift-columns"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useDeleteShift, useShifts } from "@/hooks/attendance/use-shifts"
import { useLocale } from "@/hooks/use-locale"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import type { IWorkingShift } from "@/types/attendance.types"

import { useCallback, useMemo, useState } from "react"

/**
 * Encapsulates URL-synced shift listing, search filtering, pagination, table column
 * construction, delete confirmation, and dialog visibility for `ShiftManagement`.
 *
 * @returns Paginated shift rows, memoized table columns, search/pagination state, and modal handlers.
 */
export function useShiftManagement() {
  const { t, locale } = useLocale()
  const confirm = useConfirm()
  const { data: shifts = [], isLoading } = useShifts()
  const deleteMutation = useDeleteShift()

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

  const totalItems = filteredShifts.length
  const totalPages = Math.ceil(totalItems / pageSize) || 1
  const safeCurrentPage = Math.min(Math.max(page, 1), totalPages)

  const paginatedData = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize
    return filteredShifts.slice(startIndex, startIndex + pageSize)
  }, [filteredShifts, safeCurrentPage, pageSize])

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

  const columns = useMemo(
    () =>
      getShiftColumns({
        currentPage: safeCurrentPage,
        pageSize,
        onEdit: handleEdit,
        onDelete: handleDelete,
        locale,
      }),
    [safeCurrentPage, pageSize, handleEdit, handleDelete, locale],
  )

  return {
    shifts: paginatedData,
    columns,
    isLoading,
    searchQuery,
    totalItems,
    totalPages,
    currentPage: safeCurrentPage,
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
