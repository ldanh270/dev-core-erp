import { SettingsPageLayout } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Form,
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
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ROUTES } from "@/config/routes.config"
import {
  type SettingsFormValues,
  usePayrollCycleForm,
} from "@/hooks/payroll/use-payroll-cycle-form"
import { useLocale } from "@/hooks/use-locale"
import { routerNavigate } from "@/lib/router-navigator"
import type { IPayrollSettings } from "@/types/payroll.types"

import { CalendarCheck, CalendarClock, Info, Settings2 } from "lucide-react"
import { type Control, useWatch } from "react-hook-form"

const DAYS_OF_MONTH = Array.from({ length: 28 }, (_, i) => i + 1)
const HOURS_OF_DAY = Array.from({ length: 24 }, (_, i) => i)
const MINUTES_INTERVAL = [0, 15, 30, 45]

/** Presenter sidebar providing contextual explanation of payroll period boundaries. */
function CycleContextPanel() {
  const { t } = useLocale()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="size-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Settings2 className="size-4 text-primary" strokeWidth={2} />
          </div>
          <h3 className="text-lg font-medium tracking-tight">
            {t("payroll:managementPayslips.cycle.context.title")}
          </h3>
        </div>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {t("payroll:managementPayslips.cycle.context.description")}
        </p>
      </div>

      <Separator className="bg-border/50" />

      <div className="flex items-start gap-3">
        <CalendarClock className="size-4 text-muted-foreground mt-0.5" strokeWidth={2} />
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <h4 className="text-sm font-medium text-foreground">
              {t("payroll:managementPayslips.cycle.context.automationTitle")}
            </h4>
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="size-3.5 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs text-xs">
                  {t("payroll:managementPayslips.cycle.context.automationTooltip")}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {t("payroll:managementPayslips.cycle.context.automationDescription")}
          </p>
        </div>
      </div>
    </div>
  )
}

