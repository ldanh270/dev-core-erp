import { PageCard, SectionHeader } from "@/components/common"
import { Button } from "@/components/ui/button"
import { ATTENDANCE_MESSAGES } from "@/config/messages/attendance.message"
import { useVirtualScanner } from "@/hooks/attendance/use-virtual-scanner"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import { formatHours } from "@/utils/attendance/format-hours"

import { AlertCircle, CheckCircle2, Clock, Fingerprint, Loader2, MapPin, Plus } from "lucide-react"

interface IShiftInfoRowProps {
  label: string
  value: string
}

function ShiftInfoRow({ label, value }: IShiftInfoRowProps) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-xs">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="min-w-0 truncate text-right font-medium text-foreground" title={value}>
        {value}
      </span>
    </div>
  )
}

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
 * Native ERP card displaying today's live clock, shift window, check-in/out status,
 * worked-hours progress, and quick scan/request actions via `useVirtualScanner`.
 */
export function OverviewTodayShiftCard({ onCreateApplication }: IOverviewTodayShiftCardProps) {
  const { t, locale } = useLocale()
  const {
    currentTime,
    location,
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

  const checkInTime = formatClockTime(todayRecord?.checkInAt, dateLocale)
  const checkOutTime = formatClockTime(todayRecord?.checkOutAt, dateLocale)
  const workedMinutes = todayRecord?.totalWorkMinutes ?? 0
  const targetMinutes = 8 * 60
  const progressPercent = Math.min(100, Math.round((workedMinutes / targetMinutes) * 100))

  return (
    <PageCard padding="sm" className="flex h-full flex-col justify-between gap-4">
      <div className="space-y-3.5">
        <SectionHeader
          title={ATTENDANCE_MESSAGES.SCANNER.TODAY_SHIFT}
          action={
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 font-mono text-xs font-semibold text-foreground tabular-nums">
              <Clock className="size-3.5 text-primary" />
              {currentTime.toLocaleTimeString(dateLocale, {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </span>
          }
        />

        <div className="rounded-lg border border-border/60 bg-muted/30 px-3.5 py-2.5">
          <p className="text-xs font-medium text-muted-foreground">{formattedDate}</p>
          <p className="mt-0.5 truncate text-sm font-semibold text-foreground">
            {todayShift ? todayShift.name : ATTENDANCE_MESSAGES.SCANNER.NO_SHIFT_TODAY}
          </p>
          {todayShift ? (
            <div className="mt-2 space-y-1.5 border-t border-border/50 pt-2">
              <ShiftInfoRow
                label={ATTENDANCE_MESSAGES.SCANNER.WORK_WINDOW}
                value={todayShift.workWindow}
              />
              <ShiftInfoRow
                label={ATTENDANCE_MESSAGES.SCANNER.CHECK_IN_WINDOW}
                value={todayShift.checkInWindow}
              />
              <ShiftInfoRow
                label={ATTENDANCE_MESSAGES.SCANNER.CHECK_OUT_WINDOW}
                value={todayShift.checkOutWindow}
              />
              <p className="flex items-center gap-1.5 pt-0.5 text-xs text-muted-foreground">
                <MapPin className="size-3.5 shrink-0 text-primary" />
                <span className="truncate">{todayShift.gpsLabel}</span>
              </p>
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg border border-border/60 bg-background p-2">
            <p className="text-[11px] font-medium text-muted-foreground">
              {t("common:overview.checkInTitle")}
            </p>
            <p className="mt-0.5 font-mono text-sm font-bold text-foreground tabular-nums">
              {checkInTime}
            </p>
          </div>
          <div className="rounded-lg border border-border/60 bg-background p-2">
            <p className="text-[11px] font-medium text-muted-foreground">
              {t("common:overview.checkOutTitle")}
            </p>
            <p className="mt-0.5 font-mono text-sm font-bold text-foreground tabular-nums">
              {checkOutTime}
            </p>
          </div>
          <div className="rounded-lg border border-border/60 bg-background p-2">
            <p className="text-[11px] font-medium text-muted-foreground">
              {t("common:overview.workedHoursTitle")}
            </p>
            <p className="mt-0.5 font-mono text-sm font-bold text-primary tabular-nums">
              {formatHours(workedMinutes)}
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              {location ? (
                <>
                  <CheckCircle2 className="size-3.5 text-success" />
                  <span className="text-success">{ATTENDANCE_MESSAGES.SCANNER.GEO_READY}</span>
                </>
              ) : (
                <span>
                  {locating
                    ? ATTENDANCE_MESSAGES.SCANNER.GEO_LOCATING
                    : ATTENDANCE_MESSAGES.SCANNER.GEO_MISSING}
                </span>
              )}
            </span>
            <span className="font-mono font-medium tabular-nums">{progressPercent}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {!location && !locating ? (
            <div className="flex items-start gap-2 rounded-lg border border-border/70 bg-muted/40 p-2 text-xs text-muted-foreground">
              <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-warning" />
              <p>{ATTENDANCE_MESSAGES.SCANNER.GEO_PERMISSION_HINT}</p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-3">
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
    </PageCard>
  )
}
