import { Badge } from "@/components/ui/badge"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"

import { format, isToday, isTomorrow, parseISO } from "date-fns"
import { enUS, vi } from "date-fns/locale"
import { Calendar } from "lucide-react"

/** Props accepted by `InterviewItem`. */
export interface IInterviewItemProps {
  candidateName: string
  positionTitle: string
  scheduledAt: string
  roundNumber: number
}

/** Row item displaying an upcoming interview schedule on the recruitment dashboard. */
export function InterviewItem({
  candidateName,
  positionTitle,
  scheduledAt,
  roundNumber,
}: IInterviewItemProps) {
  const { t, locale } = useLocale()
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? enUS : vi

  const formatDate = (dateStr: string) => {
    try {
      const date = parseISO(dateStr)
      if (isToday(date)) {
        return t("recruitment:interviewsOffers.interviewItem.todayAt", {
          time: format(date, "HH:mm"),
        })
      }
      if (isTomorrow(date)) {
        return t("recruitment:interviewsOffers.interviewItem.tomorrowAt", {
          time: format(date, "HH:mm"),
        })
      }
      return format(date, "EEEE, dd/MM - HH:mm", { locale: dateLocale })
    } catch {
      return dateStr
    }
  }

  return (
    <div className="flex items-center justify-between py-2.5">
      <div className="space-y-0.5">
        <p className="text-sm font-semibold">{candidateName}</p>
        <p className="text-xs text-muted-foreground">{positionTitle}</p>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="text-xs">
          {t("recruitment:interviewsOffers.common.round", { round: roundNumber })}
        </Badge>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Calendar className="h-3 w-3" />
          {formatDate(scheduledAt)}
        </span>
      </div>
    </div>
  )
}
