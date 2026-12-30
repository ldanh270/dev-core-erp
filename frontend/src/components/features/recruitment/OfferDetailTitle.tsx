import { StatusPill } from "@/components/common/StatusPill"
import { Badge } from "@/components/ui/badge"
import { getOfferStatusLabel, getOfferStatusVariant } from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IRecruitmentOffer } from "@/types/recruitment.types"

import { FileCheck } from "lucide-react"

/** Props contract for `OfferDetailTitle`. */
export interface IOfferDetailTitleProps {
  offer: IRecruitmentOffer
}

/** Renders the standardized header title block for an offer detail drawer. */
export function OfferDetailTitle({ offer }: IOfferDetailTitleProps) {
  const { t } = useLocale()

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline" className="rounded-control border-primary text-primary">
          {offer.jobTitle} · {offer.department}
        </Badge>
        <StatusPill
          label={getOfferStatusLabel(offer.status)}
          variant={getOfferStatusVariant(offer.status)}
        />
      </div>
      <div className="text-lg font-bold text-foreground flex items-center gap-2">
        <FileCheck className="size-5  text-primary shrink-0" />
        <span>{t("recruitment:interviewsOffers.offerDetail.title")}</span>
      </div>
    </div>
  )
}
