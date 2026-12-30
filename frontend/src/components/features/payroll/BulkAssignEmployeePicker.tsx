import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"

import { Loader2, Search } from "lucide-react"

/** Props contract for `BulkAssignEmployeePicker`. */
export interface IBulkAssignEmployeePickerProps {
  search: string
  onSearchChange: (value: string) => void
  employees: IEmployee[]
  isLoading: boolean
  selectedIds: string[]
  allVisibleSelected: boolean
  onToggleVisible: () => void
  onToggleOne: (employeeId: string) => void
}

/**
 * Renders the searchable multi-select employee checklist inside `BulkAssignPayslipTemplateDialog`.
 *
 * @param props - Search text, employee rows, selection state, and toggle callbacks (`IBulkAssignEmployeePickerProps`).
 */
export function BulkAssignEmployeePicker({
  search,
  onSearchChange,
  employees,
  isLoading,
  selectedIds,
  allVisibleSelected,
  onToggleVisible,
  onToggleOne,
}: IBulkAssignEmployeePickerProps) {
  const { t } = useLocale()

  return (
    <div className="grid gap-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={t(
            "payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.searchEmployeePlaceholder",
          )}
          className="rounded-full pl-9"
        />
      </div>

      <div className="flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={onToggleVisible}
          className="rounded-full text-primary hover:underline cursor-pointer"
        >
          {allVisibleSelected
            ? t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.deselectVisible")
            : t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.selectVisible")}
        </button>
        <Badge variant="outline" className="rounded-full shadow-none">
          {t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.selectedCount", {
            count: selectedIds.length,
          })}
        </Badge>
      </div>

      <div className="h-72 overflow-auto rounded-xl border border-border">
        <div className="divide-y divide-border">
          {isLoading ? (
            <div className="flex h-24 items-center justify-center">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : (
            employees.map((employee) => (
              <label
                key={employee.id}
                className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-muted/40"
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(employee.id)}
                  onChange={() => onToggleOne(employee.id)}
                  className="size-4 rounded border-border accent-primary"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{employee.fullName}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {employee.position ||
                      t(
                        "payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.noPosition",
                      )}{" "}
                    · {employee.email}
                  </span>
                </span>
              </label>
            ))
          )}
          {!isLoading && employees.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-muted-foreground">
              {t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.emptyEmployees")}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
