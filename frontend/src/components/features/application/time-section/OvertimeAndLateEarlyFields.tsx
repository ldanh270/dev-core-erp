import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import type { IApplicationFormState } from "@/hooks/application/use-create-application-form"

/** Props accepted by `OvertimeAndLateEarlyFields`. */
export interface IOvertimeAndLateEarlyFieldsProps {
  type: string
  form: IApplicationFormState
  set: <K extends keyof IApplicationFormState>(k: K, v: IApplicationFormState[K]) => void
}

/** Overtime hours and late-arrival/early-departure duration fields. */
export function OvertimeAndLateEarlyFields({ type, form, set }: IOvertimeAndLateEarlyFieldsProps) {
  if (type === APPLICATION_TYPES.OVERTIME.LABEL) {
    return (
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">Số giờ tăng ca</label>
        <input
          type="number"
          min="0.5"
          step="0.5"
          value={form.overtimeHours || ""}
          onChange={(e) => {
            set("overtimeHours", parseFloat(e.target.value))
          }}
          placeholder="Nhập số giờ"
          className="h-9 w-full rounded-full border border-input bg-background px-4 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>
    )
  }

  if (type === APPLICATION_TYPES.LATE_EARLY.LABEL) {
    return (
      <>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">Số phút</label>
          <input
            type="number"
            min="1"
            max="480"
            value={form.durationMinutes}
            onChange={(e) => {
              set("durationMinutes", parseInt(e.target.value, 10))
            }}
            className="h-9 w-full rounded-full border border-input bg-background px-4 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">Loại</label>
          <Select
            value={form.isLate ? "true" : "false"}
            onValueChange={(value) => {
              set("isLate", value === "true")
            }}
          >
            <SelectTrigger className="h-9 rounded-full bg-background px-3">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="true">Đi muộn</SelectItem>
              <SelectItem value="false">Về sớm</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </>
    )
  }

  return null
}
