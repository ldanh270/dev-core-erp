import { StatusPill } from "@/components/common/StatusPill"
import {
  OFFER_RESPONSE_LABELS,
  OFFER_RESPONSE_VARIANTS,
} from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IRecruitmentOffer } from "@/types/recruitment.types"
import { formatDate, formatNumber } from "@/utils/formatters"

import { Calendar, DollarSign, Mail, User } from "lucide-react"

/** Props contract for `OfferDetailContent`. */
export interface IOfferDetailContentProps {
  offer: IRecruitmentOffer
}

const formatOfferAmount = (val: number | undefined, currency = "VND") =>
  !val ? "—" : `${formatNumber(val)} ${currency}`

/** Pure body content for the offer detail drawer (reusable inside `DataTablePage.detailDrawer`). */
export function OfferDetailContent({ offer }: IOfferDetailContentProps) {
  const { t } = useLocale()
  const responseLabels = new Map(Object.entries(OFFER_RESPONSE_LABELS))
  const responseVariants = new Map(Object.entries(OFFER_RESPONSE_VARIANTS))

  const candidateName =
    offer.application?.candidate.fullName ??
    offer.candidateName ??
    offer.candidate.fullName ??
    t("recruitment:interviewsOffers.common.candidateFallback")
  const candidateEmail =
    offer.application?.candidate.email ?? offer.candidateEmail ?? offer.candidate.email ?? ""

  return (
    <div className="grid gap-4 text-sm">
      {/* Candidate Card */}
      <div className="rounded-lg bg-muted/30 p-4 border border-border space-y-2">
        <div>
          <span className="text-xs text-muted-foreground block font-medium">
            {t("recruitment:interviewsOffers.offerDetail.recipientLabel")}
          </span>
          <div className="flex items-center gap-2 mt-0.5">
            <User className="size-4  text-primary" />
            <span className="text-sm font-semibold text-foreground">{candidateName}</span>
          </div>
        </div>
        {candidateEmail && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Mail className="size-3.5 " />
            <span>{candidateEmail}</span>
          </div>
        )}
      </div>

      {/* Salary & Date */}
      <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted/20 p-3 border border-border">
        <div>
          <span className="text-xs text-muted-foreground block font-medium">
            {t("recruitment:interviewsOffers.offerDetail.salaryLabel")}
          </span>
          <div className="flex items-center gap-1 text-sm font-bold text-primary mt-0.5">
            <DollarSign className="size-4  shrink-0" />
            <span>{formatOfferAmount(offer.offeredSalary, offer.currency)}</span>
          </div>
        </div>
        <div>
          <span className="text-xs text-muted-foreground block font-medium">
            {t("recruitment:interviewsOffers.offerDetail.startDateLabel")}
          </span>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground mt-0.5">
            <Calendar className="size-3.5  text-muted-foreground" />
            <span>
              {offer.startDate
                ? formatDate(offer.startDate)
                : t("recruitment:interviewsOffers.offerDetail.negotiable")}
            </span>
          </div>
        </div>
      </div>

      {/* Response status */}
      <div className="flex items-center justify-between rounded-lg p-3 bg-muted/10 border border-border">
        <span className="text-xs font-medium text-muted-foreground">
          {t("recruitment:interviewsOffers.offerDetail.responseLabel")}
        </span>
        {offer.response ? (
          <StatusPill
            label={responseLabels.get(offer.response) ?? offer.response}
            variant={responseVariants.get(offer.response) ?? "neutral"}
          />
        ) : (
          <span className="text-xs text-muted-foreground font-medium">
            {t("recruitment:interviewsOffers.offerDetail.noResponse")}
          </span>
        )}
      </div>

      {/* Expiration */}
      {offer.expirationDate && (
        <div className="text-xs text-muted-foreground">
          <span>{t("recruitment:interviewsOffers.offerDetail.expirationPrefix")}</span>
          <span className="font-medium text-foreground">{formatDate(offer.expirationDate)}</span>
        </div>
      )}

      {/* Additional Notes */}
      {offer.notes && (
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground block font-medium">
            {t("recruitment:interviewsOffers.offerDetail.notesLabel")}
          </span>
          <div className="rounded-lg bg-muted/20 p-3 border border-border text-xs text-foreground whitespace-pre-wrap">
            {offer.notes}
          </div>
        </div>
      )}
    </div>
  )
}
