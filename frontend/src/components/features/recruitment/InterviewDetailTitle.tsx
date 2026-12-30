import { StatusPill } from "@/components/common/StatusPill"
import { Badge } from "@/components/ui/badge"
import {
  INTERVIEW_RESULT_LABELS,
  INTERVIEW_RESULT_VARIANTS,
  INTERVIEW_TYPE_LABELS,
} from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IInterviewRound } from "@/types/recruitment.types"

import { Calendar } from "lucide-react"

/** Props contract for `InterviewDetailTitle`. */
export interface IInterviewDetailTitleProps {
  interview: IInterviewRound
}

/** Renders the standardized header title block for an interview detail drawer. */
export function InterviewDetailTitle({ interview }: IInterviewDetailTitleProps) {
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
        <Calendar className="size-5  text-primary shrink-0" />
        <span>{t("recruitment:interviewsOffers.interviewDetail.title")}</span>
      </div>
    </div>
  )
}
