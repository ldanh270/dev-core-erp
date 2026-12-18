import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import {
  INTERVIEW_RESULT,
  INTERVIEW_RESULT_LABELS,
  INTERVIEW_TYPE_LABELS,
} from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { IInterviewRound } from "@/types/recruitment.types"

import { type Locale, format, parseISO } from "date-fns"
import { enUS, vi } from "date-fns/locale"
import { Calendar, CheckCircle, Clock, MapPin, Minus, Users, Video, XCircle } from "lucide-react"

const RESULT_ICON_MAP = new Map<string, React.ReactNode>([
  [INTERVIEW_RESULT.PASS, <CheckCircle key="pass" className="h-4 w-4 text-emerald-500" />],
  [INTERVIEW_RESULT.FAIL, <XCircle key="fail" className="h-4 w-4 text-destructive" />],
  [INTERVIEW_RESULT.PENDING, <Minus key="pending" className="h-4 w-4 text-amber-500" />],
])

export interface IInterviewCardProps {
  interview: IInterviewRound
  onClick?: () => void
}

function formatDate(dateStr: string, dateLocale: Locale) {
  try {
    return format(parseISO(dateStr), "EEE, dd/MM", { locale: dateLocale })
  } catch {
    return dateStr
  }
}

function formatTime(dateStr: string) {
  try {
    return format(parseISO(dateStr), "HH:mm")
  } catch {
    return ""
  }
}

/**
 * Pure UI presenter displaying an interview round card with schedule times,
 * round number badges, format tags, and result status indicators.
 */
export function InterviewCard({ interview, onClick }: IInterviewCardProps) {
  const { t, locale } = useLocale()
  const isOnline = interview.format === "VIDEO_CALL"
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? enUS : vi
  const interviewTypeLabels = new Map(Object.entries(INTERVIEW_TYPE_LABELS))
  const interviewResultLabels = new Map(Object.entries(INTERVIEW_RESULT_LABELS))
  const interviewersCount = interview.interviewers?.length ?? 0

  return (
    <Card
      onClick={onClick}
      className="p-4 hover:shadow-md transition-shadow rounded-xl cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="rounded-full text-[10px]">
            {t("recruitment:interviewsOffers.common.round", { round: interview.roundNumber })}
          </Badge>
          <Badge variant="secondary" className="rounded-full text-[10px]">
            {interview.interviewType
              ? (interviewTypeLabels.get(interview.interviewType) ?? interview.interviewType)
              : interview.title || t("recruitment:interviewsOffers.common.interviewFallback")}
          </Badge>
        </div>
        <div className="flex items-center gap-1">
          {interview.result && RESULT_ICON_MAP.get(interview.result)}
          {interview.result && (
            <span className="text-xs text-muted-foreground font-medium">
              {interviewResultLabels.get(interview.result) ?? interview.result}
            </span>
          )}
        </div>
      </div>

      <p className="font-medium text-sm text-foreground mb-1">{interview.candidateName}</p>
      <p className="text-xs text-muted-foreground mb-3">{interview.positionTitle}</p>

      <div className="space-y-1.5 text-xs text-muted-foreground border-t border-border pt-3">
        {interview.scheduledAt && (
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5" />
            <span>{formatDate(interview.scheduledAt, dateLocale)}</span>
            <Clock className="h-3.5 w-3.5 ml-2" />
            <span>{formatTime(interview.scheduledAt)}</span>
            {interview.durationMinutes && (
              <span className="ml-1">
                {t("recruitment:interviewsOffers.common.durationMinutesParen", {
                  minutes: interview.durationMinutes,
                })}
              </span>
            )}
          </div>
        )}
        <div className="flex items-center gap-2">
          {isOnline ? <Video className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
          <span>
            {isOnline
              ? interview.meetingLink
                ? t("recruitment:interviewsOffers.interviewCard.online")
                : t("recruitment:interviewsOffers.interviewCard.noMeetingLink")
              : interview.location || t("recruitment:interviewsOffers.interviewCard.noLocation")}
          </span>
        </div>
        {interviewersCount > 0 && (
          <div className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5" />
            <span>
              {interviewersCount === 1
                ? t("recruitment:interviewsOffers.interviewCard.interviewersCountOne")
                : t("recruitment:interviewsOffers.interviewCard.interviewersCountOther", {
                    count: interviewersCount,
                  })}
            </span>
          </div>
        )}
      </div>
    </Card>
  )
}
