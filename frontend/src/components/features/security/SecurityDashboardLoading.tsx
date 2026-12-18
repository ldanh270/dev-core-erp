import { useLocale } from "@/hooks/use-locale"

import { RefreshCw } from "lucide-react"

/** Presenter component showing a loading spinner state for the Security Dashboard. */
export function SecurityDashboardLoading() {
  const { t } = useLocale()

  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center">
      <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      <p className="mt-4 text-sm text-muted-foreground">
        {t("security:accessLogs.dashboard.loading")}
      </p>
    </div>
  )
}
