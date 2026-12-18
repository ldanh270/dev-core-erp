import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"

import { RefreshCw } from "lucide-react"

/** Props for `ActivityLogsHeaderActions`. */
export interface IActivityLogsHeaderActionsProps {
  isFetching: boolean
  onRefresh: () => void
}

/** Presenter component for the refresh button in the Activity Logs page header. */
export function ActivityLogsHeaderActions({
  isFetching,
  onRefresh,
}: IActivityLogsHeaderActionsProps) {
  const { t } = useLocale()

  return (
    <Button
      variant="outline"
      onClick={onRefresh}
      className="gap-1.5 rounded-full text-sm font-semibold"
    >
      <RefreshCw className={cn("size-4", isFetching && "animate-spin")} />
      {t("security:accessLogs.common.refresh")}
    </Button>
  )
}
