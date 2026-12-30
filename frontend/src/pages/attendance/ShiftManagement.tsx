import { DataTablePage } from "@/components/common"
import { ShiftDialog } from "@/components/features/attendance/ShiftDialog"
import { useShiftManagement } from "@/hooks/attendance/use-shift-management"
import { useLocale } from "@/hooks/use-locale"
import type { IWorkingShift } from "@/types/attendance.types"

import { Clock, Plus } from "lucide-react"

/**
 * Composes the working shifts management page with paginated table, search bar,
 * and create/edit shift dialog.
 * Presentation only; queries, columns, pagination, and modal state live in `useShiftManagement`.
 */
export default function ShiftManagement() {
  const { t } = useLocale()
  const {
    shifts,
    columns,
    isLoading,
    searchQuery,
    paginationConfig,
    sheetOpen,
    setSheetOpen,
    editing,
    handleCreate,
    handleEdit,
    handleSearch,
  } = useShiftManagement()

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
