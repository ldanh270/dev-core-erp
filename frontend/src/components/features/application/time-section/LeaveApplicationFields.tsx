import { LEAVE_SESSION_OPTIONS } from "@/components/attendance/attendance-ui.meta"
import { DatePicker } from "@/components/common"
import { ApplicationFileUploader } from "@/components/features/application/ApplicationFileUploader"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { LEAVE_SESSION, REGIME_TYPE } from "@/config/entities/attendance.config"
import type { IApplicationFormState } from "@/hooks/application/use-create-application-form"
import { useLeaveApplicationFields } from "@/hooks/application/use-leave-application-fields"

/** Props accepted by `LeaveApplicationFields`. */
export interface ILeaveApplicationFieldsProps {
  form: IApplicationFormState
  set: <K extends keyof IApplicationFormState>(k: K, v: IApplicationFormState[K]) => void
  isStartDatePast: boolean
  isEndDateBeforeStart: boolean
}

/**
 * Renders unified leave request inputs: paid/unpaid regime, session scope, date range,
 * remaining balance alert with unpaid fallback CTA, reason, and supporting file attachment.
 * UI only; balance queries, duration estimates, and backdate checks live in `useLeaveApplicationFields`.
 *
 * @param props - Controlled application form state, setter, and date validation flags.
 */
export function LeaveApplicationFields({
  form,
  set,
  isStartDatePast,
  isEndDateBeforeStart,
}: ILeaveApplicationFieldsProps) {
  const {
    t,
    balance,
    isSingleDay,
    isCustomSession,
    backdateFeedback,
    isLowBalance,
    shouldShowBalanceBanner,
    handleRegimeChange,
    handleSessionChange,
    handleStartDateChange,
    handleEndDateChange,
    handleReasonChange,
    handleStartTimeChange,
    handleEndTimeChange,
    handleSwitchToUnpaid,
    handleUploadSuccess,
  } = useLeaveApplicationFields({ form, set, isStartDatePast })

  return (
    <>
      <div className="mb-4">
        <h4 className="mb-3 text-sm font-bold text-foreground">
          {t("application:createPage.timeSection.leaveFields.heading")}
        </h4>
        <div className="overflow-hidden rounded-md border border-border bg-background">
          <div className="grid grid-cols-[180px_160px_330px_1fr] border-b border-border bg-muted/30">
            <div className="flex items-center px-4 py-3 text-xs font-medium text-muted-foreground">
              {t("leave:regime.label")}
            </div>
            <div className="flex items-center px-4 py-3 text-xs font-medium text-muted-foreground">
              {t("leave:session.label")}
            </div>
            <div className="flex items-center px-4 py-3 text-xs font-medium text-muted-foreground">
              {t("application:createPage.timeSection.leaveFields.timeRangeCol")}
            </div>
            <div className="flex items-center px-4 py-3 text-xs font-medium text-muted-foreground">
              {t("application:createPage.timeSection.leaveFields.reasonCol")}
            </div>
          </div>
          <div className="grid grid-cols-[180px_160px_330px_1fr]">
            <div className="border-r border-border p-3">
              <Select value={form.leaveRegimeType} onValueChange={handleRegimeChange}>
                <SelectTrigger className="h-9 rounded-full bg-background px-3 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={REGIME_TYPE.PAID}>{t("leave:regime.paidShort")}</SelectItem>
                  <SelectItem value={REGIME_TYPE.UNPAID}>
                    {t("leave:regime.unpaidShort")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="border-r border-border p-3">
              <Select
                value={isSingleDay ? form.leaveSession : LEAVE_SESSION.FULL_DAY}
                disabled={!isSingleDay}
                onValueChange={handleSessionChange}
              >
                <SelectTrigger className="h-9 rounded-full bg-background px-3 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEAVE_SESSION_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col justify-center gap-1 border-r border-border p-3">
              <div className="flex items-center gap-2">
                <DatePicker
                  value={form.startDate || null}
                  onChange={handleStartDateChange}
                  placeholder={t(
                    "application:createPage.timeSection.leaveFields.fromDatePlaceholder",
                  )}
                  size="sm"
                  triggerClassName="w-34"
                />
                <span className="text-muted-foreground/70">-</span>
                <DatePicker
                  value={form.endDate || null}
                  minDate={form.startDate}
                  onChange={handleEndDateChange}
                  placeholder={t(
                    "application:createPage.timeSection.leaveFields.toDatePlaceholder",
                  )}
                  size="sm"
                  triggerClassName="w-34"
                />
              </div>
              {backdateFeedback && (
                <span
                  className={
                    backdateFeedback.isError
                      ? "text-xs text-destructive"
                      : "text-xs text-muted-foreground"
                  }
                >
                  {backdateFeedback.text}
                </span>
              )}
              {isEndDateBeforeStart && (
                <span className="text-xs text-destructive">
                  {t("application:createPage.timeSection.leaveFields.endBeforeStartShortError")}
                </span>
              )}
            </div>
            <div className="flex items-center p-3">
              <input
                type="text"
                placeholder={t("application:createPage.timeSection.leaveFields.reasonPlaceholder")}
                value={form.reason}
                onChange={(e) => {
                  handleReasonChange(e.target.value)
                }}
                className="h-9 w-full rounded-full border border-input bg-background px-4 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        {isCustomSession ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-3 rounded-lg border border-border/60 bg-muted/20 px-3 py-2 text-xs">
            <label className="flex items-center gap-2 font-medium text-muted-foreground">
              <span>{t("leave:session.customStart")}:</span>
              <input
                type="time"
                value={form.leaveStartTime}
                onChange={(e) => {
                  handleStartTimeChange(e.target.value)
                }}
                className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
              />
            </label>
            <label className="flex items-center gap-2 font-medium text-muted-foreground">
              <span>{t("leave:session.customEnd")}:</span>
              <input
                type="time"
                value={form.leaveEndTime}
                onChange={(e) => {
                  handleEndTimeChange(e.target.value)
                }}
                className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
              />
            </label>
          </div>
        ) : null}

        {shouldShowBalanceBanner && balance ? (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-xs">
            <span className="text-muted-foreground">
              {t("leave:balance.remaining")}:{" "}
              <strong className={isLowBalance ? "text-destructive" : "text-foreground"}>
                {t("leave:balance.daysUnit", { count: balance.remainingDays })}
              </strong>
            </span>
            {isLowBalance ? (
              <div className="flex items-center gap-2">
                <span className="text-warning">
                  {t("leave:balance.insufficientPrompt", { remaining: balance.remainingDays })}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  onClick={handleSwitchToUnpaid}
                >
                  {t("leave:balance.switchToUnpaid")}
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="mt-4">
        <label className="mb-2 flex items-center gap-1 text-xs font-medium text-foreground">
          {t("application:createPage.timeSection.leaveFields.evidenceLabel")}
          <span className="font-normal text-muted-foreground">
            {t("application:createPage.timeSection.leaveFields.evidenceFormatHint")}
          </span>
        </label>
        <ApplicationFileUploader onUploadSuccess={handleUploadSuccess} />
        {form.documentUrl && (
          <div className="mt-2 flex items-center gap-1 text-xs font-medium text-primary">
            {t("application:createPage.timeSection.leaveFields.uploadedPrefix")}{" "}
            <a
              href={form.documentUrl}
              target="_blank"
              rel="noreferrer"
              className="underline transition-colors hover:text-primary/80"
            >
              {t("application:createPage.timeSection.leaveFields.viewDocument")}
            </a>
          </div>
        )}
      </div>
    </>
  )
}
