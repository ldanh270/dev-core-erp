import { PageCard } from "@/components/common"
import { StatusPill } from "@/components/common/StatusPill"
import { useLocale } from "@/hooks/use-locale"

import { AlertTriangle, TimerOff, UserCheck } from "lucide-react"

export interface IAttendanceAttentionCardsProps {
  openCheckoutCount: number
  attentionRecordsCount: number
  correctedCount: number
}

/**
 * Presenter cards highlighting abnormal attendance occurrences requiring administrative review.
 * Summarizes unclosed checkout instances, tardiness, early leaves, and manual adjustments.
 */
export function AttendanceAttentionCards({
  openCheckoutCount,
  attentionRecordsCount,
  correctedCount,
}: IAttendanceAttentionCardsProps) {
  const { t } = useLocale()

  return (
    <PageCard padding="lg" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">
            {t("attendance:recordsSummary.attentionCards.title")}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("attendance:recordsSummary.attentionCards.subtitle")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusPill
            label={t("attendance:recordsSummary.attentionCards.openCheckoutPill", {
              count: openCheckoutCount,
            })}
            variant="warning"
          />
          <StatusPill
            label={t("attendance:recordsSummary.attentionCards.attentionRecordsPill", {
              count: attentionRecordsCount,
            })}
            variant="info"
          />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border bg-muted/30 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <TimerOff className="h-4 w-4 text-warning" />
            {t("attendance:recordsSummary.attentionCards.openCheckoutTitle")}
          </div>
          <p className="mt-2 text-2xl font-bold">{openCheckoutCount}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("attendance:recordsSummary.attentionCards.openCheckoutDescription")}
          </p>
        </div>

        <div className="rounded-xl border bg-muted/30 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <AlertTriangle className="h-4 w-4 text-warning" />
            {t("attendance:recordsSummary.attentionCards.abnormalTitle")}
          </div>
          <p className="mt-2 text-2xl font-bold">{attentionRecordsCount}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("attendance:recordsSummary.attentionCards.abnormalDescription")}
          </p>
        </div>

        <div className="rounded-xl border bg-muted/30 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <UserCheck className="h-4 w-4 text-success" />
            {t("attendance:recordsSummary.attentionCards.correctedTitle")}
          </div>
          <p className="mt-2 text-2xl font-bold">{correctedCount}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("attendance:recordsSummary.attentionCards.correctedDescription")}
          </p>
        </div>
      </div>
    </PageCard>
  )
}
