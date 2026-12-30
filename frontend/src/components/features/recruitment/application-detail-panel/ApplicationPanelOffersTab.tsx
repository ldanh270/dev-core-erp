import { StatusPill } from "@/components/common/StatusPill"
import { Button } from "@/components/ui/button"
import { RECRUITMENT_OFFER_STATUS, getOfferStatusLabel } from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import type { IRecruitmentOffer } from "@/types/recruitment.types"
import { formatNumber } from "@/utils/formatters"

import { format } from "date-fns"
import { Plus } from "lucide-react"

/** Props contract for `ApplicationPanelOffersTab`. */
export interface IApplicationPanelOffersTabProps {
  offers: IRecruitmentOffer[]
  canManageInterviews?: boolean
  onOpenCreateOffer: () => void
}

/**
 * Renders the candidate compensation offers list and create-offer CTA inside
 * `ApplicationDetailPanel`.
 *
 * @param props - Offer records, RBAC creation flag, and create modal trigger (`IApplicationPanelOffersTabProps`).
 */
export function ApplicationPanelOffersTab({
  offers,
  canManageInterviews,
  onOpenCreateOffer,
}: IApplicationPanelOffersTabProps) {
  const { t } = useLocale()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">
          {t("recruitment:candidatesKanban.applicationPanel.offers.title")}
        </h3>
        {canManageInterviews && (
          <Button
            size="sm"
            variant="outline"
            className="h-8 rounded-full text-xs font-semibold"
            onClick={onOpenCreateOffer}
          >
            <Plus className="mr-1.5 size-3" />
            {t("recruitment:candidatesKanban.applicationPanel.offers.createButton")}
          </Button>
        )}
      </div>

      {offers.length > 0 ? (
        <div className="space-y-3">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="rounded-xl border border-border/60 bg-card p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">
                  {offer.jobTitle ??
                    t("recruitment:candidatesKanban.applicationPanel.offers.offerFallback")}
                </span>
                <StatusPill
                  label={getOfferStatusLabel(offer.status)}
                  variant={
                    offer.status === RECRUITMENT_OFFER_STATUS.ACCEPTED ? "success" : "neutral"
                  }
                />
              </div>
              <p className="text-xs font-semibold text-primary">
                {t("recruitment:candidatesKanban.applicationPanel.offers.salary", {
                  amount: formatNumber(Number(offer.offeredSalary)),
                  currency: offer.currency,
                })}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("recruitment:candidatesKanban.applicationPanel.offers.startDate", {
                  date: offer.startDate ? format(new Date(offer.startDate), "dd/MM/yyyy") : "—",
                })}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border/50 py-8 text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            {t("recruitment:candidatesKanban.applicationPanel.offers.empty")}
          </p>
          {canManageInterviews && (
            <Button
              size="sm"
              variant="outline"
              className="h-8 rounded-full text-xs font-semibold"
              onClick={onOpenCreateOffer}
            >
              <Plus className="mr-1.5 size-3" />
              {t("recruitment:candidatesKanban.applicationPanel.offers.createNowButton")}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
