import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"

import { AlertTriangle } from "lucide-react"

/** Props for `SecurityDashboardError`. */
export interface ISecurityDashboardErrorProps {
  onRetry: () => void
}

/** Presenter component showing error feedback and a retry action for the Security Dashboard. */
export function SecurityDashboardError({ onRetry }: ISecurityDashboardErrorProps) {
  const { t } = useLocale()

  return (
    <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-6 text-center">
      <AlertTriangle className="mx-auto mb-4 h-10 w-10 text-destructive" />
      <h2 className="text-lg font-bold text-destructive">
        {t("security:accessLogs.common.loadErrorTitle")}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("security:accessLogs.dashboard.errorDescription")}
      </p>
      <Button variant="outline" className="mt-4 rounded-full" onClick={onRetry}>
        {t("security:accessLogs.common.retry")}
      </Button>
    </div>
  )
}
