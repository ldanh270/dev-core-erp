import { StatusPill } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  INTERVIEW_FORMAT,
  INTERVIEW_FORMAT_LABELS,
  INTERVIEW_RESULT,
  INTERVIEW_RESULT_LABELS,
  INTERVIEW_ROUND_STATUS,
} from "@/config/entities/recruitment.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { routerNavigate } from "@/lib/router-navigator"
import { cn } from "@/lib/utils"
import type { IInterviewRound } from "@/types/recruitment.types"

import { format } from "date-fns"
import { ArrowUpRight, Calendar as CalendarIcon, MapPin, Star, Video } from "lucide-react"

export interface IMyInterviewCardProps {
  interview: IInterviewRound
  onFeedback: () => void
}

/**
 * Pure UI presenter rendering an interviewer's assigned round card
 * with candidate details, interview format badges, result pill, and feedback trigger.
 */
export function MyInterviewCard({ interview, onFeedback }: IMyInterviewCardProps) {
  const { t } = useLocale()
  const candidate = interview.application?.candidate
  const formatLabels = new Map(Object.entries(INTERVIEW_FORMAT_LABELS))
  const resultLabels = new Map(Object.entries(INTERVIEW_RESULT_LABELS))

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border/60 bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-4">
        <div className="flex size-12 items-center justify-center rounded-full border border-border/50 bg-primary/10 text-lg font-bold text-primary overflow-hidden shrink-0 shadow-2xs">
          {candidate?.avatarUrl ? (
            <img
              src={candidate.avatarUrl}
              alt={candidate.fullName ?? t("recruitment:interviewsOffers.common.candidateFallback")}
              className="size-full object-cover"
            />
          ) : (
            (candidate?.fullName?.charAt(0).toUpperCase() ?? "U")
          )}
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h4 className={cn(TYPOGRAPHY.BOARD_CARD_TITLE, "text-base")}>
              {candidate?.fullName ||
                t("recruitment:interviewsOffers.myInterviews.card.candidateFallback")}
            </h4>
            <Badge
              variant="outline"
              className="rounded-full bg-primary/10 text-primary border-primary/20 font-bold text-xs"
            >
              {t("recruitment:interviewsOffers.myInterviews.card.roundBadge", {
                round: interview.roundNumber,
                title: interview.title,
              })}
            </Badge>
          </div>
          <p className="text-xs font-semibold text-muted-foreground">
            {t("recruitment:interviewsOffers.myInterviews.card.requisitionLabel")}{" "}
            <span className="text-foreground">
              {interview.application?.requisition?.title || "N/A"}
            </span>
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground">
            <div className="flex items-center gap-1.5 rounded-full bg-secondary/50 px-3 py-1 text-foreground font-semibold">
              <CalendarIcon className="size-3.5 text-primary" />
              <span className="font-mono">
                {interview.scheduledAt
                  ? format(new Date(interview.scheduledAt), "HH:mm, dd/MM/yyyy")
                  : t("recruitment:interviewsOffers.myInterviews.card.notScheduled")}
              </span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-secondary/50 px-3 py-1 text-foreground font-semibold">
              {interview.format === INTERVIEW_FORMAT.VIDEO_CALL ? (
                <Video className="size-3.5 text-info" />
              ) : (
                <MapPin className="size-3.5 text-success" />
              )}
              <span>{formatLabels.get(interview.format) ?? interview.format}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
        <StatusPill
          label={
            interview.status === INTERVIEW_ROUND_STATUS.COMPLETED
              ? (interview.result && resultLabels.get(interview.result)) ||
                t("recruitment:interviewsOffers.myInterviews.card.statusDone")
              : interview.status === INTERVIEW_ROUND_STATUS.SCHEDULED
                ? t("recruitment:interviewsOffers.myInterviews.card.statusUpcoming")
                : interview.status === INTERVIEW_ROUND_STATUS.CANCELLED
                  ? t("recruitment:interviewsOffers.myInterviews.card.statusCancelled")
                  : t("recruitment:interviewsOffers.myInterviews.card.statusNotInterviewed")
          }
          variant={
            interview.result === INTERVIEW_RESULT.PASS
              ? "success"
              : interview.result === INTERVIEW_RESULT.FAIL ||
                  interview.status === INTERVIEW_ROUND_STATUS.CANCELLED ||
                  interview.status === INTERVIEW_ROUND_STATUS.NO_SHOW
                ? "danger"
                : interview.status === INTERVIEW_ROUND_STATUS.SCHEDULED
                  ? "info"
                  : "neutral"
          }
        />

        <div className="flex items-center gap-2">
          {interview.application?.id && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (interview.application?.id)
                  routerNavigate(`/recruitment/applications/${interview.application.id}`)
              }}
              className="h-8 rounded-full text-xs font-semibold border-border/80 hover:bg-secondary"
            >
              {t("recruitment:interviewsOffers.myInterviews.card.profileAction")}
              <ArrowUpRight className="ml-1 size-3.5" />
            </Button>
          )}

          <Button
            size="sm"
            onClick={onFeedback}
            className="h-8 rounded-full px-4 text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all duration-200 hover:-translate-y-0.5"
          >
            <Star className="mr-1.5 size-3.5 fill-current" />
            {interview.status === INTERVIEW_ROUND_STATUS.COMPLETED
              ? t("recruitment:interviewsOffers.myInterviews.card.viewFeedbackAction")
              : t("recruitment:interviewsOffers.myInterviews.card.evaluateNowAction")}
          </Button>
        </div>
      </div>
    </div>
  )
}
