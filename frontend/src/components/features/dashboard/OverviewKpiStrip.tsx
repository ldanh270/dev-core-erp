import { PageCard, StatCard } from "@/components/common"
import { Button } from "@/components/ui/button"
import { ATTENDANCE_STATUS } from "@/config/entities/attendance.config"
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
  FolderKanban,
  type LucideIcon,
} from "lucide-react"

/** Props accepted by `OverviewKpiStrip`. */
export interface IOverviewKpiStripProps {
  onCreateLeaveApplication: () => void
  /** Layout variant: `"bar"` renders a 4-column horizontal strip; `"grid"` renders a balanced 2×2 card grid. */
  variant?: "bar" | "grid"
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
 * Secondary summary metrics combining attendance, leave balance, pending approvals,
 * and task counters using the shared `StatCard` primitive.
 */
export function OverviewKpiStrip({
  onCreateLeaveApplication,
  variant = "bar",
}: IOverviewKpiStripProps) {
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
  const lateCount =
    records?.filter((record) => record.status === ATTENDANCE_STATUS.LATE).length ?? 0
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
      to: ROUTES.PROJECT.LIST,
      icon: FolderKanban,
      colorClass: "bg-primary/10 text-primary",
    },
  ]

  const renderLeaveAction = () =>
    variant === "grid" ? (
      <button
        type="button"
        onClick={onCreateLeaveApplication}
        className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary transition-colors hover:bg-primary/20"
      >
        <CalendarPlus className="size-3" />
        <span>{t("common:overview.createLeaveApplication")}</span>
      </button>
    ) : (
      <Button
        type="button"
        size="icon"
        variant="outline"
        onClick={onCreateLeaveApplication}
        title={t("common:overview.createLeaveApplication")}
        aria-label={t("common:overview.createLeaveApplication")}
        className="size-7 shrink-0 rounded-full border-border/70 text-muted-foreground hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
      >
        <CalendarPlus className="size-3.5" />
      </Button>
    )

  return variant === "grid" ? (
    <div className="grid h-full grid-cols-1 gap-4 sm:grid-cols-2">
      {metrics.map((metric) => (
        <StatCard
          key={metric.id}
          label={metric.label}
          value={metric.value}
          description={metric.subtitle}
          icon={metric.icon}
          iconClassName={metric.colorClass}
          to={metric.to}
          footerAction={metric.id === "leave" ? renderLeaveAction() : undefined}
        />
      ))}
    </div>
  ) : (
    <PageCard padding="none" className="overflow-hidden">
      <div className="grid grid-cols-1 divide-y divide-border/60 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {metrics.map((metric) => (
          <StatCard
            key={metric.id}
            variant="inline"
            frameless
            label={metric.label}
            value={metric.value}
            description={metric.subtitle}
            icon={metric.icon}
            iconClassName={metric.colorClass}
            to={metric.to}
            footerAction={metric.id === "leave" ? renderLeaveAction() : undefined}
          />
        ))}
      </div>
    </PageCard>
  )
}
