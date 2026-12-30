import { Input } from "@/components/ui/input"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"

import { Search } from "lucide-react"

/** Props for the searchable multi-select employee list inside the apply-template dialog. */
export interface IWeeklyScheduleEmployeePickerProps {
  search: string
  onSearchChange: (value: string) => void
  employees: IEmployee[]
  isLoading: boolean
  selectedIds: string[]
  allVisibleSelected: boolean
  onToggleVisible: () => void
  onToggleOne: (id: string) => void
}

/**
 * Renders the searchable full-time employee checklist with select-all/deselect-all
 * controls for assigning a weekly schedule template.
 *
 * @param props - Search text, filtered employee rows, selection state, and toggle callbacks (`IWeeklyScheduleEmployeePickerProps`).
 */
export function WeeklyScheduleEmployeePicker({
  search,
  onSearchChange,
  employees,
  isLoading,
  selectedIds,
  allVisibleSelected,
  onToggleVisible,
  onToggleOne,
}: IWeeklyScheduleEmployeePickerProps) {
  const { t } = useLocale()

  return (
    <div className="grid gap-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => {
            onSearchChange(event.target.value)
          }}
          placeholder={t("attendance:holidaysShifts.weeklySchedules.applyDialog.searchPlaceholder")}
          className="rounded-full pl-9"
        />
      </div>

      <div className="flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={onToggleVisible}
          className="rounded-full text-primary hover:underline"
        >
          {allVisibleSelected
            ? t("attendance:holidaysShifts.weeklySchedules.applyDialog.deselectVisible")
            : t("attendance:holidaysShifts.weeklySchedules.applyDialog.selectVisible")}
        </button>
        <span className="text-muted-foreground">
          {t("attendance:holidaysShifts.weeklySchedules.applyDialog.selectedCount", {
            count: selectedIds.length,
          })}
        </span>
      </div>

      <div className="h-64 overflow-auto rounded-xl border border-border">
        <div className="divide-y divide-border">
          {employees.map((employee) => (
            <label
              key={employee.id}
              className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-muted/40"
            >
              <input
                type="checkbox"
                checked={selectedIds.includes(employee.id)}
                onChange={() => {
                  onToggleOne(employee.id)
                }}
                className="size-4 rounded border-border accent-primary"
              />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{employee.fullName}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {employee.position ??
                    t("attendance:holidaysShifts.weeklySchedules.applyDialog.noPosition")}{" "}
                  · {employee.email}
                </span>
              </span>
            </label>
          ))}
          {!isLoading && employees.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-muted-foreground">
              {t("attendance:holidaysShifts.weeklySchedules.applyDialog.emptyEmployees")}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
