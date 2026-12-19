import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import type { IApplicationFormState } from "@/hooks/application/use-create-application-form"
import { useLocale } from "@/hooks/use-locale"

/** Props accepted by `OvertimeAndLateEarlyFields`. */
export interface IOvertimeAndLateEarlyFieldsProps {
  type: string
  form: IApplicationFormState
  set: <K extends keyof IApplicationFormState>(k: K, v: IApplicationFormState[K]) => void
}

/** Overtime hours and late-arrival/early-departure duration fields. */
export function OvertimeAndLateEarlyFields({ type, form, set }: IOvertimeAndLateEarlyFieldsProps) {
  const { t } = useLocale()

  return type === APPLICATION_TYPES.OVERTIME.LABEL ? (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-foreground">
        {t("application:createPage.timeSection.overtimeAndLateEarly.overtimeHoursLabel")}
      </label>
      <input
        type="number"
        min="0.5"
        step="0.5"
        value={form.overtimeHours || ""}
        onChange={(e) => {
          set("overtimeHours", parseFloat(e.target.value))
        }}
        placeholder={t(
          "application:createPage.timeSection.overtimeAndLateEarly.overtimeHoursPlaceholder",
        )}
        className="h-9 w-full rounded-full border border-input bg-background px-4 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
      />
    </div>
  ) : type === APPLICATION_TYPES.LATE_EARLY.LABEL ? (
    <>
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          {t("application:createPage.timeSection.overtimeAndLateEarly.minutesLabel")}
        </label>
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
        <label className="text-xs font-medium text-foreground">
          {t("application:createPage.timeSection.overtimeAndLateEarly.typeLabel")}
        </label>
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
            <SelectItem value="true">
              {t("application:createPage.timeSection.overtimeAndLateEarly.lateArrival")}
            </SelectItem>
            <SelectItem value="false">
              {t("application:createPage.timeSection.overtimeAndLateEarly.earlyLeave")}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  ) : null
}
