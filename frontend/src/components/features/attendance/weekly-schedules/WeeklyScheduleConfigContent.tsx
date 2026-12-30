import {
  type WeeklyScheduleSettingsData,
  useWeeklyScheduleConfigContent,
} from "@/hooks/attendance/use-weekly-schedule-config-content"

import { WeeklyScheduleConfigView } from "./WeeklyScheduleConfigView"

/** Props for the resolved weekly schedule configuration form section. */
export interface IWeeklyScheduleConfigContentProps {
  settings: WeeklyScheduleSettingsData
}

/**
 * Renders `WeeklyScheduleConfigView` wired to the hydrated weekly schedule settings hook.
 * Presentation only; form reset and navigation logic live in `useWeeklyScheduleConfigContent`.
 *
 * @param props - Loaded automated weekly schedule trigger settings (`IWeeklyScheduleConfigContentProps`).
 */
export function WeeklyScheduleConfigContent({ settings }: IWeeklyScheduleConfigContentProps) {
  const { form, isPending, isDirty, onSubmit, handleCancel } =
    useWeeklyScheduleConfigContent(settings)

  return (
    <WeeklyScheduleConfigView
      form={form}
      isPending={isPending}
      isDirty={isDirty}
      onSubmit={onSubmit}
      onCancel={handleCancel}
    />
  )
}
