import { ScheduleInterviewCandidateRoundFields } from "@/components/features/recruitment/schedule-interview/ScheduleInterviewCandidateRoundFields"
import { ScheduleInterviewInterviewerField } from "@/components/features/recruitment/schedule-interview/ScheduleInterviewInterviewerField"
import { ScheduleInterviewTimingFields } from "@/components/features/recruitment/schedule-interview/ScheduleInterviewTimingFields"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useScheduleInterviewDialog } from "@/hooks/recruitment/use-schedule-interview-dialog"
import type { IKanbanApplication } from "@/types/recruitment.types"

import { CalendarClock } from "lucide-react"

/** Props contract for `ScheduleInterviewDialog`. */
export interface IScheduleInterviewDialogProps {
  applications: IKanbanApplication[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: () => void
}

/**
 * Renders the modal dialog for scheduling a candidate interview round, composing
 * participant, timing, and interviewer field sections. State and mutations live in `useScheduleInterviewDialog`.
 *
 * @param props - Eligible applications, dialog open state, and creation callbacks (`IScheduleInterviewDialogProps`).
 */
export function ScheduleInterviewDialog(props: IScheduleInterviewDialogProps) {
  const { applications, open } = props
  const {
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
    isPending,
    canSubmit,
    handleOpenChange,
    handleSubmit,
  } = useScheduleInterviewDialog(props)

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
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
          <ScheduleInterviewCandidateRoundFields
            applications={applications}
            applicationId={applicationId}
            onApplicationIdChange={setApplicationId}
            title={title}
            onTitleChange={setTitle}
          />

          <ScheduleInterviewTimingFields
            format={format}
            onFormatChange={setFormat}
            durationMinutes={durationMinutes}
            onDurationMinutesChange={setDurationMinutes}
            scheduledAt={scheduledAt}
            onScheduledAtChange={setScheduledAt}
            intlLocale={intlLocale}
          />

          <ScheduleInterviewInterviewerField
            employees={employees}
            interviewerId={interviewerId}
            onInterviewerIdChange={setInterviewerId}
          />
        </div>

        <DialogFooter className="border-t border-border/40 pt-4 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              handleOpenChange(false)
            }}
            className="h-9 rounded-full px-5 text-xs font-bold border-border/80 hover:bg-secondary"
          >
            {t("recruitment:interviewsOffers.common.cancel")}
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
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
