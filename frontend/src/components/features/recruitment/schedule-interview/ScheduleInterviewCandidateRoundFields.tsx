import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { INTERVIEW_DEFAULT_STAGE_KEYS } from "@/hooks/recruitment/use-schedule-interview-dialog"
import { useLocale } from "@/hooks/use-locale"
import type { IKanbanApplication } from "@/types/recruitment.types"

import { Layers } from "lucide-react"

/** Props contract for `ScheduleInterviewCandidateRoundFields`. */
export interface IScheduleInterviewCandidateRoundFieldsProps {
  applications: IKanbanApplication[]
  applicationId: string
  onApplicationIdChange: (val: string) => void
  title: string
  onTitleChange: (val: string) => void
}

/**
 * Renders the candidate application selector and interview round selector
 * fields at the top of `ScheduleInterviewDialog`.
 *
 * @param props - Eligible applications, selected application ID, round title, and change handlers (`IScheduleInterviewCandidateRoundFieldsProps`).
 */
export function ScheduleInterviewCandidateRoundFields({
  applications,
  applicationId,
  onApplicationIdChange,
  title,
  onTitleChange,
}: IScheduleInterviewCandidateRoundFieldsProps) {
  const { t } = useLocale()

  return (
    <>
      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-foreground">
          {t("recruitment:interviewsOffers.scheduleDialog.candidateLabel")}
        </Label>
        <Select value={applicationId} onValueChange={onApplicationIdChange}>
          <SelectTrigger className="h-10 rounded-full border-border/70 bg-background text-xs font-semibold hover:border-primary/50 transition-colors">
            <SelectValue
              placeholder={t("recruitment:interviewsOffers.scheduleDialog.candidatePlaceholder")}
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
        <Select value={title} onValueChange={onTitleChange}>
          <SelectTrigger className="h-10 rounded-full border-border/70 bg-background text-xs font-semibold hover:border-primary/50 transition-colors">
            <SelectValue
              placeholder={t("recruitment:interviewsOffers.scheduleDialog.roundPlaceholder")}
            />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-border bg-popover shadow-lg">
            {INTERVIEW_DEFAULT_STAGE_KEYS.map((stage) => {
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
    </>
  )
}
