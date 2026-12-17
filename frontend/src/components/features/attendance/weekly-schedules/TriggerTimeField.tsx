import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form-ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { WeeklyScheduleSettingsFormValues } from "@/hooks/attendance/use-weekly-schedule-config-form"
import { useLocale } from "@/hooks/use-locale"

import type { Control } from "react-hook-form"

/** Props accepted by `TriggerTimeField`. */
export interface ITriggerTimeFieldProps {
  control: Control<WeeklyScheduleSettingsFormValues>
}

/** Time selection fields for exact automated schedule generation hour and minute. */
export function TriggerTimeField({ control }: ITriggerTimeFieldProps) {
  const { t } = useLocale()

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <FormLabel className="block text-sm font-medium text-foreground">
          {t("attendance:holidaysShifts.weeklySchedules.config.triggerTime.label")}
        </FormLabel>
        <FormDescription className="max-w-sm text-xs leading-relaxed">
          {t("attendance:holidaysShifts.weeklySchedules.config.triggerTime.description")}
        </FormDescription>
      </div>

      <div className="flex items-center gap-3 pt-1">
        <FormField
          control={control}
          name="triggerHour"
          render={({ field }) => (
            <FormItem>
              <Select
                onValueChange={(val) => {
                  field.onChange(Number(val))
                }}
                value={field.value?.toString()}
              >
                <FormControl>
                  <SelectTrigger className="h-10 w-28 rounded-full border-border shadow-xs">
                    <SelectValue placeholder={t("timePicker.hour")} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent position="popper" className="max-h-64 rounded-xl">
                  {Array.from({ length: 24 }).map((_, i) => (
                    <SelectItem key={i} value={i.toString()} className="rounded-lg">
                      {t(
                        "attendance:holidaysShifts.weeklySchedules.config.triggerTime.hourOption",
                        {
                          hour: i.toString().padStart(2, "0"),
                        },
                      )}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <span className="pb-2 font-medium text-muted-foreground">:</span>
        <FormField
          control={control}
          name="triggerMinute"
          render={({ field }) => (
            <FormItem>
              <Select
                onValueChange={(val) => {
                  field.onChange(Number(val))
                }}
                value={field.value?.toString()}
              >
                <FormControl>
                  <SelectTrigger className="h-10 w-28 rounded-full border-border shadow-xs">
                    <SelectValue placeholder={t("timePicker.minute")} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent position="popper" className="max-h-64 rounded-xl">
                  {Array.from({ length: 60 }).map((_, i) => (
                    <SelectItem key={i} value={i.toString()} className="rounded-lg">
                      {t(
                        "attendance:holidaysShifts.weeklySchedules.config.triggerTime.minuteOption",
                        {
                          minute: i.toString().padStart(2, "0"),
                        },
                      )}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  )
}
