import { SettingsPageLayout } from "@/components/common"
import { SchedulePreviewBadge } from "@/components/features/attendance/weekly-schedules/SchedulePreviewBadge"
import { TriggerDayOfWeekField } from "@/components/features/attendance/weekly-schedules/TriggerDayOfWeekField"
import { TriggerTimeField } from "@/components/features/attendance/weekly-schedules/TriggerTimeField"
import { WeeklyScheduleConfigContextPanel } from "@/components/features/attendance/weekly-schedules/WeeklyScheduleConfigContextPanel"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form-ui"
import { Separator } from "@/components/ui/separator"
import { ROUTES } from "@/config/routes.config"
import type { WeeklyScheduleSettingsFormValues } from "@/hooks/attendance/use-weekly-schedule-config-form"
import { useLocale } from "@/hooks/use-locale"

import type { UseFormReturn } from "react-hook-form"

interface IWeeklyScheduleConfigViewProps {
  form: UseFormReturn<WeeklyScheduleSettingsFormValues>
  isPending: boolean
  isDirty: boolean
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>
  onCancel: () => void
}

/** Pure UI presenter rendering the weekly schedule configuration form layout. */
export function WeeklyScheduleConfigView({
  form,
  isPending,
  isDirty,
  onSubmit,
  onCancel,
}: IWeeklyScheduleConfigViewProps) {
  const { t } = useLocale()

  return (
    <SettingsPageLayout
      title={t("attendance:holidaysShifts.weeklySchedules.config.title")}
      description={t("attendance:holidaysShifts.weeklySchedules.config.description")}
      backHref={ROUTES.ATTENDANCE.WEEKLY_SCHEDULES}
      contextPanel={<WeeklyScheduleConfigContextPanel />}
    >
      <Form {...form}>
        <form
          id="weekly-schedule-config-form"
          onSubmit={(e) => {
            void onSubmit(e)
          }}
          className="w-full space-y-6"
        >
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="text-lg font-medium tracking-tight">
                {t("attendance:holidaysShifts.weeklySchedules.config.scheduleDetailsTitle")}
              </h3>
              <SchedulePreviewBadge control={form.control} />
            </div>

            <Separator className="bg-border/50" />

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <TriggerDayOfWeekField control={form.control} />
              <TriggerTimeField control={form.control} />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-border pt-6">
            <Button
              type="button"
              variant="outline"
              className="rounded-full px-6 font-semibold shadow-xs"
              onClick={onCancel}
            >
              {t("actions.cancel")}
            </Button>
            <Button
              type="submit"
              className="rounded-full px-8 font-semibold shadow-xs"
              isLoading={isPending}
              disabled={!isDirty}
            >
              {isPending
                ? t("actions.processing")
                : t("attendance:holidaysShifts.weeklySchedules.config.saveChanges")}
            </Button>
          </div>
        </form>
      </Form>
    </SettingsPageLayout>
  )
}
