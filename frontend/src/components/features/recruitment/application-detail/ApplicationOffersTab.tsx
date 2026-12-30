import { PageCard, StatusPill } from "@/components/common"
import { Button } from "@/components/ui/button"
import { RECRUITMENT_OFFER_STATUS, getOfferStatusLabel } from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IRecruitmentOffer } from "@/types/recruitment.types"
import { formatNumber } from "@/utils/formatters"

import { format } from "date-fns"
import { Plus } from "lucide-react"

interface IApplicationOffersTabProps {
  offers?: IRecruitmentOffer[]
  canManage: boolean
  onCreateOffer: () => void
}

/**
 * Pure UI presentational tab presenting offer letters, compensation packages,
 * candidate responses, and background check results.
 */
export function ApplicationOffersTab({
  offers,
  canManage,
  onCreateOffer,
}: IApplicationOffersTabProps) {
  const { t } = useLocale()

  return (
    <PageCard className="border border-border/60 p-6">
      <div className="mb-4 flex items-center justify-between border-b border-border pb-2">
        <h3 className="text-base font-bold text-foreground">
          {t("recruitment:candidatesKanban.applicationDetail.offers.title")}
        </h3>
        {canManage && (
          <Button
            size="sm"
            onClick={onCreateOffer}
            className="rounded-full text-xs font-semibold shadow-xs"
          >
            <Plus className="mr-1.5 size-3.5" />
            {t("recruitment:candidatesKanban.applicationDetail.offers.createButton")}
          </Button>
        )}
      </div>

      {offers && offers.length > 0 ? (
        <div className="space-y-4">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="space-y-2 rounded-2xl border border-border/60 bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-bold">
                  {offer.jobTitle ??
                    t("recruitment:candidatesKanban.applicationDetail.offers.offerFallback")}
                </span>
                <StatusPill
                  label={getOfferStatusLabel(offer.status)}
                  variant={
                    offer.status === RECRUITMENT_OFFER_STATUS.ACCEPTED ? "success" : "neutral"
                  }
                />
              </div>
              <p className="text-sm font-semibold text-primary">
                {t("recruitment:candidatesKanban.applicationDetail.offers.salary", {
                  amount: formatNumber(Number(offer.offeredSalary)),
                  currency: offer.currency,
                })}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("recruitment:candidatesKanban.applicationDetail.offers.expectedStartDate", {
                  date: offer.startDate ? format(new Date(offer.startDate), "dd/MM/yyyy") : "—",
                })}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3 py-8 text-center">
          <p className="text-sm text-muted-foreground">
            {t("recruitment:candidatesKanban.applicationDetail.offers.empty")}
          </p>
          {canManage && (
            <Button
              size="sm"
              variant="outline"
              onClick={onCreateOffer}
              className="rounded-full text-xs font-semibold"
            >
              <Plus className="mr-1.5 size-3.5" />
              {t("recruitment:candidatesKanban.applicationDetail.offers.createNowButton")}
            </Button>
          )}
        </div>
      )}
    </PageCard>
  )
}
