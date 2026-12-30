import { INTERVIEW_FORMAT, INTERVIEW_FORMAT_LABELS } from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IInterviewRound } from "@/types/recruitment.types"
import { formatDateTime } from "@/utils/formatters"

import { Clock, MapPin, User, Video } from "lucide-react"

/** Props contract for `InterviewDetailContent`. */
export interface IInterviewDetailContentProps {
  interview: IInterviewRound
}

/** Pure body content for the interview detail drawer (reusable inside `DataTablePage.detailDrawer`). */
export function InterviewDetailContent({ interview }: IInterviewDetailContentProps) {
  const { t } = useLocale()
  const isVideo = interview.format === INTERVIEW_FORMAT.VIDEO_CALL
  const formatLabels = new Map(Object.entries(INTERVIEW_FORMAT_LABELS))

  return (
    <div className="grid gap-4 text-sm">
      {/* Candidate & Position */}
      <div className="rounded-lg bg-muted/30 p-4 border border-border space-y-3">
        <div>
          <span className="text-xs text-muted-foreground block font-medium">
            {t("recruitment:interviewsOffers.interviewDetail.candidateLabel")}
          </span>
          <div className="flex items-center gap-2 mt-0.5">
            <User className="size-4  text-primary" />
            <span className="text-sm font-semibold text-foreground">{interview.candidateName}</span>
          </div>
        </div>
        <div>
          <span className="text-xs text-muted-foreground block font-medium">
            {t("recruitment:interviewsOffers.interviewDetail.positionLabel")}
          </span>
          <span className="text-sm font-medium text-foreground">{interview.positionTitle}</span>
        </div>
      </div>

      {/* Time & Format */}
      <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted/20 p-3 border border-border">
        <div>
          <span className="text-xs text-muted-foreground block font-medium">
            {t("recruitment:interviewsOffers.interviewDetail.timeLabel")}
          </span>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground mt-0.5">
            <Clock className="size-3.5  text-muted-foreground" />
            <span>
              {interview.scheduledAt
                ? formatDateTime(interview.scheduledAt)
                : t("recruitment:interviewsOffers.interviewDetail.notScheduled")}
            </span>
          </div>
          {interview.durationMinutes && (
            <span className="text-[11px] text-muted-foreground block mt-0.5">
              {t("recruitment:interviewsOffers.interviewDetail.durationLabel", {
                minutes: interview.durationMinutes,
              })}
            </span>
          )}
        </div>
        <div>
          <span className="text-xs text-muted-foreground block font-medium">
            {t("recruitment:interviewsOffers.interviewDetail.formatLabel")}
          </span>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground mt-0.5">
            {isVideo ? (
              <Video className="size-3.5  text-primary" />
            ) : (
              <MapPin className="size-3.5  text-primary" />
            )}
            <span>{formatLabels.get(interview.format) ?? interview.format}</span>
          </div>
        </div>
      </div>

      {/* Location / Meeting Link */}
      {interview.location && (
        <div>
          <span className="text-xs text-muted-foreground block font-medium">
            {isVideo
              ? t("recruitment:interviewsOffers.interviewDetail.meetingLinkLabel")
              : t("recruitment:interviewsOffers.interviewDetail.locationLabel")}
          </span>
          {isVideo ? (
            <a
              href={interview.location}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-medium text-primary hover:underline break-all mt-0.5 inline-block"
            >
              {interview.location}
            </a>
          ) : (
            <p className="text-xs text-foreground mt-0.5">{interview.location}</p>
          )}
        </div>
      )}

      {/* Feedback / Notes */}
      {interview.notes && (
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground block font-medium">
            {t("recruitment:interviewsOffers.interviewDetail.notesLabel")}
          </span>
          <div className="rounded-lg bg-muted/20 p-3 border border-border text-xs text-foreground whitespace-pre-wrap">
            {interview.notes}
          </div>
        </div>
      )}
    </div>
  )
}
