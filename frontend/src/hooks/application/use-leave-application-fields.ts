import { LEAVE_SESSION, REGIME_TYPE } from "@/config/entities/attendance.config"
import type { IApplicationFormState } from "@/hooks/application/use-create-application-form"
import { useLeavePolicy, useMyLeaveBalance } from "@/hooks/leave/use-leave"
import { useLocale } from "@/hooks/use-locale"

import { useCallback, useMemo } from "react"

/** Parameters required by `useLeaveApplicationFields`. */
export interface IUseLeaveApplicationFieldsParams {
  form: IApplicationFormState
  set: <K extends keyof IApplicationFormState>(k: K, v: IApplicationFormState[K]) => void
  isStartDatePast: boolean
}

/** Validation or advisory banner shown when a leave request starts in the past. */
export interface ILeaveBackdateFeedback {
  isError: boolean
  text: string
}

/**
 * Derives leave duration estimates, backdate policy feedback, and remaining balance warnings
 * for `LeaveApplicationFields`, paired with typed field-update callbacks.
 *
 * @param params - Active application form state, setter, and past-start flag.
 * @returns Translation helper, balance/policy derivations, and field change handlers.
 */
export function useLeaveApplicationFields({
  form,
  set,
  isStartDatePast,
}: IUseLeaveApplicationFieldsParams) {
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

  const backdateFeedback = useMemo<ILeaveBackdateFeedback | null>(() => {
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

  const isCustomSession = isSingleDay && form.leaveSession === LEAVE_SESSION.CUSTOM
  const shouldShowBalanceBanner = Boolean(balance && form.leaveRegimeType === REGIME_TYPE.PAID)

  const handleRegimeChange = useCallback(
    (value: string) => {
      set("leaveRegimeType", value as typeof REGIME_TYPE.PAID | typeof REGIME_TYPE.UNPAID)
    },
    [set],
  )

  const handleSessionChange = useCallback(
    (value: string) => {
      set("leaveSession", value as IApplicationFormState["leaveSession"])
    },
    [set],
  )

  const handleStartDateChange = useCallback(
    (value: string | null) => {
      set("startDate", value || "")
    },
    [set],
  )

  const handleEndDateChange = useCallback(
    (value: string | null) => {
      set("endDate", value || "")
    },
    [set],
  )

  const handleReasonChange = useCallback(
    (value: string) => {
      set("reason", value)
    },
    [set],
  )

  const handleStartTimeChange = useCallback(
    (value: string) => {
      set("leaveStartTime", value)
    },
    [set],
  )

  const handleEndTimeChange = useCallback(
    (value: string) => {
      set("leaveEndTime", value)
    },
    [set],
  )

  const handleSwitchToUnpaid = useCallback(() => {
    set("leaveRegimeType", REGIME_TYPE.UNPAID)
  }, [set])

  const handleUploadSuccess = useCallback(
    (url: string) => {
      set("documentUrl", url)
    },
    [set],
  )

  return {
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
  }
}
