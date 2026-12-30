import { ROUTES } from "@/config/routes.config"
import { useWeeklyScheduleConfigForm } from "@/hooks/attendance/use-weekly-schedule-config-form"
import type { useWeeklyScheduleSettings } from "@/hooks/attendance/use-weekly-schedule-settings"
import { routerNavigate } from "@/lib/router-navigator"

import { useCallback } from "react"

/** Hydrated weekly schedule settings payload passed into the config form hook. */
export type WeeklyScheduleSettingsData = NonNullable<
  ReturnType<typeof useWeeklyScheduleSettings>["data"]
>

/**
 * Connects hydrated weekly schedule settings to `useWeeklyScheduleConfigForm` and builds
 * a memoized cancel callback that resets unsaved edits before navigating back.
 *
 * @param settings - Loaded automated weekly schedule trigger settings.
 * @returns Form instance, dirty/pending state, submit handler, and cancel navigation callback.
 */
export function useWeeklyScheduleConfigContent(settings: WeeklyScheduleSettingsData) {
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

  return {
    form,
    isPending,
    isDirty: form.formState.isDirty,
    onSubmit,
    handleCancel,
  }
}
