import { IconBox, PageCard } from "@/components/common"
import { Button } from "@/components/ui/button"
import { ROUTES } from "@/config/routes.config"
import { useManageApplications } from "@/hooks/application/use-manage-applications"
import { useAttendanceRecords } from "@/hooks/attendance/use-attendance"
import { useOverviewMyTasks } from "@/hooks/dashboard/use-overview-my-tasks"
import { useMyLeaveBalance } from "@/hooks/leave/use-leave"
import { useLocale } from "@/hooks/use-locale"
import { getMonthRange } from "@/utils/attendance/get-month-range"

import {
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  CheckSquare,
  ChevronRight,
  FolderKanban,
  type LucideIcon,
} from "lucide-react"
import { Link } from "react-router-dom"

/** Props accepted by `OverviewKpiStrip`. */
export interface IOverviewKpiStripProps {
  onCreateLeaveApplication: () => void
}

interface ISummaryMetric {
  id: string
  label: string
  value: string | number
  subtitle: string
  to: string
  icon: LucideIcon
  colorClass: string
}

/**
 * Compact single-bar secondary summary strip combining attendance, leave balance,
 * pending approvals, and task counters without stealing primary viewport focus.
 */
export function OverviewKpiStrip({ onCreateLeaveApplication }: IOverviewKpiStripProps) {
  const { t } = useLocale()
  const now = new Date()
  const { startDate, endDate } = getMonthRange(now.getFullYear(), now.getMonth())

  const { data: records } = useAttendanceRecords({
    startDate,
    endDate,
    personalOnly: true,
  })
  const { stats: approvalStats, isLoading: isApprovalLoading } = useManageApplications(true)
  const { openCount, overdueCount } = useOverviewMyTasks()
  const { data: leaveBalance, isLoading: isLeaveLoading } = useMyLeaveBalance()

  const workedShiftCount =
    records?.filter((record) => record.checkInAt && record.checkOutAt).length ?? 0
  const lateCount = records?.filter((record) => record.status === "LATE").length ?? 0
  const earlyLeaveCount = records?.filter((record) => record.earlyLeaveMinutes > 0).length ?? 0

  const metrics: ISummaryMetric[] = [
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
      value: isLeaveLoading
        ? "…"
        : t("common:overview.leaveDaysUnit", { count: leaveBalance?.remainingDays ?? 0 }),
      subtitle: `${t("common:overview.leaveUsedLabel")}: ${leaveBalance?.usedDays ?? 0}/${leaveBalance?.totalDays ?? 0}`,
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
      value: openCount,
      subtitle: t("common:overview.overdueTasksCount", { count: overdueCount }),
      to: ROUTES.PROJECT.MY_PROJECTS,
      icon: FolderKanban,
      colorClass: "bg-primary/10 text-primary",
    },
  ]

  return (
    <PageCard padding="none" className="overflow-hidden">
      <div className="grid grid-cols-1 divide-y divide-border/60 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {metrics.map((metric) => (
          <div
            key={metric.id}
            className="group flex items-center justify-between gap-2 px-4 py-3 transition-colors hover:bg-muted/30"
          >
            <Link to={metric.to} className="flex min-w-0 flex-1 items-center gap-3">
              <IconBox icon={metric.icon} colorClass={metric.colorClass} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="truncate text-xs font-medium text-muted-foreground">
                    {metric.label}
                  </span>
                  <span className="shrink-0 text-sm font-bold text-foreground tabular-nums">
                    {metric.value}
                  </span>
                </div>
                <p
                  className="mt-0.5 truncate text-[11px] text-muted-foreground"
                  title={metric.subtitle}
                >
                  {metric.subtitle}
                </p>
              </div>
              <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
            </Link>

            {metric.id === "leave" ? (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={onCreateLeaveApplication}
                title={t("common:overview.createLeaveApplication")}
                aria-label={t("common:overview.createLeaveApplication")}
                className="size-7 shrink-0 text-muted-foreground hover:text-primary"
              >
                <CalendarPlus className="size-3.5" />
              </Button>
            ) : null}
          </div>
        ))}
      </div>
    </PageCard>
  )
}
