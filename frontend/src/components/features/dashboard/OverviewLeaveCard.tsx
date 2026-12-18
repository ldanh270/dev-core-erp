import { OverviewCollapsibleCard } from "@/components/features/dashboard/OverviewCollapsibleCard"
import { Button } from "@/components/ui/button"
import { ROUTES } from "@/config/routes.config"
import { useLocale } from "@/hooks/use-locale"

import { Plus } from "lucide-react"
import { Link } from "react-router-dom"

/** Props accepted by `OverviewLeaveCard`. */
export interface IOverviewLeaveCardProps {
  onCreateLeaveApplication: () => void
}

const ANNUAL_LEAVE_ALLOWANCE = 7
const ANNUAL_LEAVE_USED = 0
const ANNUAL_LEAVE_REMAINING = ANNUAL_LEAVE_ALLOWANCE - ANNUAL_LEAVE_USED

/**
 * Compact personal leave balance summary card with quick leave request CTA,
 * aligned with `LeavesSummaryTab`.
 */
export function OverviewLeaveCard({ onCreateLeaveApplication }: IOverviewLeaveCardProps) {
  const { t } = useLocale()

  return (
    <OverviewCollapsibleCard
      title={t("common:overview.leaveInfoTitle")}
      headerExtra={
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onCreateLeaveApplication}
          className="h-7 gap-1 px-2.5 text-xs font-medium"
        >
          <Plus className="size-3.5" />
          <span>{t("common:overview.createLeaveApplication")}</span>
        </Button>
      }
    >
      <Link
        to={ROUTES.APPLICATION.LEAVES}
        className="grid grid-cols-3 gap-2 rounded-lg border border-border/70 bg-muted/30 p-3 text-center transition-colors hover:bg-muted/50"
      >
        <div>
          <p className="text-base font-bold text-foreground tabular-nums">
            {ANNUAL_LEAVE_ALLOWANCE}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t("common:overview.leaveTotalLabel")}
          </p>
        </div>
        <div className="border-x border-border/60">
          <p className="text-base font-bold text-foreground tabular-nums">{ANNUAL_LEAVE_USED}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t("common:overview.leaveUsedLabel")}
          </p>
        </div>
        <div>
          <p className="text-base font-bold text-primary tabular-nums">{ANNUAL_LEAVE_REMAINING}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t("common:overview.leaveRemainingLabel")}
          </p>
        </div>
      </Link>
    </OverviewCollapsibleCard>
  )
}
