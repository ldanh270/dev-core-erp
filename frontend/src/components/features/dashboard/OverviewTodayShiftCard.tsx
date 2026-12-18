import { OverviewCollapsibleCard } from "@/components/features/dashboard/OverviewCollapsibleCard"
import { Button } from "@/components/ui/button"
import { ATTENDANCE_MESSAGES } from "@/config/messages/attendance.message"
import { useVirtualScanner } from "@/hooks/attendance/use-virtual-scanner"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import { formatHours } from "@/utils/attendance/format-hours"

import { Fingerprint, Loader2, Plus } from "lucide-react"

/** Props accepted by `OverviewTodayShiftCard`. */
export interface IOverviewTodayShiftCardProps {
  onCreateApplication: () => void
}

function formatClockTime(iso: string | null | undefined, locale: string): string {
  if (!iso) return "--:--"
  return new Date(iso).toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
}

/**
 * Displays today's shift summary, live check-in/check-out status, worked-hours progress,
 * quick virtual scan action, and quick request creation — backed by `useVirtualScanner`.
 */
export function OverviewTodayShiftCard({ onCreateApplication }: IOverviewTodayShiftCardProps) {
  const { t, locale } = useLocale()
  const {
    currentTime,
    locating,
    isProcessing,
    nextActionLabel,
    todayShift,
    todayRecord,
    canScan,
    scanDisabledLabel,
    handleScan,
  } = useVirtualScanner()

  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"
  const formattedDate = currentTime.toLocaleDateString(dateLocale, {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })

  const cardTitle = todayShift
    ? t("common:overview.todayShiftTitle", { date: formattedDate, shift: todayShift.name })
    : t("common:overview.todayNoShiftTitle", { date: formattedDate })

  const checkInTime = formatClockTime(todayRecord?.checkInAt, dateLocale)
  const checkOutTime = formatClockTime(todayRecord?.checkOutAt, dateLocale)
  const workedMinutes = todayRecord?.totalWorkMinutes ?? 0
  const targetMinutes = 8 * 60
  const progressPercent = Math.min(100, Math.round((workedMinutes / targetMinutes) * 100))

  return (
    <OverviewCollapsibleCard title={cardTitle}>
      <div className="space-y-2.5">
        <div className="rounded-lg border border-border/60 bg-muted/40 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-foreground">
              {t("common:overview.checkInTitle")}
            </span>
            <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
              {checkInTime}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {todayRecord?.checkInAt
              ? t("common:overview.checkedInHint")
              : t("common:overview.notCheckedInHint")}
          </p>
        </div>

        <div className="rounded-lg border border-border/60 bg-muted/40 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-foreground">
              {t("common:overview.checkOutTitle")}
            </span>
            <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
              {checkOutTime}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {todayRecord?.checkOutAt
              ? t("common:overview.checkedOutHint")
              : t("common:overview.notCheckedOutHint")}
          </p>
        </div>

        <div className="rounded-lg border border-border/60 bg-muted/40 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-foreground">
              {t("common:overview.workedHoursTitle")}
            </span>
            <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
              {formatHours(workedMinutes)}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button
            type="button"
            size="sm"
            onClick={handleScan}
            disabled={isProcessing || locating || !canScan}
            className="h-9 gap-1.5 font-semibold"
          >
            {isProcessing ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Fingerprint className="size-4" />
            )}
            <span className="truncate">
              {isProcessing
                ? ATTENDANCE_MESSAGES.SCANNER.PROCESSING(nextActionLabel)
                : (scanDisabledLabel ?? nextActionLabel)}
            </span>
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onCreateApplication}
            className="h-9 gap-1.5 font-medium"
          >
            <Plus className="size-4" />
            <span className="truncate">{t("common:overview.createApplication")}</span>
          </Button>
        </div>
      </div>
    </OverviewCollapsibleCard>
  )
}
