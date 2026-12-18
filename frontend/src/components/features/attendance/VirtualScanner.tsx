import { PageCard } from "@/components/common"
import { Button } from "@/components/ui/button"
import { ATTENDANCE_MESSAGES } from "@/config/messages/attendance.message"
import { useVirtualScanner } from "@/hooks/attendance/use-virtual-scanner"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"

import { AlertCircle, CheckCircle2, Clock, Fingerprint, Loader2, MapPin } from "lucide-react"

interface IShiftInfoRowProps {
  label: string
  value: string
  strong?: boolean
}

function ShiftInfoRow({ label, value, strong = false }: IShiftInfoRowProps) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span
        className={[
          "min-w-0 truncate text-right leading-5 text-foreground",
          strong ? "font-semibold" : "font-medium",
        ].join(" ")}
        title={value}
      >
        {value}
      </span>
    </div>
  )
}

export function VirtualScanner() {
  const { locale } = useLocale()
  const {
    user,
    currentTime,
    location,
    locating,
    isProcessing,
    nextActionLabel,
    todayShift,
    canScan,
    scanDisabledLabel,
    isShiftLoading,
    handleScan,
  } = useVirtualScanner()

  const timeLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  return (
    <PageCard
      padding="sm"
      className="flex w-full flex-col justify-between gap-4 shadow-xs lg:h-full"
    >
      <div className="flex flex-col items-center">
        <div className="mb-3 rounded-full bg-primary/10 p-3">
          <Fingerprint className="size-9 text-primary" />
        </div>

        <h2 className="text-lg font-bold tracking-tight">{ATTENDANCE_MESSAGES.SCANNER.TITLE}</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">{user?.fullName}</p>

        <div className="mt-4 flex items-center gap-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
          <Clock className="size-5 text-muted-foreground" />
          {currentTime.toLocaleTimeString(timeLocale, {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })}
        </div>

        <div className="mt-4 w-full rounded-lg border border-border bg-muted/40 p-3.5 text-left">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-foreground">
              {ATTENDANCE_MESSAGES.SCANNER.TODAY_SHIFT}
            </p>
            {isShiftLoading ? (
              <Loader2 className="size-4 animate-spin text-muted-foreground" />
            ) : null}
          </div>

          {todayShift ? (
            <div className="mt-3 space-y-2 text-xs">
              <ShiftInfoRow
                label={ATTENDANCE_MESSAGES.SCANNER.SHIFT_NAME}
                value={todayShift.name}
                strong
              />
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
              <div className="mt-2.5 flex items-start gap-2 rounded-md bg-background/80 px-2.5 py-2 text-muted-foreground">
                <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
                <span className="leading-4">{todayShift.gpsLabel}</span>
              </div>
            </div>
          ) : (
            <p className="mt-2.5 text-xs text-muted-foreground">
              {ATTENDANCE_MESSAGES.SCANNER.NO_SHIFT_TODAY}
            </p>
          )}
        </div>
      </div>

      <div className="w-full space-y-3">
        {/* The green success state intentionally hides raw coordinates; shift card owns geofence detail. */}
        {locating ? (
          <div className="flex items-center justify-center gap-2 rounded-full border border-warning/20 bg-warning/10 px-4 py-2 text-xs font-medium text-warning">
            <Loader2 className="size-4 animate-spin" />
            <span>{ATTENDANCE_MESSAGES.SCANNER.GEO_LOCATING}</span>
          </div>
        ) : location ? (
          <div className="flex items-center justify-center gap-2 rounded-full border border-success/20 bg-success/10 px-4 py-2 text-xs font-medium text-success">
            <CheckCircle2 className="size-4" />
            <span>{ATTENDANCE_MESSAGES.SCANNER.GEO_READY}</span>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 rounded-full border border-warning/20 bg-warning/10 px-3 py-2 text-xs text-warning">
            <AlertCircle className="size-3.5" />
            <span>{ATTENDANCE_MESSAGES.SCANNER.GEO_MISSING}</span>
          </div>
        )}

        <div className="border-t border-border pt-3">
          <Button
            size="lg"
            onClick={handleScan}
            disabled={isProcessing || locating || !canScan}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full font-semibold shadow-xs transition-all active:scale-[0.98]"
          >
            {isProcessing ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <Fingerprint className="size-5" />
            )}
            <span>
              {isProcessing
                ? ATTENDANCE_MESSAGES.SCANNER.PROCESSING(nextActionLabel)
                : (scanDisabledLabel ?? nextActionLabel)}
            </span>
          </Button>
        </div>

        {!location && !locating ? (
          <div className="flex items-start gap-2 rounded-lg border border-border/70 bg-muted/50 p-2.5 text-xs text-muted-foreground">
            <AlertCircle className="size-4 shrink-0 text-warning" />
            <p>{ATTENDANCE_MESSAGES.SCANNER.GEO_PERMISSION_HINT}</p>
          </div>
        ) : null}
      </div>
    </PageCard>
  )
}
