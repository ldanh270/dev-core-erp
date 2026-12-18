import { DatePicker } from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { INTERVIEW_FORMAT } from "@/config/entities/recruitment.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { useCreateInterview } from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { IKanbanApplication } from "@/types/recruitment.types"

import { useState } from "react"

import {
  Calendar,
  CalendarClock,
  Clock,
  Layers,
  MapPin,
  Phone,
  UserCheck,
  Video,
} from "lucide-react"

const DEFAULT_APP_STAGE_KEYS = [
  { id: "pv1", labelKey: "recruitment:interviewsOffers.scheduleDialog.defaultStages.round1" },
  { id: "pv2", labelKey: "recruitment:interviewsOffers.scheduleDialog.defaultStages.round2" },
  { id: "pv_hr", labelKey: "recruitment:interviewsOffers.scheduleDialog.defaultStages.hr" },
  {
    id: "pv_tech",
    labelKey: "recruitment:interviewsOffers.scheduleDialog.defaultStages.technical",
  },
] as const

const DURATION_OPTIONS = [30, 45, 60, 90, 120] as const

const TIME_OPTIONS = [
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
]

/**
 * Props for {@link ScheduleInterviewTimingFields} component.
 */
interface IScheduleInterviewTimingFieldsProps {
  /** Interview format mode (video call, in-person, phone). */
  format: string
  /** Callback fired when interview format changes. */
  setFormat: (val: string) => void
  /** Total estimated duration in minutes. */
  durationMinutes: string
  /** Callback fired when duration selection changes. */
  setDurationMinutes: (val: string) => void
  /** ISO datetime string of scheduled interview slot. */
  scheduledAt: string
  /** Callback fired when scheduled datetime changes. */
  setScheduledAt: (val: string) => void
}

/**
 * Presenter sub-component rendering format, duration, and date-time selection controls.
 */
