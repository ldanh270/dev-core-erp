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
import { useLeavePolicy, useMyLeaveBalance } from "@/hooks/leave/use-leave"
import { useLocale } from "@/hooks/use-locale"

import { useMemo } from "react"

/** Props accepted by `LeaveApplicationFields`. */
export interface ILeaveApplicationFieldsProps {
  form: IApplicationFormState
  set: <K extends keyof IApplicationFormState>(k: K, v: IApplicationFormState[K]) => void
  isStartDatePast: boolean
  isEndDateBeforeStart: boolean
}

/**
 * Unified leave request fields: Paid/Unpaid regime, Session scope (full day / morning / afternoon),
 * date range, live leave balance hint with switch-to-unpaid CTA, reason, and supporting file.
 */
export function LeaveApplicationFields({
  form,
  set,
  isStartDatePast,
  isEndDateBeforeStart,
}: ILeaveApplicationFieldsProps) {
  const { t } = useLocale()
  const targetYear = form.startDate ? Number(form.startDate.slice(0, 4)) || undefined : undefined
  const { data: balance } = useMyLeaveBalance(targetYear)
  const { data: policy } = useLeavePolicy()
  const isSingleDay = !form.endDate || form.endDate === form.startDate

  const estimatedDays = useMemo(() => {
    if (!form.startDate) return 0
    const start = new Date(`${form.startDate}T00:00:00Z`)
    const end = new Date(`${form.endDate || form.startDate}T00:00:00Z`)
    if (end < start) return 0
    if (isSingleDay) {
      if (form.leaveSession === LEAVE_SESSION.FULL_DAY) return 1
      if (form.leaveSession === LEAVE_SESSION.CUSTOM) {
        const [sh = 8, sm = 0] = form.leaveStartTime.split(":").map(Number)
        const [eh = 12, em = 0] = form.leaveEndTime.split(":").map(Number)
        const mins = Math.max(0, eh * 60 + em - (sh * 60 + sm))
        return Math.round(Math.min(1, mins / 480) * 100) / 100
      }
      return 0.5
    }
    let count = 0
    const cursor = new Date(start)
    while (cursor <= end) {
      const dow = cursor.getUTCDay()
      if (dow !== 0 && dow !== 6) count += 1
      cursor.setUTCDate(cursor.getUTCDate() + 1)
    }
    return count
  }, [
    form.startDate,
    form.endDate,
    form.leaveSession,
    form.leaveStartTime,
    form.leaveEndTime,
    isSingleDay,
  ])

  const backdateFeedback = useMemo(() => {
    if (!isStartDatePast || !form.startDate) return null
    const todayMidnight = new Date()
    todayMidnight.setHours(0, 0, 0, 0)
    const startLocal = new Date(`${form.startDate}T00:00:00`)
    const daysPast = Math.floor((todayMidnight.getTime() - startLocal.getTime()) / 86_400_000)
    if (daysPast <= 0) return null
    if (policy && !policy.allowBackdatedLeave) {
      return { isError: true, text: t("leave:backdate.notAllowed") }
    }
    if (policy && daysPast > policy.maxBackdateDays) {
      return {
        isError: true,
        text: t("leave:backdate.exceeded", { max: policy.maxBackdateDays }),
      }
    }
    if (policy?.allowBackdatedLeave) {
      return {
        isError: false,
        text: t("leave:backdate.withinLimit", { max: policy.maxBackdateDays }),
      }
    }
    return null
  }, [isStartDatePast, form.startDate, policy, t])

  const isLowBalance =
    form.leaveRegimeType === REGIME_TYPE.PAID &&
    balance !== undefined &&
    (balance.remainingDays <= 0 || estimatedDays > balance.remainingDays)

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
              <Select
                value={form.leaveRegimeType}
                onValueChange={(value) => {
                  set(
                    "leaveRegimeType",
                    value as typeof REGIME_TYPE.PAID | typeof REGIME_TYPE.UNPAID,
                  )
                }}
              >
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
                onValueChange={(value) => {
                  set("leaveSession", value as IApplicationFormState["leaveSession"])
                }}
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
                  onChange={(val) => {
                    set("startDate", val || "")
                  }}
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
                  onChange={(val) => {
                    set("endDate", val || "")
                  }}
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
                  set("reason", e.target.value)
                }}
                className="h-9 w-full rounded-full border border-input bg-background px-4 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        {isSingleDay && form.leaveSession === LEAVE_SESSION.CUSTOM ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-3 rounded-lg border border-border/60 bg-muted/20 px-3 py-2 text-xs">
            <label className="flex items-center gap-2 font-medium text-muted-foreground">
              <span>{t("leave:session.customStart")}:</span>
              <input
                type="time"
                value={form.leaveStartTime}
                onChange={(e) => {
                  set("leaveStartTime", e.target.value)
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
                  set("leaveEndTime", e.target.value)
                }}
                className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
              />
            </label>
          </div>
        ) : null}

        {balance && form.leaveRegimeType === REGIME_TYPE.PAID ? (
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
                  onClick={() => {
                    set("leaveRegimeType", REGIME_TYPE.UNPAID)
                  }}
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
        <ApplicationFileUploader
          onUploadSuccess={(url) => {
            set("documentUrl", url)
          }}
        />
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
