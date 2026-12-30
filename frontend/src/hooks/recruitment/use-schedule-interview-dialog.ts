import { INTERVIEW_FORMAT } from "@/config/entities/recruitment.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { useCreateInterview } from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { IKanbanApplication } from "@/types/recruitment.types"

import { useState } from "react"

/** Default interview stage presets and their localization keys. */
export const INTERVIEW_DEFAULT_STAGE_KEYS = [
  { id: "pv1", labelKey: "recruitment:interviewsOffers.scheduleDialog.defaultStages.round1" },
  { id: "pv2", labelKey: "recruitment:interviewsOffers.scheduleDialog.defaultStages.round2" },
  { id: "pv_hr", labelKey: "recruitment:interviewsOffers.scheduleDialog.defaultStages.hr" },
  {
    id: "pv_tech",
    labelKey: "recruitment:interviewsOffers.scheduleDialog.defaultStages.technical",
  },
] as const

/** Allowed interview round durations in minutes. */
export const INTERVIEW_DURATION_OPTIONS = [30, 45, 60, 90, 120] as const

/** Half-hour time slots selectable in the interview scheduler popover. */
export const INTERVIEW_TIME_OPTIONS = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
] as const

/** Input options for `useScheduleInterviewDialog`. */
export interface IUseScheduleInterviewDialogOptions {
  applications: IKanbanApplication[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: () => void
}

/**
 * Manages form state, lazy interviewer directory loading, reset-on-close,
 * and interview round creation for `ScheduleInterviewDialog`.
 *
 * @param options - Candidate application pool, dialog visibility, and lifecycle callbacks.
 * @returns Translation helper, locale string, controlled form fields, employees list, and handlers.
 */
export function useScheduleInterviewDialog({
  applications,
  open,
  onOpenChange,
  onCreated,
}: IUseScheduleInterviewDialogOptions) {
  const { t, locale } = useLocale()
  const intlLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  const [applicationId, setApplicationId] = useState("")
  const [title, setTitle] = useState("")
  const [format, setFormat] = useState<string>(INTERVIEW_FORMAT.VIDEO_CALL)
  const [scheduledAt, setScheduledAt] = useState("")
  const [durationMinutes, setDurationMinutes] = useState("60")
  const [interviewerId, setInterviewerId] = useState("")

  const { data: employeeData } = useEmployees({ limit: 200 }, { enabled: open })
  const createInterview = useCreateInterview()
  const employees = employeeData?.data ?? []

  const reset = () => {
    setApplicationId("")
    setTitle("")
    setFormat(INTERVIEW_FORMAT.VIDEO_CALL)
    setScheduledAt("")
    setDurationMinutes("60")
    setInterviewerId("")
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) reset()
    onOpenChange(nextOpen)
  }

  const handleSubmit = () => {
    const application = applications.find((item) => item.id === applicationId)
    if (!application || !scheduledAt || !interviewerId) return

    createInterview.mutate(
      {
        applicationId,
        title: title.trim(),
        roundNumber: (application.interviewRounds?.length ?? 0) + 1,
        format,
        scheduledAt:
          scheduledAt && !isNaN(new Date(scheduledAt).getTime())
            ? new Date(scheduledAt).toISOString()
            : new Date().toISOString(),
        durationMinutes: Number(durationMinutes),
        interviewerIds: [interviewerId],
      },
      {
        onSuccess: () => {
          onCreated()
          handleOpenChange(false)
        },
      },
    )
  }

  const canSubmit =
    Boolean(applicationId) &&
    Boolean(title.trim()) &&
    Boolean(scheduledAt) &&
    Boolean(interviewerId) &&
    !createInterview.isPending

  return {
    t,
    intlLocale,
    applicationId,
    setApplicationId,
    title,
    setTitle,
    format,
    setFormat,
    scheduledAt,
    setScheduledAt,
    durationMinutes,
    setDurationMinutes,
    interviewerId,
    setInterviewerId,
    employees,
    isPending: createInterview.isPending,
    canSubmit,
    handleOpenChange,
    handleSubmit,
  }
}
