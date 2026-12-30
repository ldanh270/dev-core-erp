import { TimePicker } from "@/components/common"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form-ui"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { WORKING_SHIFT_FORM_RULES } from "@/config/rules/attendance.config"
import { useLocale } from "@/hooks/use-locale"
import type { ShiftFormValues } from "@/schemas/attendance.schema"

import { Clock, Info } from "lucide-react"
import type { UseFormReturn } from "react-hook-form"

const { MAX_WORK_DAY_VALUE, MIN_WORK_DAY_VALUE, WORK_DAY_VALUE_STEP } = WORKING_SHIFT_FORM_RULES

/** Props contract for `ShiftBasicInfoSection`. */
export interface IShiftBasicInfoSectionProps {
  form: UseFormReturn<ShiftFormValues>
}

/**
 * Form section capturing shift name, start/end times, optional break window,
 * work-day weight, and active toggle inside `ShiftDialog`.
 */
export function ShiftBasicInfoSection({ form }: IShiftBasicInfoSectionProps) {
  const { t } = useLocale()

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-primary font-semibold text-sm uppercase tracking-wider">
        <Info size={16} />
        <span>{t("attendance:holidaysShifts.shifts.dialog.basicInfoTitle")}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="breakStartTime"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("attendance:holidaysShifts.shifts.dialog.breakStartLabel")}</FormLabel>
              <FormControl>
                <TimePicker
                  value={field.value}
                  onChange={field.onChange}
                  className="h-11"
                  placeholder="--:--"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="breakEndTime"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("attendance:holidaysShifts.shifts.dialog.breakEndLabel")}</FormLabel>
              <FormControl>
                <TimePicker
                  value={field.value}
                  onChange={field.onChange}
                  className="h-11"
                  placeholder="--:--"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              {t("attendance:holidaysShifts.shifts.dialog.nameLabel")}{" "}
              <span className="text-destructive">*</span>
            </FormLabel>
            <FormControl>
              <Input
                placeholder={t("attendance:holidaysShifts.shifts.dialog.namePlaceholder")}
                className="h-11 rounded-full"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField
          control={form.control}
          name="startTime"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2">
                <Clock size={14} className="text-muted-foreground" />
                {t("attendance:holidaysShifts.shifts.dialog.startTimeLabel")}{" "}
                <span className="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <TimePicker
                  value={field.value}
                  onChange={field.onChange}
                  className="h-11"
                  placeholder="--:--"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="endTime"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2">
                <Clock size={14} className="text-muted-foreground" />
                {t("attendance:holidaysShifts.shifts.dialog.endTimeLabel")}{" "}
                <span className="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <TimePicker
                  value={field.value}
                  onChange={field.onChange}
                  className="h-11"
                  placeholder="--:--"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="workDayValue"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("leave:shiftWorkDayValue.label")}</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step={WORK_DAY_VALUE_STEP}
                  min={MIN_WORK_DAY_VALUE}
                  max={MAX_WORK_DAY_VALUE}
                  className="h-11 rounded-full"
                  placeholder="1.0"
                  {...field}
                />
              </FormControl>
              <p className="text-xs text-muted-foreground">{t("leave:shiftWorkDayValue.hint")}</p>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex items-center gap-3 bg-muted/30 p-3 rounded-2xl border border-border/50 h-11 sm:mt-6">
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
              <FormLabel className="mt-0! cursor-pointer">
                {t("attendance:holidaysShifts.shifts.dialog.activateLabel")}
              </FormLabel>
            </FormItem>
          )}
        />
      </div>
    </div>
  )
}
