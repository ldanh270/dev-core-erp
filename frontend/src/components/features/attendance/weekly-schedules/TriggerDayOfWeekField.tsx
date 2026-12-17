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
import { DAY_OF_WEEK_VALUES } from "@/config/entities/attendance.config"
import type { WeeklyScheduleSettingsFormValues } from "@/hooks/attendance/use-weekly-schedule-config-form"
import { useLocale } from "@/hooks/use-locale"

import type { Control } from "react-hook-form"

/** Props accepted by `TriggerDayOfWeekField`. */
export interface ITriggerDayOfWeekFieldProps {
  control: Control<WeeklyScheduleSettingsFormValues>
}

/** Select field for day-of-week automated generation trigger. */
export function TriggerDayOfWeekField({ control }: ITriggerDayOfWeekFieldProps) {
  const { t } = useLocale()

  const getDayOfWeekFullText = (dayOfWeek: number): string => {
    switch (dayOfWeek) {
      case 0:
        return t("calendar.weekdaysFull.sun")
      case 1:
        return t("calendar.weekdaysFull.mon")
      case 2:
        return t("calendar.weekdaysFull.tue")
      case 3:
        return t("calendar.weekdaysFull.wed")
      case 4:
        return t("calendar.weekdaysFull.thu")
      case 5:
        return t("calendar.weekdaysFull.fri")
      case 6:
        return t("calendar.weekdaysFull.sat")
      default:
        return t("calendar.unknownWeekday")
    }
  }

  return (
    <FormField
      control={control}
      name="triggerDayOfWeek"
      render={({ field }) => (
        <FormItem className="space-y-4">
          <div className="space-y-1">
            <FormLabel className="text-sm font-medium text-foreground">
              {t("attendance:holidaysShifts.weeklySchedules.config.triggerDay.label")}
            </FormLabel>
            <FormDescription className="max-w-md text-xs leading-relaxed">
              {t("attendance:holidaysShifts.weeklySchedules.config.triggerDay.description")}
            </FormDescription>
          </div>
          <Select
            onValueChange={(val) => {
              field.onChange(Number(val))
            }}
            value={field.value?.toString()}
          >
            <FormControl>
              <SelectTrigger className="h-10 w-full max-w-xs rounded-full border-border shadow-xs">
                <SelectValue
                  placeholder={t(
                    "attendance:holidaysShifts.weeklySchedules.config.triggerDay.placeholder",
                  )}
                />
              </SelectTrigger>
            </FormControl>
            <SelectContent position="popper" className="max-h-64 rounded-xl">
              {DAY_OF_WEEK_VALUES.map((day) => (
                <SelectItem key={day} value={day.toString()} className="rounded-lg">
                  {getDayOfWeekFullText(day)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
