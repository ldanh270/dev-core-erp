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
import type { SettingsFormValues } from "@/hooks/payroll/use-payroll-cycle-form"
import { useLocale } from "@/hooks/use-locale"

import type { ReactNode } from "react"

import type { Control } from "react-hook-form"

const DAYS_OF_MONTH = Array.from({ length: 28 }, (_, i) => i + 1)
const HOURS_OF_DAY = Array.from({ length: 24 }, (_, i) => i)
const MINUTES_INTERVAL = [0, 15, 30, 45]

/** Props contract for `CycleScheduleCard`. */
export interface ICycleScheduleCardProps {
  control: Control<SettingsFormValues>
  icon: ReactNode
  iconContainerClassName: string
  title: string
  subtitle: string
  dayFieldName: "triggerDay" | "approvalDay"
  hourFieldName: "triggerHour" | "approvalHour"
  minuteFieldName: "triggerMinute" | "approvalMinute"
  dayLabel: string
  dayDescription?: string
  timeLabel: string
}

/**
 * Renders a reusable schedule configuration card containing monthly day-of-month
 * and hour/minute selectors for either auto-generation or auto-approval.
 *
 * @param props - Form control, field bindings, icon slot, and localized labels (`ICycleScheduleCardProps`).
 */
export function CycleScheduleCard({
  control,
  icon,
  iconContainerClassName,
  title,
  subtitle,
  dayFieldName,
  hourFieldName,
  minuteFieldName,
  dayLabel,
  dayDescription,
  timeLabel,
}: ICycleScheduleCardProps) {
  const { t } = useLocale()

  return (
    <div className="rounded-xl border border-border bg-card/40 p-6 flex flex-col justify-between space-y-6">
      <div className="flex items-center gap-3 pb-3 border-b border-border/50">
        <div
          className={`size-9 rounded-lg border flex items-center justify-center shrink-0 ${iconContainerClassName}`}
        >
          {icon}
        </div>
        <div>
          <h4 className="font-semibold text-sm text-foreground">{title}</h4>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>

      <div className="space-y-6">
        <FormField
          control={control}
          name={dayFieldName}
          render={({ field }) => (
            <FormItem className="space-y-2">
              <FormLabel className="text-sm font-medium">{dayLabel}</FormLabel>
              {dayDescription && (
                <FormDescription className="text-xs/relaxed text-muted-foreground">
                  {dayDescription}
                </FormDescription>
              )}
              <Select
                value={field.value !== undefined ? String(field.value) : ""}
                onValueChange={(val) => field.onChange(Number(val))}
              >
                <FormControl>
                  <SelectTrigger className="w-full h-10 rounded-lg">
                    <SelectValue
                      placeholder={t(
                        "payroll:managementPayslips.cycle.fields.selectDayPlaceholder",
                      )}
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="max-h-56">
                  {DAYS_OF_MONTH.map((day) => (
                    <SelectItem key={day} value={String(day)}>
                      {t("payroll:managementPayslips.cycle.fields.dayOfMonthOption", { day })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-2">
          <FormLabel className="text-sm font-medium">{timeLabel}</FormLabel>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              control={control}
              name={hourFieldName}
              render={({ field }) => (
                <FormItem>
                  <Select
                    value={field.value !== undefined ? String(field.value) : ""}
                    onValueChange={(val) => field.onChange(Number(val))}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full h-10 rounded-lg">
                        <SelectValue
                          placeholder={t("payroll:managementPayslips.cycle.fields.hourPlaceholder")}
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-56">
                      {HOURS_OF_DAY.map((hour) => (
                        <SelectItem key={hour} value={String(hour)}>
                          {String(hour).padStart(2, "0")}:00
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={control}
              name={minuteFieldName}
              render={({ field }) => (
                <FormItem>
                  <Select
                    value={field.value !== undefined ? String(field.value) : ""}
                    onValueChange={(val) => field.onChange(Number(val))}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full h-10 rounded-lg">
                        <SelectValue
                          placeholder={t(
                            "payroll:managementPayslips.cycle.fields.minutePlaceholder",
                          )}
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {MINUTES_INTERVAL.map((minute) => (
                        <SelectItem key={minute} value={String(minute)}>
                          {t("payroll:managementPayslips.cycle.fields.minuteOption", {
                            minute: String(minute).padStart(2, "0"),
                          })}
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
      </div>
    </div>
  )
}
