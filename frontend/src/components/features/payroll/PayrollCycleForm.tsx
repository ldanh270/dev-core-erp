import { SettingsPageLayout } from "@/components/common"
import { CycleContextPanel } from "@/components/features/payroll/payroll-cycle/CycleContextPanel"
import { CycleScheduleCard } from "@/components/features/payroll/payroll-cycle/CycleScheduleCard"
import { CycleTimelineIndicator } from "@/components/features/payroll/payroll-cycle/CycleTimelineIndicator"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form-ui"
import { ROUTES } from "@/config/routes.config"
import { usePayrollCycleForm } from "@/hooks/payroll/use-payroll-cycle-form"
import { useLocale } from "@/hooks/use-locale"
import type { IPayrollSettings } from "@/types/payroll.types"

import { CalendarCheck, CalendarClock } from "lucide-react"

/** Props contract for `PayrollCycleForm`. */
export interface IPayrollCycleFormProps {
  settings: IPayrollSettings
}

/**
 * Renders the recurring monthly payroll schedule configuration form.
 * UI only; validation, update mutation, and reset-on-cancel live in `usePayrollCycleForm`.
 *
 * @param props - Persisted payroll cycle settings snapshot (`IPayrollCycleFormProps`).
 */
export function PayrollCycleForm({ settings }: IPayrollCycleFormProps) {
  const { t } = useLocale()
  const { form, isPending, onSubmit, handleCancel } = usePayrollCycleForm({
    initialData: settings,
  })
  const isDirty = form.formState.isDirty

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
            <CycleScheduleCard
              control={form.control}
              icon={<CalendarClock className="size-4 text-primary" />}
              iconContainerClassName="bg-primary/10 border-primary/20"
              title={t("payroll:managementPayslips.cycle.autoGenerate.title")}
              subtitle={t("payroll:managementPayslips.cycle.autoGenerate.subtitle")}
              dayFieldName="triggerDay"
              hourFieldName="triggerHour"
              minuteFieldName="triggerMinute"
              dayLabel={t("payroll:managementPayslips.cycle.autoGenerate.dayLabel")}
              dayDescription={t("payroll:managementPayslips.cycle.autoGenerate.dayDescription")}
              timeLabel={t("payroll:managementPayslips.cycle.autoGenerate.timeLabel")}
            />

            <CycleScheduleCard
              control={form.control}
              icon={<CalendarCheck className="size-4 text-success" />}
              iconContainerClassName="bg-success/10 border-success/20"
              title={t("payroll:managementPayslips.cycle.autoApprove.title")}
              subtitle={t("payroll:managementPayslips.cycle.autoApprove.subtitle")}
              dayFieldName="approvalDay"
              hourFieldName="approvalHour"
              minuteFieldName="approvalMinute"
              dayLabel={t("payroll:managementPayslips.cycle.autoApprove.dayLabel")}
              dayDescription={t("payroll:managementPayslips.cycle.autoApprove.dayDescription")}
              timeLabel={t("payroll:managementPayslips.cycle.autoApprove.timeLabel")}
            />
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
