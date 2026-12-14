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

import type { Control } from "react-hook-form"

/** Props accepted by `TriggerTimeField`. */
export interface ITriggerTimeFieldProps {
  control: Control<WeeklyScheduleSettingsFormValues>
}

/** Time selection fields for exact automated schedule generation hour and minute. */
export function TriggerTimeField({ control }: ITriggerTimeFieldProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <FormLabel className="block text-sm font-medium text-foreground">
          Thời gian chính xác
        </FormLabel>
        <FormDescription className="max-w-sm text-xs leading-relaxed">
          Nên chọn thời điểm ngoài giờ hành chính (ví dụ 07:00 sáng Thứ Hai) để sinh lịch trước ca
          làm việc.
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
                    <SelectValue placeholder="Giờ" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent position="popper" className="max-h-64 rounded-xl">
                  {Array.from({ length: 24 }).map((_, i) => (
                    <SelectItem key={i} value={i.toString()} className="rounded-lg">
                      {i.toString().padStart(2, "0")} Giờ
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
                    <SelectValue placeholder="Phút" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent position="popper" className="max-h-64 rounded-xl">
                  {Array.from({ length: 60 }).map((_, i) => (
                    <SelectItem key={i} value={i.toString()} className="rounded-lg">
                      {i.toString().padStart(2, "0")} Phút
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
