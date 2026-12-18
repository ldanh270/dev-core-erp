import { IconBox, PageCard } from "@/components/common"
import { ROUTES } from "@/config/routes.config"
import { useManageApplications } from "@/hooks/application/use-manage-applications"
import { useAttendanceRecords } from "@/hooks/attendance/use-attendance"
import { useLocale } from "@/hooks/use-locale"
import { useProfile } from "@/hooks/use-profile"
import { taskApi } from "@/lib/api/task.api"
import { getMonthRange } from "@/utils/attendance/get-month-range"

import { useQuery } from "@tanstack/react-query"
import {
  ArrowUpRight,
  CalendarCheck,
  CalendarDays,
  CheckSquare,
  FolderKanban,
  type LucideIcon,
} from "lucide-react"
import { Link } from "react-router-dom"

const ANNUAL_LEAVE_ALLOWANCE = 7
const ANNUAL_LEAVE_USED = 0
const OVERVIEW_TASKS_LIMIT = 5

interface IKpiItem {
  id: string
  label: string
  value: string | number
  subtitle: string
  to: string
  icon: LucideIcon
  colorClass: string
}

/**
 * 4-column KPI strip matching the native DevCore ERP dashboard pattern
 * (`RecruitmentStatsGrid`, `AttendanceSummaryContent`, `SecurityStatsRow`).
 */
export function OverviewKpiStrip() {
  const { t } = useLocale()
  const now = new Date()
  const { startDate, endDate } = getMonthRange(now.getFullYear(), now.getMonth())

  const { data: records } = useAttendanceRecords({
    startDate,
    endDate,
    personalOnly: true,
  })
  const { stats: approvalStats, isLoading: isApprovalLoading } = useManageApplications(true)
  const { data: profile } = useProfile()
  const { data: taskResponse } = useQuery({
    queryKey: ["overview-my-tasks", profile?.id],
    queryFn: () =>
      taskApi.list({
        assigneeId: profile?.id,
        limit: OVERVIEW_TASKS_LIMIT,
        sortBy: "updatedAt",
        sortOrder: "desc",
      }),
    enabled: Boolean(profile?.id),
  })

  const workedShiftCount =
    records?.filter((record) => record.checkInAt && record.checkOutAt).length ?? 0
  const lateCount = records?.filter((record) => record.status === "LATE").length ?? 0
  const earlyLeaveCount = records?.filter((record) => record.earlyLeaveMinutes > 0).length ?? 0

  const tasks = taskResponse?.data ?? []
  const openTasks = tasks.filter(
    (task) => task.status !== "DONE" && task.status !== "CANCELLED",
  ).length
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const overdueTasks = tasks.filter(
    (task) =>
      task.status !== "DONE" &&
      task.status !== "CANCELLED" &&
      Boolean(task.dueDate) &&
      new Date(task.dueDate as string) < today,
  ).length

  const kpis: IKpiItem[] = [
    {
      id: "attendance",
      label: t("common:overview.actualWorkDays"),
      value: workedShiftCount,
      subtitle: `${t("common:overview.lateCount")}: ${lateCount} · ${t("common:overview.earlyLeaveCount")}: ${earlyLeaveCount}`,
      to: ROUTES.ATTENDANCE.SUMMARY,
      icon: CalendarCheck,
      colorClass: "bg-success/10 text-success",
    },
    {
      id: "leave",
      label: t("common:overview.leaveInfoTitle"),
      value: t("common:overview.leaveDaysUnit", {
        count: ANNUAL_LEAVE_ALLOWANCE - ANNUAL_LEAVE_USED,
      }),
      subtitle: `${t("common:overview.leaveUsedLabel")}: ${ANNUAL_LEAVE_USED} / ${ANNUAL_LEAVE_ALLOWANCE}`,
      to: ROUTES.APPLICATION.LEAVES,
      icon: CalendarDays,
      colorClass: "bg-primary/10 text-primary",
    },
    {
      id: "approvals",
      label: t("common:overview.pendingApprovalTitle"),
      value: isApprovalLoading ? "…" : approvalStats.pending,
      subtitle: t("common:overview.pendingAttendanceApps"),
      to: ROUTES.APPLICATION.MANAGE,
      icon: CheckSquare,
      colorClass: "bg-warning/10 text-warning",
    },
    {
      id: "tasks",
      label: t("common:overview.myTasksTitle"),
      value: openTasks,
      subtitle: t("common:overview.overdueTasksCount", { count: overdueTasks }),
      to: ROUTES.PROJECT.MY_PROJECTS,
      icon: FolderKanban,
      colorClass: "bg-info/10 text-info",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((kpi) => (
        <Link key={kpi.id} to={kpi.to} className="group block">
          <PageCard
            padding="sm"
            className="flex h-full flex-col justify-between gap-3 transition-colors hover:border-primary/40 hover:bg-muted/20"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <IconBox icon={kpi.icon} colorClass={kpi.colorClass} size="md" />
                <span className="text-xs font-medium text-muted-foreground">{kpi.label}</span>
              </div>
              <ArrowUpRight className="size-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
            </div>

            <div>
              <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {kpi.value}
              </p>
              <p className="mt-1 truncate text-xs text-muted-foreground" title={kpi.subtitle}>
                {kpi.subtitle}
              </p>
            </div>
          </PageCard>
        </Link>
      ))}
    </div>
  )
}
