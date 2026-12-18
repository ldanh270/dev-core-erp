import { PageCard } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"

import { CalendarX2, Clock, UserCheck, Users } from "lucide-react"

interface IAttendanceDashboardStatsProps {
  totalRecords?: number
  presentToday: number
  lateToday: number
  absentToday: number
}

/**
 * Presenter component displaying four primary attendance metrics cards for today.
 * Pure UI presentation adhering to DevCore design tokens.
 */
export function AttendanceDashboardStats({
  totalRecords,
  presentToday,
  lateToday,
  absentToday,
}: IAttendanceDashboardStatsProps) {
  const { t } = useLocale()

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <PageCard padding="lg">
        <div className="flex items-center justify-between pb-2">
          <p className="text-sm font-medium tracking-tight">
            {t("attendance:recordsSummary.dashboardStats.totalEmployees")}
          </p>
          <Users className="size-4  text-muted-foreground" />
        </div>
        <p className="text-2xl font-bold">{totalRecords || "—"}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {t("attendance:recordsSummary.dashboardStats.inFilterRange")}
        </p>
      </PageCard>

      <PageCard padding="lg">
        <div className="flex items-center justify-between pb-2">
          <p className="text-sm font-medium tracking-tight">
            {t("attendance:recordsSummary.dashboardStats.present")}
          </p>
          <UserCheck className="size-4  text-success" />
        </div>
        <p className="text-2xl font-bold text-success">{presentToday}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {t("attendance:recordsSummary.dashboardStats.checkedInToday")}
        </p>
      </PageCard>

      <PageCard padding="lg">
        <div className="flex items-center justify-between pb-2">
          <p className="text-sm font-medium tracking-tight">
            {t("attendance:recordsSummary.dashboardStats.late")}
          </p>
          <Clock className="size-4  text-warning" />
        </div>
        <p className="text-2xl font-bold text-warning">{lateToday}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {t("attendance:recordsSummary.dashboardStats.today")}
        </p>
      </PageCard>

      <PageCard padding="lg">
        <div className="flex items-center justify-between pb-2">
          <p className="text-sm font-medium tracking-tight">
            {t("attendance:recordsSummary.dashboardStats.absent")}
          </p>
          <CalendarX2 className="size-4  text-destructive" />
        </div>
        <p className="text-2xl font-bold text-destructive">{absentToday}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {t("attendance:recordsSummary.dashboardStats.today")}
        </p>
      </PageCard>
    </div>
  )
}
