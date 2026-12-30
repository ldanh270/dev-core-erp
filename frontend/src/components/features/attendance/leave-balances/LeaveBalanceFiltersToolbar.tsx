import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ROUTES } from "@/config/routes.config"
import { useLocale } from "@/hooks/use-locale"

import { Settings2 } from "lucide-react"
import { Link } from "react-router-dom"

/** Props for the workforce leave balances year filter and policy link bar. */
export interface ILeaveBalanceFiltersToolbarProps {
  yearInput: string
  canUpdatePolicy: boolean
  onYearInputChange: (value: string) => void
}

/**
 * Renders the year selector input and optional RBAC-gated link to the leave policy settings page.
 *
 * @param props - Controlled year input state and permission flag (`ILeaveBalanceFiltersToolbarProps`).
 */
export function LeaveBalanceFiltersToolbar({
  yearInput,
  canUpdatePolicy,
  onYearInputChange,
}: ILeaveBalanceFiltersToolbarProps) {
  const { t } = useLocale()

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground">
        {t("leave:adminBalancesPage.yearLabel")}:
      </span>
      <Input
        type="number"
        className="h-9 w-24"
        value={yearInput}
        onChange={(event) => {
          onYearInputChange(event.target.value)
        }}
      />
      {canUpdatePolicy ? (
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link to={ROUTES.ATTENDANCE.LEAVE_POLICY}>
            <Settings2 className="size-4" />
            <span>{t("leave:adminBalancesPage.policyLink")}</span>
          </Link>
        </Button>
      ) : null}
    </div>
  )
}
