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

const EMPTY_SHIFT_VALUE = "__empty_shift__"

const SHIFT_APPLICABLE_TYPES: readonly string[] = [
  APPLICATION_TYPES.OVERTIME.LABEL,
  APPLICATION_TYPES.LATE_EARLY.LABEL,
  APPLICATION_TYPES.SHIFT_SWAP.LABEL,
  APPLICATION_TYPES.WORK_FROM_HOME.LABEL,
  APPLICATION_TYPES.FORGOT_CARD.LABEL,
]

/** Props accepted by `ShiftSelectionField`. */
export interface IShiftSelectionFieldProps {
  type: string
  form: IApplicationFormState
  set: <K extends keyof IApplicationFormState>(k: K, v: IApplicationFormState[K]) => void
  shifts: IEmployeeShiftSummary[]
}

/** Employee shift selector displayed for shift-bound application types. */
export function ShiftSelectionField({ type, form, set, shifts }: IShiftSelectionFieldProps) {
  if (!SHIFT_APPLICABLE_TYPES.includes(type)) return null

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-foreground">
        {type === APPLICATION_TYPES.SHIFT_SWAP.LABEL ? "Ca của bạn" : "Ca làm việc"}
      </label>
      <Select
        value={form.employeeShiftId || EMPTY_SHIFT_VALUE}
        onValueChange={(value) => {
          set("employeeShiftId", value === EMPTY_SHIFT_VALUE ? "" : value)
        }}
      >
        <SelectTrigger className="h-9 rounded-full bg-background px-3">
          <SelectValue placeholder="Chọn ca làm việc" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={EMPTY_SHIFT_VALUE}>Chọn ca làm việc</SelectItem>
          {shifts.map((s) => (
            <SelectItem key={s.id} value={s.id}>
              {s.shift
                ? `${s.shift.name} (${minutesToTime(s.shift.startTime)} - ${minutesToTime(s.shift.endTime)})`
                : "Không xác định"}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
