import { SettingsPageLayout } from "@/components/common"
import { Skeleton } from "@/components/ui/skeleton"
import { ROUTES } from "@/config/routes.config"
import { useLocale } from "@/hooks/use-locale"

/** Skeleton loading presenter for weekly schedule config settings. */
export function WeeklyScheduleConfigSkeleton() {
  const { t } = useLocale()

  return (
    <SettingsPageLayout
      title={t("attendance:holidaysShifts.weeklySchedules.config.title")}
      description={t("attendance:holidaysShifts.weeklySchedules.config.description")}
      backHref={ROUTES.ATTENDANCE.WEEKLY_SCHEDULES}
      contextPanel={
        <div className="space-y-4">
          <Skeleton className="h-6 w-3/4 rounded-lg" />
          <Skeleton className="h-4 w-full rounded-lg" />
          <Skeleton className="h-4 w-5/6 rounded-lg" />
        </div>
      }
    >
      <div className="space-y-6">
        <Skeleton className="h-8 w-1/3 rounded-lg" />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      </div>
    </SettingsPageLayout>
  )
}
