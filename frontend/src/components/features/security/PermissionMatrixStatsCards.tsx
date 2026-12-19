import { StatCard } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"

import { Lock, ShieldCheck, Unlock } from "lucide-react"

/**
 * Props for PermissionMatrixStatsCards component.
 */
export interface IPermissionMatrixStatsCardsProps {
  stats: {
    total: number
    publicRoutes: number
    protectedRoutes: number
    permissionRoutes: number
  }
}

/**
 * Presenter component displaying route permission counters via shared `StatCard`.
 */
export function PermissionMatrixStatsCards({ stats }: IPermissionMatrixStatsCardsProps) {
  const { t } = useLocale()

  const items = [
    {
      id: "public",
      label: t("security:accessLogs.permissionMatrix.stats.public"),
      value: stats.publicRoutes,
      icon: Unlock,
      iconClassName: "bg-muted text-muted-foreground",
    },
    {
      id: "protected",
      label: t("security:accessLogs.permissionMatrix.stats.authRequired"),
      value: stats.protectedRoutes,
      icon: Lock,
      iconClassName: "bg-success/10 text-success",
    },
    {
      id: "permission",
      label: t("security:accessLogs.permissionMatrix.stats.permissionRequired"),
      value: stats.permissionRoutes,
      icon: ShieldCheck,
      iconClassName: "bg-info/10 text-info",
    },
  ]

  return (
    <div className="grid shrink-0 grid-cols-1 gap-4 sm:grid-cols-3">
      {items.map((item) => (
        <StatCard
          key={item.id}
          variant="inline"
          label={item.label}
          value={
            <>
              {item.value}{" "}
              <span className="text-xs font-normal text-muted-foreground">/ {stats.total}</span>
            </>
          }
          icon={item.icon}
          iconClassName={item.iconClassName}
        />
      ))}
    </div>
  )
}
