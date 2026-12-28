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
  PAYROLL_SCOPE_LABELS,
  PAYROLL_SCOPE_TYPE,
  type PayrollScopeType,
} from "@/config/entities/payroll.config"
import { usePositions } from "@/hooks/use-position-query"
import apiClient from "@/lib/api-client"
import type { IPayrollScopeTargets } from "@/types/payroll.types"

import { useQuery } from "@tanstack/react-query"

const EMPLOYEE_TYPE_OPTIONS = [
  { value: "FULL_TIME", label: "Toàn thời gian (Full-time)" },
  { value: "PART_TIME", label: "Bán thời gian (Part-time)" },
  { value: "CONTRACTOR", label: "Cộng tác viên (Contractor)" },
  { value: "INTERN", label: "Thực tập sinh (Intern)" },
] as const

const WORK_SCHEDULE_OPTIONS = [
  { value: "FULL_TIME", label: "Lịch Full-time" },
  { value: "PART_TIME", label: "Lịch Part-time" },
] as const

interface IActiveEmployeeOption {
  id: string
  fullName: string
  employeeCode?: string | null
  position?: string | null
}

export interface IPayrollScopeSelectorProps {
  scopeType: PayrollScopeType
  targets: IPayrollScopeTargets
  onScopeTypeChange: (next: PayrollScopeType) => void
  onTargetsChange: (next: IPayrollScopeTargets) => void
  /** Optional map of employeeId -> existing payroll name to hide/disable in EMPLOYEES mode. */
  excludedEmployeeReasons?: ReadonlyMap<string, string>
  disabled?: boolean
}

/**
 * Reusable scope selector shared by GeneratePayrollModal, PayrollAdjustments, and SalaryAdvanceBatches.
 */
export function PayrollScopeSelector({
  scopeType,
  targets,
  onScopeTypeChange,
  onTargetsChange,
  excludedEmployeeReasons,
  disabled = false,
}: IPayrollScopeSelectorProps) {
  const { data: positions } = usePositions()
  const { data: employees } = useQuery({
    queryKey: ["payroll-scope-active-employees"],
    queryFn: async () => {
      const res = await apiClient.get<{ data: IActiveEmployeeOption[] | { data: IActiveEmployeeOption[] } }>(
        "/employees",
        { params: { status: "ACTIVE", limit: 200 } },
      )
      const payload = res.data.data
      return Array.isArray(payload) ? payload : (payload?.data ?? [])
    },
    enabled: scopeType === PAYROLL_SCOPE_TYPE.EMPLOYEES,
    staleTime: 60_000,
  })

  const toggleArrayValue = (key: keyof IPayrollScopeTargets, value: string) => {
    const current = targets[key] ?? []
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value]
    onTargetsChange({ ...targets, [key]: next })
  }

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
            {(Object.keys(PAYROLL_SCOPE_LABELS) as PayrollScopeType[]).map((key) => (
              <SelectItem key={key} value={key}>
                {PAYROLL_SCOPE_LABELS[key]}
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
                onChange={() => toggleArrayValue("positionIds", pos.id)}
              />
              <span>{pos.name}</span>
            </label>
          ))}
        </div>
      )}

      {scopeType === PAYROLL_SCOPE_TYPE.EMPLOYEE_TYPE && (
        <div className="rounded-xl border border-border p-3 space-y-2 bg-muted/20">
          {EMPLOYEE_TYPE_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2.5 text-sm cursor-pointer select-none"
            >
              <input
                type="checkbox"
                className="size-4 accent-primary rounded border-border cursor-pointer"
                checked={(targets.employeeTypes ?? []).includes(opt.value)}
                disabled={disabled}
                onChange={() => toggleArrayValue("employeeTypes", opt.value)}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      )}

      {scopeType === PAYROLL_SCOPE_TYPE.WORK_SCHEDULE_TYPE && (
        <div className="rounded-xl border border-border p-3 space-y-2 bg-muted/20">
          {WORK_SCHEDULE_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2.5 text-sm cursor-pointer select-none"
            >
              <input
                type="checkbox"
                className="size-4 accent-primary rounded border-border cursor-pointer"
                checked={(targets.workScheduleTypes ?? []).includes(opt.value)}
                disabled={disabled}
                onChange={() => toggleArrayValue("workScheduleTypes", opt.value)}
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
                    onChange={() => toggleArrayValue("employeeIds", emp.id)}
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
