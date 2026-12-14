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
import { DAY_OF_WEEK_FULL_LABELS, DAY_OF_WEEK_VALUES } from "@/config/entities/attendance.config"
import type { WeeklyScheduleSettingsFormValues } from "@/hooks/attendance/use-weekly-schedule-config-form"

import type { Control } from "react-hook-form"

/** Props accepted by `TriggerDayOfWeekField`. */
export interface ITriggerDayOfWeekFieldProps {
  control: Control<WeeklyScheduleSettingsFormValues>
}

/** Select field for day-of-week automated generation trigger. */
export function TriggerDayOfWeekField({ control }: ITriggerDayOfWeekFieldProps) {
  return (
    <FormField
      control={control}
      name="triggerDayOfWeek"
      render={({ field }) => (
        <FormItem className="space-y-4">
          <div className="space-y-1">
            <FormLabel className="text-sm font-medium text-foreground">Ngày kích hoạt</FormLabel>
            <FormDescription className="max-w-md text-xs leading-relaxed">
              Thứ trong tuần hệ thống tự sinh ca. Đúng giờ đã chọn sẽ tự động tạo lịch cả tuần.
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
                <SelectValue placeholder="Chọn thứ trong tuần" />
              </SelectTrigger>
            </FormControl>
            <SelectContent position="popper" className="max-h-64 rounded-xl">
              {DAY_OF_WEEK_VALUES.map((day) => (
                <SelectItem key={day} value={day.toString()} className="rounded-lg">
                  {DAY_OF_WEEK_FULL_LABELS.get(day)}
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