/** Presenter input control for choosing monthly cutoff and payment days. */
function ScheduleDayField({
  control,
  name,
  label,
  description,
}: {
  control: Control<SettingsFormValues>
  name: "triggerDay" | "approvalDay"
  label: string
  description?: string
}) {
  const { t } = useLocale()

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="space-y-2">
          <FormLabel className="text-sm font-medium">{label}</FormLabel>
          {description && (
            <FormDescription className="text-xs text-muted-foreground leading-relaxed">
              {description}
            </FormDescription>
          )}
          <Select
            value={field.value !== undefined ? String(field.value) : ""}
            onValueChange={(val) => {
              field.onChange(Number(val))
            }}
          >
            <FormControl>
              <SelectTrigger className="w-full h-10 rounded-lg">
                <SelectValue
                  placeholder={t("payroll:managementPayslips.cycle.fields.selectDayPlaceholder")}
                />
              </SelectTrigger>
            </FormControl>
            <SelectContent className="max-h-56">
              {DAYS_OF_MONTH.map((d) => (
                <SelectItem key={d} value={String(d)}>
                  {t("payroll:managementPayslips.cycle.fields.dayOfMonthOption", { day: d })}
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

/** Presenter input control for configuring cutoff and processing times. */
function ScheduleTimeField({
  control,
  hourName,
  minuteName,
  label,
}: {
  control: Control<SettingsFormValues>
  hourName: "triggerHour" | "approvalHour"
  minuteName: "triggerMinute" | "approvalMinute"
  label: string
}) {
  const { t } = useLocale()

  return (
    <div className="space-y-2">
      <FormLabel className="text-sm font-medium">{label}</FormLabel>
      <div className="grid grid-cols-2 gap-3">
        <FormField
          control={control}
          name={hourName}
          render={({ field }) => (
            <FormItem>
              <Select
                value={field.value !== undefined ? String(field.value) : ""}
                onValueChange={(val) => {
                  field.onChange(Number(val))
                }}
              >
                <FormControl>
                  <SelectTrigger className="w-full h-10 rounded-lg">
                    <SelectValue
                      placeholder={t("payroll:managementPayslips.cycle.fields.hourPlaceholder")}
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="max-h-56">
                  {HOURS_OF_DAY.map((h) => (
                    <SelectItem key={h} value={String(h)}>
                      {String(h).padStart(2, "0")}:00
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
          name={minuteName}
          render={({ field }) => (
            <FormItem>
              <Select
                value={field.value !== undefined ? String(field.value) : ""}
                onValueChange={(val) => {
                  field.onChange(Number(val))
                }}
              >
                <FormControl>
                  <SelectTrigger className="w-full h-10 rounded-lg">
                    <SelectValue
                      placeholder={t("payroll:managementPayslips.cycle.fields.minutePlaceholder")}
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {MINUTES_INTERVAL.map((m) => (
                    <SelectItem key={m} value={String(m)}>
                      {t("payroll:managementPayslips.cycle.fields.minuteOption", {
                        minute: String(m).padStart(2, "0"),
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
  )
}

/** Visual timeline step diagram depicting monthly cycle calculation sequence. */
function CycleTimelineIndicator({ control }: { control: Control<SettingsFormValues> }) {
  const { t } = useLocale()
  const triggerDay = useWatch({ control, name: "triggerDay" })
  const approvalDay = useWatch({ control, name: "approvalDay" })

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs">
      <div className="flex items-center gap-2 font-medium text-primary">
        <span className="size-2 rounded-full bg-primary animate-pulse" />
        {t("payroll:managementPayslips.cycle.timeline.title")}
      </div>
      <p className="text-muted-foreground leading-relaxed">
        {t("payroll:managementPayslips.cycle.timeline.prefix")}
        <strong className="text-foreground">{triggerDay}</strong>
        {t("payroll:managementPayslips.cycle.timeline.middle")}
        <strong className="text-foreground">{approvalDay}</strong>
        {t("payroll:managementPayslips.cycle.timeline.suffix")}
      </p>
    </div>
  )
}

/**
 * Form presenter configuring recurring monthly payroll schedule, cutoff dates, and payday.
 */
export function PayrollCycleForm({ settings }: { settings: IPayrollSettings }) {
  const { t } = useLocale()
  const { form, isPending, onSubmit } = usePayrollCycleForm({
    initialData: settings,
  })

  const isDirty = form.formState.isDirty

  const handleCancel = () => {
    form.reset({
      triggerDay: settings.triggerDay,
      triggerHour: settings.triggerHour,
      triggerMinute: settings.triggerMinute,
      approvalDay: settings.approvalDay,
      approvalHour: settings.approvalHour,
      approvalMinute: settings.approvalMinute,
    })
    routerNavigate(ROUTES.PAYROLL.LIST)
  }

  return (
    <SettingsPageLayout
      title={t("payroll:managementPayslips.cycle.title")}
      description={t("payroll:managementPayslips.cycle.description")}
      backHref={ROUTES.PAYROLL.LIST}
      contextPanel={<CycleContextPanel />}
    >
      <Form {...form}>
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-border/60">
            <div>
              <h3 className="text-base font-semibold text-foreground">
                {t("payroll:managementPayslips.cycle.scheduleHeader.title")}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t("payroll:managementPayslips.cycle.scheduleHeader.description")}
              </p>
            </div>
            <Badge variant="outline" className="rounded-full text-xs font-normal">
              {t("payroll:managementPayslips.cycle.scheduleHeader.badge")}
            </Badge>
          </div>

          <CycleTimelineIndicator control={form.control} />

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="rounded-xl border border-border bg-card/40 p-6 flex flex-col justify-between space-y-6">
              <div className="flex items-center gap-3 pb-3 border-b border-border/50">
                <div className="size-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <CalendarClock className="size-4 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-foreground">
                    {t("payroll:managementPayslips.cycle.autoGenerate.title")}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    {t("payroll:managementPayslips.cycle.autoGenerate.subtitle")}
                  </p>
                </div>
              </div>
              <div className="space-y-6">
                <ScheduleDayField
                  control={form.control}
                  name="triggerDay"
                  label={t("payroll:managementPayslips.cycle.autoGenerate.dayLabel")}
                  description={t("payroll:managementPayslips.cycle.autoGenerate.dayDescription")}
                />
                <ScheduleTimeField
                  control={form.control}
                  hourName="triggerHour"
                  minuteName="triggerMinute"
                  label={t("payroll:managementPayslips.cycle.autoGenerate.timeLabel")}
                />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card/40 p-6 flex flex-col justify-between space-y-6">
              <div className="flex items-center gap-3 pb-3 border-b border-border/50">
                <div className="size-9 rounded-lg bg-success/10 border border-success/20 flex items-center justify-center shrink-0">
                  <CalendarCheck className="size-4 text-success" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-foreground">
                    {t("payroll:managementPayslips.cycle.autoApprove.title")}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    {t("payroll:managementPayslips.cycle.autoApprove.subtitle")}
                  </p>
                </div>
              </div>
              <div className="space-y-6">
                <ScheduleDayField
                  control={form.control}
                  name="approvalDay"
                  label={t("payroll:managementPayslips.cycle.autoApprove.dayLabel")}
                  description={t("payroll:managementPayslips.cycle.autoApprove.dayDescription")}
                />
                <ScheduleTimeField
                  control={form.control}
                  hourName="approvalHour"
                  minuteName="approvalMinute"
                  label={t("payroll:managementPayslips.cycle.autoApprove.timeLabel")}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-6 border-t border-border">
            <Button
              type="button"
              variant="outline"
              className="rounded-full px-6 font-semibold shadow-xs cursor-pointer"
              onClick={handleCancel}
            >
              {t("common:actions.cancel")}
            </Button>
            <Button
              type="submit"
              className="rounded-full px-8 font-semibold shadow-xs cursor-pointer"
              disabled={isPending || !isDirty}
            >
              {isPending
                ? t("common:actions.processing")
                : t("payroll:managementPayslips.cycle.saveChanges")}
            </Button>
          </div>
        </form>
      </Form>
    </SettingsPageLayout>
  )
}
