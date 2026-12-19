import { StatCard } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"

import { CalendarX2, Clock, UserCheck, Users } from "lucide-react"

interface IAttendanceDashboardStatsProps {
  totalRecords?: number
  presentToday: number
  lateToday: number
  absentToday: number
}

/**
 * Presenter component displaying four primary attendance metrics cards via shared `StatCard`.
 */
export function AttendanceDashboardStats({
  totalRecords,
  presentToday,
  lateToday,
  absentToday,
}: IAttendanceDashboardStatsProps) {
  const { t } = useLocale()

  const items = [
    {
      id: "total",
      label: t("attendance:recordsSummary.dashboardStats.totalEmployees"),
      value: totalRecords || "—",
      description: t("attendance:recordsSummary.dashboardStats.inFilterRange"),
      icon: Users,
      iconClassName: "bg-muted text-muted-foreground",
    },
    {
      id: "present",
      label: t("attendance:recordsSummary.dashboardStats.present"),
      value: presentToday,
      description: t("attendance:recordsSummary.dashboardStats.checkedInToday"),
      icon: UserCheck,
      iconClassName: "bg-success/10 text-success",
      valueClassName: "text-success",
    },
    {
      id: "late",
      label: t("attendance:recordsSummary.dashboardStats.late"),
      value: lateToday,
      description: t("attendance:recordsSummary.dashboardStats.today"),
      icon: Clock,
      iconClassName: "bg-warning/10 text-warning",
      valueClassName: "text-warning",
    },
    {
      id: "absent",
      label: t("attendance:recordsSummary.dashboardStats.absent"),
      value: absentToday,
      description: t("attendance:recordsSummary.dashboardStats.today"),
      icon: CalendarX2,
      iconClassName: "bg-destructive/10 text-destructive",
      valueClassName: "text-destructive",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <StatCard
          key={item.id}
          label={item.label}
          value={item.value}
          description={item.description}
          icon={item.icon}
          iconClassName={item.iconClassName}
          valueClassName={item.valueClassName}
        />
      ))}
    </div>
  )
}