function ScheduleInterviewTimingFields({
  format,
  setFormat,
  durationMinutes,
  setDurationMinutes,
  scheduledAt,
  setScheduledAt,
}: IScheduleInterviewTimingFieldsProps) {
  const { t, locale } = useLocale()
  const intlLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-foreground flex items-center gap-1">
          <Video className="size-3 text-blue-500" />
          <span>{t("recruitment:interviewsOffers.scheduleDialog.formatLabel")}</span>
        </Label>
        <Select value={format} onValueChange={setFormat}>
          <SelectTrigger className="h-10 rounded-full border-border/70 bg-background text-xs font-semibold hover:border-primary/50 transition-colors">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-border bg-popover shadow-lg">
            <SelectItem
              value={INTERVIEW_FORMAT.VIDEO_CALL}
              className="text-xs font-medium py-1.5 rounded-xl cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <Video className="size-3 text-blue-500" />
                <span>{t("recruitment:interviewsOffers.scheduleDialog.formats.online")}</span>
              </div>
            </SelectItem>
            <SelectItem
              value={INTERVIEW_FORMAT.IN_PERSON}
              className="text-xs font-medium py-1.5 rounded-xl cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <MapPin className="size-3 text-emerald-500" />
                <span>{t("recruitment:interviewsOffers.scheduleDialog.formats.inPerson")}</span>
              </div>
            </SelectItem>
            <SelectItem
              value={INTERVIEW_FORMAT.PHONE}
              className="text-xs font-medium py-1.5 rounded-xl cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <Phone className="size-3 text-purple-500" />
                <span>{t("recruitment:interviewsOffers.scheduleDialog.formats.phone")}</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-foreground flex items-center gap-1">
          <Clock className="size-3 text-amber-500" />
          <span>{t("recruitment:interviewsOffers.scheduleDialog.durationLabel")}</span>
        </Label>
        <Select value={String(durationMinutes)} onValueChange={setDurationMinutes}>
          <SelectTrigger className="h-10 rounded-full border-border/70 bg-background text-xs font-semibold hover:border-primary/50 transition-colors">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-border bg-popover shadow-lg">
            {DURATION_OPTIONS.map((minutes) => (
              <SelectItem key={minutes} value={String(minutes)} className="text-xs font-medium">
                {t("recruitment:interviewsOffers.common.durationMinutes", { minutes })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-foreground flex items-center gap-1">
          <CalendarClock className="size-3 text-emerald-500" />
          <span>{t("recruitment:interviewsOffers.scheduleDialog.timeLabel")}</span>
        </Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full justify-start rounded-2xl border border-border/70 bg-background px-3 text-xs font-semibold hover:border-primary/50 transition-colors shadow-2xs"
            >
              <Calendar className="mr-1.5 size-3.5 text-emerald-500 shrink-0" />
              <span className="truncate">
                {scheduledAt
                  ? new Date(scheduledAt).toLocaleString(intlLocale, {
                      dateStyle: "short",
                      timeStyle: "short",
                    })
                  : t("recruitment:interviewsOffers.scheduleDialog.selectDateTimePlaceholder")}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-64 p-3 rounded-2xl space-y-3 bg-popover border border-border shadow-xl"
          >
            <div className="space-y-1">
              <Label className="text-[11px] font-bold text-muted-foreground">
                {t("recruitment:interviewsOffers.scheduleDialog.selectDateLabel")}
              </Label>
              <DatePicker
                value={scheduledAt ? scheduledAt.split("T")[0] : null}
                onChange={(val) => {
                  const timeVal = scheduledAt.split("T")[1] || "09:00"
                  setScheduledAt(val ? `${val}T${timeVal}` : "")
                }}
                size="sm"
                placeholder={t("recruitment:interviewsOffers.scheduleDialog.selectDatePlaceholder")}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px] font-bold text-muted-foreground">
                {t("recruitment:interviewsOffers.scheduleDialog.selectTimeLabel")}
              </Label>
              <Select
                value={scheduledAt.split("T")[1]?.substring(0, 5) || "09:00"}
                onValueChange={(timeVal) => {
                  const dateVal =
                    scheduledAt.split("T")[0] || new Date().toISOString().split("T")[0]
                  setScheduledAt(`${dateVal}T${timeVal}`)
                }}
              >
                <SelectTrigger className="h-9 rounded-full border-border/70 text-xs font-semibold">
                  <SelectValue
                    placeholder={t(
                      "recruitment:interviewsOffers.scheduleDialog.selectTimePlaceholder",
                    )}
                  />
                </SelectTrigger>
                <SelectContent className="max-h-48 rounded-xl">
                  {TIME_OPTIONS.map((timeOption) => (
                    <SelectItem key={timeOption} value={timeOption} className="text-xs font-medium">
                      {timeOption}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}

/**
 * Custom hook encapsulating state and mutation management for scheduling interview modal.
 */
function useScheduleInterviewForm({
  applications,
  open,
  onOpenChange,
  onCreated,
}: {
  applications: IKanbanApplication[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: () => void
}) {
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

  const close = (nextOpen: boolean) => {
    if (!nextOpen) reset()
    onOpenChange(nextOpen)
  }

  const submit = () => {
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
          close(false)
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
    close,
    submit,
  }
}

/**
 * Props for {@link ScheduleInterviewDialog} component.
 */
export interface IScheduleInterviewDialogProps {
  /** Candidate applications available for interview scheduling. */
  applications: IKanbanApplication[]
  /** Controlled open state of dialog modal. */
  open: boolean
  /** Callback fired when dialog open state transitions. */
  onOpenChange: (open: boolean) => void
  /** Callback fired after interview round is successfully scheduled. */
  onCreated: () => void
}

/**
 * Modal dialog enabling recruitment team to schedule an interview round
 * for candidate applications, configure time slots, format, and assign lead interviewers.
 */
export function ScheduleInterviewDialog({
  applications,
  open,
  onOpenChange,
  onCreated,
}: IScheduleInterviewDialogProps) {
  const { t } = useLocale()
  const {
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
    isPending,
    canSubmit,
    close,
    submit,
  } = useScheduleInterviewForm({ applications, open, onOpenChange, onCreated })

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-lg rounded-3xl border border-border/80 bg-card p-6 shadow-xl backdrop-blur-md">
        <DialogHeader className="border-b border-border/40 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-2xs">
              <CalendarClock className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-foreground">
                {t("recruitment:interviewsOffers.scheduleDialog.title")}
              </DialogTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t("recruitment:interviewsOffers.scheduleDialog.subtitle")}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-3">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-foreground">
              {t("recruitment:interviewsOffers.scheduleDialog.candidateLabel")}
            </Label>
            <Select value={applicationId} onValueChange={setApplicationId}>
              <SelectTrigger className="h-10 rounded-full border-border/70 bg-background text-xs font-semibold hover:border-primary/50 transition-colors">
                <SelectValue
                  placeholder={t(
                    "recruitment:interviewsOffers.scheduleDialog.candidatePlaceholder",
                  )}
                />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border bg-popover shadow-lg max-h-56">
                {applications.map((application) => (
                  <SelectItem
                    key={application.id}
                    value={application.id}
                    className="text-xs font-medium py-2 rounded-xl cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <div className="flex size-6 items-center justify-center rounded-full bg-primary/15 text-primary text-[10px] font-bold">
                        {application.candidate.fullName.charAt(0)}
                      </div>
                      <span className="font-semibold">{application.candidate.fullName}</span>
                      <span className="text-muted-foreground text-[10px]">
                        ({application.candidate.email})
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <Layers className="size-3.5 text-primary" />
              <span>{t("recruitment:interviewsOffers.scheduleDialog.roundLabel")}</span>
            </Label>
            <Select value={title} onValueChange={setTitle}>
              <SelectTrigger className="h-10 rounded-full border-border/70 bg-background text-xs font-semibold hover:border-primary/50 transition-colors">
                <SelectValue
                  placeholder={t("recruitment:interviewsOffers.scheduleDialog.roundPlaceholder")}
                />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border bg-popover shadow-lg">
                {DEFAULT_APP_STAGE_KEYS.map((stage) => {
                  const stageName = t(stage.labelKey)
                  return (
                    <SelectItem
                      key={stage.id}
                      value={stageName}
                      className="text-xs font-medium py-2 rounded-xl cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-primary" />
                        <span className="font-semibold">{stageName}</span>
                      </div>
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>

          <ScheduleInterviewTimingFields
            format={format}
            setFormat={setFormat}
            durationMinutes={durationMinutes}
            setDurationMinutes={setDurationMinutes}
            scheduledAt={scheduledAt}
            setScheduledAt={setScheduledAt}
          />

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <UserCheck className="size-3.5 text-purple-500" />
              <span>{t("recruitment:interviewsOffers.scheduleDialog.interviewerLabel")}</span>
            </Label>
            <Select value={interviewerId} onValueChange={setInterviewerId}>
              <SelectTrigger className="h-10 rounded-full border-border/70 bg-background text-xs font-semibold hover:border-primary/50 transition-colors">
                <SelectValue
                  placeholder={t(
                    "recruitment:interviewsOffers.scheduleDialog.interviewerPlaceholder",
                  )}
                />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border bg-popover shadow-lg max-h-56">
                {employees.map((employee) => (
                  <SelectItem
                    key={employee.id}
                    value={employee.id}
                    className="text-xs font-medium py-2 rounded-xl cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex size-6 items-center justify-center rounded-full bg-primary/15 text-primary text-[10px] font-bold">
                        {employee.fullName.charAt(0)}
                      </div>
                      <span className="font-semibold text-foreground">{employee.fullName}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="border-t border-border/40 pt-4 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              close(false)
            }}
            className="h-9 rounded-full px-5 text-xs font-bold border-border/80 hover:bg-secondary"
          >
            {t("recruitment:interviewsOffers.common.cancel")}
          </Button>
          <Button
            type="button"
            onClick={submit}
            disabled={!canSubmit}
            className="h-9 rounded-full px-6 text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all duration-200 hover:-translate-y-0.5"
          >
            {isPending
              ? t("recruitment:interviewsOffers.common.creating")
              : t("recruitment:interviewsOffers.scheduleDialog.confirmAction")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
