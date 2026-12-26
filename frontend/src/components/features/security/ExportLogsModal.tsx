import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { EXPORT_STATUS, getActivityCategoryLabel } from "@/config/entities/security.config"
import { useActivityExport } from "@/hooks/security/use-activity-export"
import { useLocale } from "@/hooks/use-locale"
import type { IActivityLogQuery } from "@/types/security.types"
import { EXPORT_FORMAT, type ExportFormat } from "@/utils/export"

import { FileDown, FileWarning, Loader2 } from "lucide-react"

/**
 * Props for ExportLogsModal component.
 */
interface IExportLogsModalProps {
  isOpen: boolean
  onClose: () => void
  query: IActivityLogQuery
  format?: ExportFormat
}

/**
 * Modal dialog for initiating, monitoring, and downloading exported activity logs.
 */
export function ExportLogsModal({
  isOpen,
  onClose,
  query,
  format = EXPORT_FORMAT.XLSX,
}: IExportLogsModalProps) {
  const { t, locale } = useLocale()
  const { progress, startExport, cancelExport } = useActivityExport(query, format)
  const dateLocale = locale === "en" ? "en-GB" : "vi-VN"
  const numberLocale = locale === "en" ? "en-US" : "vi-VN"

  const handleClose = () => {
    if (
      progress.status === EXPORT_STATUS.FETCHING ||
      progress.status === EXPORT_STATUS.COUNTING ||
      progress.status === EXPORT_STATUS.BUILDING
    ) {
      cancelExport()
    }
    onClose()
  }

  const isExporting =
    progress.status === EXPORT_STATUS.COUNTING ||
    progress.status === EXPORT_STATUS.FETCHING ||
    progress.status === EXPORT_STATUS.BUILDING

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleClose()
      }}
    >
      <DialogContent className="sm:max-w-106.25" showCloseButton={!isExporting}>
        <DialogHeader>
          <DialogTitle>{t("security:accessLogs.export.modalTitle")}</DialogTitle>
          <DialogDescription>{t("security:accessLogs.export.modalDescription")}</DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {/* Default / Idle state */}
          {progress.status === EXPORT_STATUS.IDLE && (
            <div className="flex flex-col gap-4 text-sm text-muted-foreground bg-muted/30 p-4 rounded-xl border border-border">
              <div className="flex justify-between border-b border-border/50 pb-2">
                <span>{t("security:accessLogs.export.fromDateLabel")}</span>
                <span className="font-medium text-foreground">
                  {query.fromDate
                    ? new Date(query.fromDate).toLocaleDateString(dateLocale)
                    : t("security:accessLogs.export.notSelected")}
                </span>
              </div>
              <div className="flex justify-between border-b border-border/50 pb-2">
                <span>{t("security:accessLogs.export.toDateLabel")}</span>
                <span className="font-medium text-foreground">
                  {query.toDate
                    ? new Date(query.toDate).toLocaleDateString(dateLocale)
                    : t("security:accessLogs.export.notSelected")}
                </span>
              </div>
              <div className="flex justify-between border-b border-border/50 pb-2">
                <span>{t("security:accessLogs.export.categoryLabel")}</span>
                <span className="font-medium text-foreground uppercase text-[11px]">
                  {query.category
                    ? getActivityCategoryLabel(query.category)
                    : t("security:accessLogs.categories.allShort")}
                </span>
              </div>
              <div className="flex justify-between">
                <span>{t("common:actions.exportFormatLabel")}</span>
                <span className="font-mono font-semibold text-foreground uppercase text-xs">
                  .{format}
                </span>
              </div>
            </div>
          )}

          {/* Counting state */}
          {progress.status === EXPORT_STATUS.COUNTING && (
            <div className="flex flex-col items-center justify-center py-6 gap-3">
              <Loader2 className="size-8  animate-spin text-primary" />
              <p className="text-sm font-medium">{t("security:accessLogs.export.counting")}</p>
            </div>
          )}

          {/* Fetching / Progress state */}
          {progress.status === EXPORT_STATUS.FETCHING && (
            <div className="flex flex-col items-center justify-center py-4 gap-4">
              <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                <div
                  className="bg-primary h-full transition-all duration-300"
                  style={{
                    width: `${Math.max(5, (progress.fetchedRows / progress.totalRows) * 100)}%`,
                  }}
                />
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-foreground">
                  {t("security:accessLogs.export.fetching")}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {t("security:accessLogs.export.progressRows", {
                    fetched: progress.fetchedRows.toLocaleString(numberLocale),
                    total: progress.totalRows.toLocaleString(numberLocale),
                  })}
                </p>
              </div>
            </div>
          )}

          {/* Building state */}
          {progress.status === EXPORT_STATUS.BUILDING && (
            <div className="flex flex-col items-center justify-center py-6 gap-3">
              <Loader2 className="size-8  animate-spin text-emerald-500" />
              <p className="text-sm font-medium text-emerald-600">
                {t("security:accessLogs.export.building")}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("security:accessLogs.export.buildingHint")}
              </p>
            </div>
          )}

          {/* Error state */}
          {progress.status === EXPORT_STATUS.ERROR && (
            <div className="flex flex-col items-center justify-center py-4 gap-3 text-center">
              <div className="size-12  rounded-full bg-destructive/10 flex items-center justify-center">
                <FileWarning className="size-6  text-destructive" />
              </div>
              <p className="text-sm font-medium text-destructive">{progress.errorMsg}</p>
            </div>
          )}

          {/* Success state */}
          {progress.status === EXPORT_STATUS.SUCCESS && (
            <div className="flex flex-col items-center justify-center py-6 gap-3 text-center">
              <div className="size-12  rounded-full bg-emerald-500/10 flex items-center justify-center">
                <FileDown className="size-6  text-emerald-500" />
              </div>
              <p className="text-sm font-bold text-emerald-600">
                {t("security:accessLogs.export.success")}
              </p>
            </div>
          )}
        </div>

        <DialogFooter className="sm:justify-end">
          {isExporting ? (
            <Button variant="destructive" onClick={cancelExport}>
              {t("security:accessLogs.export.cancelExport")}
            </Button>
          ) : (
            <>
              <Button variant="outline" onClick={handleClose}>
                {t("security:accessLogs.common.close")}
              </Button>
              {progress.status !== EXPORT_STATUS.SUCCESS && (
                <Button
                  onClick={startExport}
                  disabled={!query.fromDate || !query.toDate}
                  className="gap-2"
                >
                  <FileDown className="size-4" />
                  {progress.status === EXPORT_STATUS.ERROR
                    ? t("security:accessLogs.common.retry")
                    : t("security:accessLogs.export.confirmDownload")}
                </Button>
              )}
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
