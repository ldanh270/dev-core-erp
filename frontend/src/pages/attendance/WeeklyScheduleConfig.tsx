import { QueryState } from "@/components/common"
import { WeeklyScheduleConfigSkeleton } from "@/components/features/attendance/weekly-schedules/WeeklyScheduleConfigSkeleton"
import { WeeklyScheduleConfigView } from "@/components/features/attendance/weekly-schedules/WeeklyScheduleConfigView"
import { ROUTES } from "@/config/routes.config"
import { useWeeklyScheduleConfigForm } from "@/hooks/attendance/use-weekly-schedule-config-form"
import { useWeeklyScheduleSettings } from "@/hooks/attendance/use-weekly-schedule-settings"
import { routerNavigate } from "@/lib/router-navigator"

/**
 * WeeklyScheduleConfig Page Orchestrator.
 * Connects `useWeeklyScheduleSettings` with `QueryState` and `WeeklyScheduleConfigView`.
 */
export default function WeeklyScheduleConfig() {
  const { data: settings, isLoading, isError, refetch } = useWeeklyScheduleSettings()

  return (
    <QueryState
      data={settings}
      isLoading={isLoading}
      isError={isError}
      onRetry={() => void refetch()}
      loadingFallback={<WeeklyScheduleConfigSkeleton />}
    >
      {(resolvedSettings) => <WeeklyScheduleConfigContent settings={resolvedSettings} />}
    </QueryState>
  )
}

function WeeklyScheduleConfigContent({
  settings,
}: {
  settings: NonNullable<ReturnType<typeof useWeeklyScheduleSettings>["data"]>
}) {
  const { form, isPending, onSubmit } = useWeeklyScheduleConfigForm({
    initialData: settings,
  })

  const handleCancel = () => {
    form.reset({
      triggerDayOfWeek: settings.triggerDayOfWeek,
      triggerHour: settings.triggerHour,
      triggerMinute: settings.triggerMinute,
    })
    routerNavigate(ROUTES.ATTENDANCE.WEEKLY_SCHEDULES)
  }

  return (
    <WeeklyScheduleConfigView
      form={form}
      isPending={isPending}
      isDirty={form.formState.isDirty}
      onSubmit={onSubmit}
      onCancel={handleCancel}
    />
  )
}
