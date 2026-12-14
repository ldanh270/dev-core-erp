import { DatePicker } from "@/components/common"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import type { IApplicationFormState } from "@/hooks/application/use-create-application-form"
import { minutesToTime } from "@/lib/utils"
import type { IEmployeeShiftSummary } from "@/types/attendance.types"
import type { IEmployee } from "@/types/employee.types"

const EMPTY_SHIFT_VALUE = "__empty_shift__"
const EMPTY_EMPLOYEE_VALUE = "__empty_employee__"

/** Props accepted by `ShiftSwapApplicationFields`. */
export interface IShiftSwapApplicationFieldsProps {
  type: string
  form: IApplicationFormState
  set: <K extends keyof IApplicationFormState>(k: K, v: IApplicationFormState[K]) => void
  partnerShifts: IEmployeeShiftSummary[]
  employees: IEmployee[]
}

/** Partner date, partner shift, and colleague selectors for shift-swap applications. */
export function ShiftSwapApplicationFields({
  type,
  form,
  set,
  partnerShifts,
  employees,
}: IShiftSwapApplicationFieldsProps) {
  if (type !== APPLICATION_TYPES.SHIFT_SWAP.LABEL) return null

  return (
    <>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">Ngày ca của đồng nghiệp</label>
        <DatePicker
          value={form.swapWithDate || null}
          onChange={(val) => {
            set("swapWithDate", val || "")
          }}
          placeholder="Chọn ngày ca đổi..."
          size="sm"
        />
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">Ca của đồng nghiệp</label>
        <Select
          value={form.swapWithShiftId || EMPTY_SHIFT_VALUE}
          onValueChange={(value) => {
            set("swapWithShiftId", value === EMPTY_SHIFT_VALUE ? "" : value)
          }}
        >
          <SelectTrigger className="h-9 rounded-full bg-background px-3">
            <SelectValue placeholder="Chọn ca làm việc" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={EMPTY_SHIFT_VALUE}>Chọn ca làm việc</SelectItem>
            {partnerShifts.length > 0 ? (
              partnerShifts.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.shift?.name ?? s.name} ({minutesToTime(s.shift?.startTime ?? s.startTime ?? 0)}{" "}
                  - {minutesToTime(s.shift?.endTime ?? s.endTime ?? 0)})
                </SelectItem>
              ))
            ) : form.swapWithDate && form.swapWithEmployeeId ? (
              <SelectItem disabled value="no_partner_shift">
                Không có ca trong ngày này
              </SelectItem>
            ) : (
              <SelectItem disabled value="partner_shift_requires_context">
                Chọn ngày và nhân sự trước
              </SelectItem>
            )}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">Nhân sự đổi ca</label>
        <Select
          value={form.swapWithEmployeeId || EMPTY_EMPLOYEE_VALUE}
          onValueChange={(value) => {
            set("swapWithEmployeeId", value === EMPTY_EMPLOYEE_VALUE ? "" : value)
          }}
        >
          <SelectTrigger className="h-9 rounded-full bg-background px-3">
            <SelectValue placeholder="Chọn nhân sự" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={EMPTY_EMPLOYEE_VALUE}>Chọn nhân sự</SelectItem>
            {employees.map((emp) => (
              <SelectItem key={emp.id} value={emp.id}>
                {emp.fullName} ({emp.username})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  )
}
