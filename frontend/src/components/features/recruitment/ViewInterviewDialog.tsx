import { AppDrawer } from "@/components/common/AppDrawer"
import { StatusPill } from "@/components/common/StatusPill"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  INTERVIEW_FORMAT_LABELS,
  INTERVIEW_RESULT_LABELS,
  INTERVIEW_RESULT_VARIANTS,
  INTERVIEW_TYPE_LABELS,
} from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { IInterviewRound } from "@/types/recruitment.types"

import { Calendar, Clock, MapPin, User, Video } from "lucide-react"

interface IViewInterviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  interview: IInterviewRound | null
}

/** Renders the standardized header title block for an interview detail drawer. */
export function InterviewDetailTitle({ interview }: { interview: IInterviewRound }) {
  const { t } = useLocale()
  const typeLabels = new Map(Object.entries(INTERVIEW_TYPE_LABELS))
  const resultLabels = new Map(Object.entries(INTERVIEW_RESULT_LABELS))
  const resultVariants = new Map(Object.entries(INTERVIEW_RESULT_VARIANTS))

  const typeDisplay = interview.interviewType
    ? (typeLabels.get(interview.interviewType) ?? interview.interviewType)
    : interview.title || t("recruitment:interviewsOffers.common.interviewFallback")

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline" className="rounded-control border-primary text-primary">
          {t("recruitment:interviewsOffers.interviewDetail.roundTypeBadge", {
            round: interview.roundNumber,
            type: typeDisplay,
          })}
        </Badge>
        {interview.result ? (
          <StatusPill
            label={resultLabels.get(interview.result) ?? interview.result}
            variant={resultVariants.get(interview.result) ?? "neutral"}
          />
        ) : (
          <StatusPill
            label={t("recruitment:interviewsOffers.interviewDetail.pendingStatus")}
            variant="warning"
          />
        )}
      </div>
      <div className="text-lg font-bold text-foreground flex items-center gap-2">
        <Calendar className="h-5 w-5 text-primary shrink-0" />
        <span>{t("recruitment:interviewsOffers.interviewDetail.title")}</span>
      </div>
    </div>
  )
}

/** Pure body content for the interview detail drawer (reusable inside `DataTablePage.detailDrawer`). */
export function InterviewDetailContent({ interview }: { interview: IInterviewRound }) {
  const { t, locale } = useLocale()
  const isVideo = interview.format === "VIDEO_CALL"
  const intlLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"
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
            <User className="h-4 w-4 text-primary" />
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
            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            <span>
              {interview.scheduledAt
                ? new Date(interview.scheduledAt).toLocaleString(intlLocale)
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
              <Video className="h-3.5 w-3.5 text-primary" />
            ) : (
              <MapPin className="h-3.5 w-3.5 text-primary" />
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

/** Standalone drawer wrapper for non-table views (e.g. card grid). */
export function ViewInterviewDialog({ open, onOpenChange, interview }: IViewInterviewDialogProps) {
  const { t } = useLocale()

  return !interview ? null : (
    <AppDrawer
      isOpen={open}
      onClose={() => {
        onOpenChange(false)
      }}
      title={<InterviewDetailTitle interview={interview} />}
      widthClassName="w-full sm:max-w-lg"
      contentClassName="p-modal-body"
      footerActions={
        <Button
          variant="outline"
          onClick={() => {
            onOpenChange(false)
          }}
        >
          {t("recruitment:interviewsOffers.common.close")}
        </Button>
      }
    >
      <InterviewDetailContent interview={interview} />
    </AppDrawer>
  )
}
