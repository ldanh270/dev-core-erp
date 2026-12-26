import { DataTablePage } from "@/components/common"
import { getWeeklySchedulesColumns } from "@/components/features/attendance/weekly-schedules-columns"
import { ApplyWeeklyScheduleTemplateDialog } from "@/components/features/attendance/weekly-schedules/ApplyWeeklyScheduleTemplateDialog"
import { WeeklyScheduleTemplateDialog } from "@/components/features/attendance/weekly-schedules/WeeklyScheduleTemplateDialog"
import { useWeeklySchedulesManagement } from "@/hooks/attendance/use-weekly-schedules-management"
import { useLocale } from "@/hooks/use-locale"
import type { IWeeklyScheduleTemplate } from "@/types/attendance.types"

import { useMemo } from "react"

import { Plus } from "lucide-react"

/**
 * Standardized Weekly Schedules Template page.
 * Thin declarative composition shell powered by DataTablePage, useWeeklySchedulesManagement, and getWeeklySchedulesColumns.
 */
export default function WeeklySchedules() {
  const { t, locale } = useLocale()
  const {
    templates,
    isLoading,
    searchQuery,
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
  } = useWeeklySchedulesManagement()

  const columns = useMemo(
    () =>
      getWeeklySchedulesColumns({
        onEdit: handleEdit,
        onDelete: handleDelete,
        onApply: setApplying,
        locale,
      }),
    [handleEdit, handleDelete, setApplying, locale],
  )

  return (
    <>
      <DataTablePage<IWeeklyScheduleTemplate>
        title={t("attendance:holidaysShifts.weeklySchedules.page.title")}
        description={t("attendance:holidaysShifts.weeklySchedules.page.description")}
        density="compact"
        primaryAction={{
          label: t("attendance:holidaysShifts.weeklySchedules.page.createTemplate"),
          icon: Plus,
          onClick: handleCreate,
        }}
        search={{
          placeholder: t("attendance:holidaysShifts.weeklySchedules.page.searchPlaceholder"),
          value: searchQuery,
          onSearch: handleSearch,
        }}
        columns={columns}
        data={templates}
        keyExtractor={(template) => template.id}
        onRowClick={handleEdit}
        activeRowKey={dialogOpen ? (editing?.id ?? null) : null}
        isLoading={isLoading}
        pagination={paginationConfig}
      />

      <WeeklyScheduleTemplateDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
      />

      <ApplyWeeklyScheduleTemplateDialog
        open={Boolean(applying)}
        onOpenChange={(open) => {
          if (!open) setApplying(null)
        }}
        template={applying}
      />
    </>
  )
}
