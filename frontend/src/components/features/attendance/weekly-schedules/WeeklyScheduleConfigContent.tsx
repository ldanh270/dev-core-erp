import { ROUTES } from "@/config/routes.config"
import { useWeeklyScheduleConfigForm } from "@/hooks/attendance/use-weekly-schedule-config-form"
import type { useWeeklyScheduleSettings } from "@/hooks/attendance/use-weekly-schedule-settings"
import { routerNavigate } from "@/lib/router-navigator"

import { useCallback } from "react"

import { WeeklyScheduleConfigView } from "./WeeklyScheduleConfigView"

/** Props for the resolved weekly schedule configuration form section. */
export interface IWeeklyScheduleConfigContentProps {
  settings: NonNullable<ReturnType<typeof useWeeklyScheduleSettings>["data"]>
}

/**
 * Connects hydrated weekly schedule settings to `useWeeklyScheduleConfigForm` and `WeeklyScheduleConfigView`.
 */
export function WeeklyScheduleConfigContent({ settings }: IWeeklyScheduleConfigContentProps) {
  const { form, isPending, onSubmit } = useWeeklyScheduleConfigForm({
    initialData: settings,
  })

  const handleCancel = useCallback(() => {
    form.reset({
      triggerDayOfWeek: settings.triggerDayOfWeek,
      triggerHour: settings.triggerHour,
      triggerMinute: settings.triggerMinute,
    })
    routerNavigate(ROUTES.ATTENDANCE.WEEKLY_SCHEDULES)
  }, [form, settings.triggerDayOfWeek, settings.triggerHour, settings.triggerMinute])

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
