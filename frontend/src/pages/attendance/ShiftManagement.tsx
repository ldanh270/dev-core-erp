import { DataTablePage } from "@/components/common"
import { ShiftDialog } from "@/components/features/attendance/ShiftDialog"
import { getShiftColumns } from "@/components/features/attendance/shift-columns"
import { useShiftManagement } from "@/hooks/attendance/use-shift-management"
import { useLocale } from "@/hooks/use-locale"
import type { IWorkingShift } from "@/types/attendance.types"

import { useMemo } from "react"

import { Clock, Plus } from "lucide-react"

/**
 * ShiftManagement — Standardized Management page for Defining and configuring Working Shifts.
 * Thin declarative composition shell powered by DataTablePage, useShiftManagement, and getShiftColumns.
 */
export default function ShiftManagement() {
  const { t, locale } = useLocale()
  const {
    shifts,
    isLoading,
    searchQuery,
    currentPage,
    pageSize,
    paginationConfig,
    sheetOpen,
    setSheetOpen,
    editing,
    handleCreate,
    handleEdit,
    handleDelete,
    handleSearch,
  } = useShiftManagement()

  const columns = useMemo(
    () =>
      getShiftColumns({
        currentPage,
        pageSize,
        onEdit: handleEdit,
        onDelete: handleDelete,
        locale,
      }),
    [currentPage, pageSize, handleEdit, handleDelete, locale],
  )

  return (
    <>
      <DataTablePage<IWorkingShift>
        title={t("attendance:holidaysShifts.shifts.page.title")}
        description={t("attendance:holidaysShifts.shifts.page.description")}
        density="compact"
        primaryAction={{
          label: t("attendance:holidaysShifts.shifts.page.addShift"),
          icon: Plus,
          onClick: handleCreate,
        }}
        search={{
          placeholder: t("attendance:holidaysShifts.shifts.page.searchPlaceholder"),
          value: searchQuery,
          onSearch: handleSearch,
        }}
        columns={columns}
        data={shifts}
        keyExtractor={(shift) => shift.id}
        onRowClick={handleEdit}
        activeRowKey={sheetOpen ? (editing?.id ?? null) : null}
        isLoading={isLoading}
        emptyState={{
          icon: Clock,
          title: t("attendance:holidaysShifts.shifts.page.emptyTitle"),
          description: t("attendance:holidaysShifts.shifts.page.emptyDescription"),
        }}
        pagination={paginationConfig}
      />

      <ShiftDialog open={sheetOpen} onOpenChange={setSheetOpen} initialData={editing} />
    </>
  )
}
