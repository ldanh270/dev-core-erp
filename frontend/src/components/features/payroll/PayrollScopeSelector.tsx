import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  PAYROLL_SCOPE_OPTIONS,
  PAYROLL_SCOPE_TYPE,
  type PayrollScopeType,
} from "@/config/entities/payroll.config"
import {
  PAYROLL_SCOPE_EMPLOYEE_TYPE_OPTIONS,
  PAYROLL_SCOPE_WORK_SCHEDULE_OPTIONS,
  usePayrollScopeSelector,
} from "@/hooks/payroll/use-payroll-scope-selector"
import type { IPayrollScopeTargets } from "@/types/payroll.types"

/** Props contract for `PayrollScopeSelector`. */
export interface IPayrollScopeSelectorProps {
  scopeType: PayrollScopeType
  targets: IPayrollScopeTargets
  onScopeTypeChange: (next: PayrollScopeType) => void
  onTargetsChange: (next: IPayrollScopeTargets) => void
  /** Optional map of employeeId -> existing payroll name to hide in EMPLOYEES mode. */
  excludedEmployeeReasons?: ReadonlyMap<string, string>
  disabled?: boolean
}

/**
 * Reusable scope selector shared by GeneratePayrollModal, PayrollAdjustments, and SalaryAdvanceBatches.
 * UI only; reference data fetching and target mutation helpers live in `usePayrollScopeSelector`.
 *
 * @param props - Current scope selection and change handlers (`IPayrollScopeSelectorProps`).
 */
export function PayrollScopeSelector({
  scopeType,
  targets,
  onScopeTypeChange,
  onTargetsChange,
  excludedEmployeeReasons,
  disabled = false,
}: IPayrollScopeSelectorProps) {
  const {
    positions,
    employees,
    togglePositionId,
    toggleEmployeeType,
    toggleWorkScheduleType,
    toggleEmployeeId,
  } = usePayrollScopeSelector({ scopeType, targets, onTargetsChange })

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-foreground">Phạm vi áp dụng</Label>
        <Select
          value={scopeType}
          disabled={disabled}
          onValueChange={(val) => {
            onScopeTypeChange(val as PayrollScopeType)
            onTargetsChange({})
          }}
        >
          <SelectTrigger className="rounded-xl border-border h-10 bg-card shadow-none">
            <SelectValue placeholder="Chọn phạm vi áp dụng" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {PAYROLL_SCOPE_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {scopeType === PAYROLL_SCOPE_TYPE.POSITION && (
        <div className="rounded-xl border border-border p-3 max-h-44 overflow-y-auto space-y-2 bg-muted/20">
          {positions?.map((pos) => (
            <label
              key={pos.id}
              className="flex items-center gap-2.5 text-sm cursor-pointer select-none"
            >
              <input
                type="checkbox"
                className="size-4 accent-primary rounded border-border cursor-pointer"
                checked={(targets.positionIds ?? []).includes(pos.id)}
                disabled={disabled}
                onChange={() => togglePositionId(pos.id)}
              />
              <span>{pos.name}</span>
            </label>
          ))}
        </div>
      )}

      {scopeType === PAYROLL_SCOPE_TYPE.EMPLOYEE_TYPE && (
        <div className="rounded-xl border border-border p-3 space-y-2 bg-muted/20">
          {PAYROLL_SCOPE_EMPLOYEE_TYPE_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2.5 text-sm cursor-pointer select-none"
            >
              <input
                type="checkbox"
                className="size-4 accent-primary rounded border-border cursor-pointer"
                checked={(targets.employeeTypes ?? []).includes(opt.value)}
                disabled={disabled}
                onChange={() => toggleEmployeeType(opt.value)}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      )}

      {scopeType === PAYROLL_SCOPE_TYPE.WORK_SCHEDULE_TYPE && (
        <div className="rounded-xl border border-border p-3 space-y-2 bg-muted/20">
          {PAYROLL_SCOPE_WORK_SCHEDULE_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2.5 text-sm cursor-pointer select-none"
            >
              <input
                type="checkbox"
                className="size-4 accent-primary rounded border-border cursor-pointer"
                checked={(targets.workScheduleTypes ?? []).includes(opt.value)}
                disabled={disabled}
                onChange={() => toggleWorkScheduleType(opt.value)}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      )}

      {scopeType === PAYROLL_SCOPE_TYPE.EMPLOYEES && (
        <div className="rounded-xl border border-border p-3 max-h-52 overflow-y-auto space-y-2 bg-muted/20">
          {employees
            ?.filter((emp) => !excludedEmployeeReasons?.has(emp.id))
            .map((emp) => (
              <label
                key={emp.id}
                className="flex items-center justify-between gap-2 text-sm cursor-pointer select-none"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    className="size-4 accent-primary rounded border-border cursor-pointer"
                    checked={(targets.employeeIds ?? []).includes(emp.id)}
                    disabled={disabled}
                    onChange={() => toggleEmployeeId(emp.id)}
                  />
                  <span className="font-medium">{emp.fullName}</span>
                  {emp.employeeCode && (
                    <span className="text-xs font-mono text-muted-foreground">
                      ({emp.employeeCode})
                    </span>
                  )}
                </span>
                {emp.position && (
                  <Badge variant="outline" className="text-[10px]">
                    {emp.position}
                  </Badge>
                )}
              </label>
            ))}
          {excludedEmployeeReasons && excludedEmployeeReasons.size > 0 && (
            <p className="text-[11px] text-muted-foreground pt-1 border-t border-border">
              Đã tự động ẩn {excludedEmployeeReasons.size} nhân viên đã thuộc bảng lương khác trong
              cùng kỳ.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
