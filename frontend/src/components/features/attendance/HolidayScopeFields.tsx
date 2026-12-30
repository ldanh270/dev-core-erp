import { HolidayEmployeePicker } from "@/components/features/attendance/HolidayEmployeePicker"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  HOLIDAY_SCOPE,
  HOLIDAY_SCOPE_VALUES,
  type IHolidayScope,
} from "@/config/entities/attendance.config"
import {
  type IHolidayFormState,
  getHolidayScopeLabel,
} from "@/hooks/attendance/use-holiday-form-dialog"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployee } from "@/types/employee.types"

/** Props for the holiday target scope selector (company-wide, position, or employees). */
export interface IHolidayScopeFieldsProps {
  form: IHolidayFormState
  positions: Array<{ id: string; name: string }>
  employees: IEmployee[]
  employeeSearch: string
  onScopeChange: (scope: IHolidayScope) => void
  onPositionChange: (positionId: string) => void
  onEmployeeSearchChange: (value: string) => void
  onToggleEmployee: (id: string) => void
}

/**
 * Renders the holiday applicability scope dropdown and conditional position or
 * employee picker fields inside `HolidayFormDialog`.
 *
 * @param props - Current holiday scope values, option lists, and field callbacks (`IHolidayScopeFieldsProps`).
 */
export function HolidayScopeFields({
  form,
  positions,
  employees,
  employeeSearch,
  onScopeChange,
  onPositionChange,
  onEmployeeSearchChange,
  onToggleEmployee,
}: IHolidayScopeFieldsProps) {
  const { t } = useLocale()

  return (
    <>
      <div className="space-y-2">
        <Label>{t("attendance:holidaysShifts.holidays.formDialog.scopeLabel")}</Label>
        <Select
          value={form.scope}
          onValueChange={(value) => {
            onScopeChange(value as IHolidayScope)
          }}
        >
          <SelectTrigger className="h-12 w-full rounded-full bg-transparent px-6">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {HOLIDAY_SCOPE_VALUES.map((scope) => (
              <SelectItem key={scope} value={scope}>
                {getHolidayScopeLabel(scope, t)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {form.scope === HOLIDAY_SCOPE.POSITION && (
        <div className="space-y-2">
          <Label>{t("attendance:holidaysShifts.holidays.formDialog.positionLabel")}</Label>
          <Select value={form.positionId || undefined} onValueChange={onPositionChange}>
            <SelectTrigger className="h-12 w-full rounded-full bg-transparent px-6">
              <SelectValue
                placeholder={t("attendance:holidaysShifts.holidays.formDialog.positionPlaceholder")}
              />
            </SelectTrigger>
            <SelectContent>
              {positions.map((pos) => (
                <SelectItem key={pos.id} value={pos.id}>
                  {pos.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {form.scope === HOLIDAY_SCOPE.EMPLOYEES && (
        <HolidayEmployeePicker
          employees={employees}
          selectedIds={form.employeeIds}
          search={employeeSearch}
          onSearchChange={onEmployeeSearchChange}
          onToggle={onToggleEmployee}
        />
      )}
    </>
  )
}
