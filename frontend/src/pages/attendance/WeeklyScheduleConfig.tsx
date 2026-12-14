import { QueryState } from "@/components/common"
import { WeeklyScheduleConfigContent } from "@/components/features/attendance/weekly-schedules/WeeklyScheduleConfigContent"
import { WeeklyScheduleConfigSkeleton } from "@/components/features/attendance/weekly-schedules/WeeklyScheduleConfigSkeleton"
import { useWeeklyScheduleSettings } from "@/hooks/attendance/use-weekly-schedule-settings"

/**
 * WeeklyScheduleConfig Page Orchestrator.
 * Pure dumb UI connecting `useWeeklyScheduleSettings` with `QueryState` and `WeeklyScheduleConfigContent`.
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
