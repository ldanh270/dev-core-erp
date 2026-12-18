import { OverviewCollapsibleCard } from "@/components/features/dashboard/OverviewCollapsibleCard"
import { Badge } from "@/components/ui/badge"
import { ROUTES } from "@/config/routes.config"
import { useManageApplications } from "@/hooks/application/use-manage-applications"
import { useLocale } from "@/hooks/use-locale"

import { ArrowRight, CheckSquare } from "lucide-react"
import { Link } from "react-router-dom"

/**
 * Displays pending approval queues assigned to the current user,
 * reusing `useManageApplications`.
 */
export function OverviewPendingApprovalsCard() {
  const { t } = useLocale()
  const { stats, isLoading } = useManageApplications(true)

  return (
    <OverviewCollapsibleCard
      title={t("common:overview.pendingApprovalTitle")}
      icon={<CheckSquare className="size-4" />}
    >
      <Link
        to={ROUTES.APPLICATION.MANAGE}
        className="group flex items-center justify-between rounded-lg border border-border/70 bg-muted/30 px-4 py-2.5 text-sm transition-colors hover:border-primary/40 hover:bg-muted/50"
      >
        <span className="font-medium text-foreground">
          {t("common:overview.pendingAttendanceApps")}
        </span>
        <span className="flex items-center gap-2">
          <Badge variant={stats.pending > 0 ? "default" : "secondary"} className="tabular-nums">
            {isLoading ? "…" : stats.pending}
          </Badge>
          <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
        </span>
      </Link>
    </OverviewCollapsibleCard>
  )
}
