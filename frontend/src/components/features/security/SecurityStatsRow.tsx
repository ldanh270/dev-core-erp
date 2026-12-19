import { StatCard } from "@/components/common"
import { ROUTES } from "@/config/routes.config"
import { useLocale } from "@/hooks/use-locale"
import { routerNavigate } from "@/lib/router-navigator"

import { Lock, ShieldAlert, UserCheck } from "lucide-react"

/**
 * Props for SecurityStatsRow component.
 */
export interface ISecurityStatsRowProps {
  timeRange: "today" | "7days" | "30days"
  lockedAccountsCount: number
  failedLoginsToday: number
  successfulLoginsToday: number
}

/**
 * Presenter component displaying security KPI summary cards with direct drill-down navigation.
 */
export function SecurityStatsRow({
  timeRange,
  lockedAccountsCount,
  failedLoginsToday,
  successfulLoginsToday,
}: ISecurityStatsRowProps) {
  const { t } = useLocale()
  const periodLabel =
    timeRange === "today"
      ? t("security:accessLogs.dashboard.timeRanges.today")
      : timeRange === "7days"
        ? t("security:accessLogs.dashboard.timeRanges.sevenDays")
        : t("security:accessLogs.dashboard.timeRanges.thirtyDays")

  const items = [
    {
      id: "locked",
      label: t("security:accessLogs.dashboard.stats.lockedAccounts"),
      value: lockedAccountsCount,
      icon: Lock,
      iconClassName: "bg-destructive/10 text-destructive",
      query: "category=security&actionType=account_locked",
    },
    {
      id: "failed",
      label: t("security:accessLogs.dashboard.stats.failedLogins", { period: periodLabel }),
      value: failedLoginsToday,
      icon: ShieldAlert,
      iconClassName: "bg-warning/10 text-warning",
      query: "category=auth&actionType=failed_login",
    },
    {
      id: "success",
      label: t("security:accessLogs.dashboard.stats.successfulLogins", { period: periodLabel }),
      value: successfulLoginsToday,
      icon: UserCheck,
      iconClassName: "bg-success/10 text-success",
      query: "category=auth&actionType=login",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {items.map((item) => (
        <StatCard
          key={item.id}
          variant="inline"
          label={item.label}
          value={item.value}
          icon={item.icon}
          iconClassName={item.iconClassName}
          onClick={() => {
            routerNavigate(`${ROUTES.HRM.ACTIVITY_LOGS}?${item.query}`)
          }}
        />
      ))}
    </div>
  )
}
