import { AppDrawer } from "@/components/common"
import { SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { getActivityCategoryLabel } from "@/config/entities/security.config"
import { useActivityLog } from "@/hooks/security/queries/use-security-query"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import { formatDateTime } from "@/utils/formatters"

import { FileText, Loader2 } from "lucide-react"

/**
 * Props for ActivityLogDetailDrawer component.
 */
interface IActivityLogDetailDrawerProps {
  logId: string | null
  onClose: () => void
  scope?: "all" | "me"
}

function formatActivityDetails(details: unknown, emptyFallback: string): string {
  let formatted = emptyFallback
  if (details) {
    if (typeof details === "string") {
      try {
        formatted = JSON.stringify(JSON.parse(details), null, 2)
      } catch {
        formatted = details
      }
    } else {
      formatted = JSON.stringify(details, null, 2)
    }
  }
  return formatted
}

/** Pure detail body for an activity log (reusable inside `DataTablePage.detailDrawer`). */
export function ActivityLogDetailContent({
  logId,
  scope = "all",
}: {
  logId: string | null
  scope?: "all" | "me"
}) {
  const { t } = useLocale()
  const { data: log, isLoading } = useActivityLog(logId || "", scope)

  return isLoading ? (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
      <p className="text-sm text-muted-foreground">
        {t("security:accessLogs.activityLogs.detail.loading")}
      </p>
    </div>
  ) : !log ? (
    <div className="py-20 text-center text-muted-foreground">
      {t("security:accessLogs.activityLogs.detail.notFound")}
    </div>
  ) : (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="flex items-start gap-4 p-4 rounded-card bg-muted/30 border border-border/50">
        <div className="h-12 w-12 rounded-item bg-primary/10 flex items-center justify-center text-primary shrink-0">
          <FileText size={24} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-foreground leading-tight truncate">
            {log.actionType}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            ID: <span className="font-mono">{log.id}</span>
          </p>
        </div>
      </div>

      {/* Basic Info */}
      <div className="grid grid-cols-1 gap-4 px-1">
        <DetailItem
          label={t("security:accessLogs.activityLogs.detail.category")}
          value={getActivityCategoryLabel(log.category)}
        />
        <DetailItem
          label={t("security:accessLogs.activityLogs.detail.employee")}
          value={log.employeeName || t("security:accessLogs.common.system")}
        />
        <DetailItem
          label={t("security:accessLogs.activityLogs.detail.ipAddress")}
          value={log.ipAddress || t("security:accessLogs.common.unknown")}
        />
        <DetailItem
          label={t("security:accessLogs.activityLogs.detail.time")}
          value={formatDateTime(log.createdAt)}
        />
      </div>

      {/* Structured Details */}
      <div className="space-y-3 pt-4 border-t border-border">
        <h4 className="text-sm font-bold text-foreground px-1">
          {t("security:accessLogs.activityLogs.detail.structuredTitle")}
        </h4>
        <div className="rounded-card bg-slate-950 p-4 font-mono text-xs overflow-x-auto border border-slate-800">
          <pre className="text-emerald-400">
            {formatActivityDetails(
              log.details,
              t("security:accessLogs.activityLogs.detail.noExtraData"),
            )}
          </pre>
        </div>
      </div>
    </div>
  )
}

/**
 * Standalone drawer wrapper for non-table views.
 */
export function ActivityLogDetailDrawer({
  logId,
  onClose,
  scope = "all",
}: IActivityLogDetailDrawerProps) {
  const { t } = useLocale()

  return (
    <AppDrawer isOpen={!!logId} onClose={onClose}>
      <div className="flex flex-col h-full overflow-y-auto px-6 pt-16 pb-8">
        <SheetTitle className="sr-only">
          {t("security:accessLogs.activityLogs.detail.drawerTitle")}
        </SheetTitle>
        <SheetDescription className="sr-only">
          {t("security:accessLogs.activityLogs.detail.drawerDescription")}
        </SheetDescription>
        <ActivityLogDetailContent logId={logId} scope={scope} />
      </div>
    </AppDrawer>
  )
}

function DetailItem({
  label,
  value,
  className,
}: {
  label: string
  value: string
  className?: string
}) {
  return (
    <div className={cn("flex flex-col space-y-1", className)}>
      <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
        {label}
      </span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  )
}
