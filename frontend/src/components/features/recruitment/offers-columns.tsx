import { type IDataTableColumn, StatusPill, formatDisplayDate } from "@/components/common"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import {
  CURRENCY,
  OFFER_RESPONSE,
  OFFER_RESPONSE_LABELS,
  RECRUITMENT_OFFER_STATUS,
  getOfferStatusLabel,
} from "@/config/entities/recruitment.config"
import { getTableColWidthPx } from "@/config/table-columns.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { i18n } from "@/i18n"
import { type SupportedLocale } from "@/i18n/i18n.constants"
import { cn } from "@/lib/utils"
import type { IRecruitmentOffer } from "@/types/recruitment.types"
import { formatCurrency as formatCurrencyUtil, formatNumber } from "@/utils/formatters"

import { Eye, Send } from "lucide-react"

const statusVariantMap = new Map<string, "success" | "warning" | "danger" | "info" | "neutral">([
  [RECRUITMENT_OFFER_STATUS.DRAFT, "neutral"],
  [RECRUITMENT_OFFER_STATUS.SENT, "info"],
  [RECRUITMENT_OFFER_STATUS.ACCEPTED, "success"],
  [RECRUITMENT_OFFER_STATUS.DECLINED, "danger"],
  [RECRUITMENT_OFFER_STATUS.RESCINDED, "danger"],
  [RECRUITMENT_OFFER_STATUS.EXPIRED, "warning"],
])

const responseVariantMap = new Map<string, "success" | "warning" | "danger" | "neutral">([
  [OFFER_RESPONSE.ACCEPT, "success"],
  [OFFER_RESPONSE.DECLINE, "danger"],
  [OFFER_RESPONSE.NEGOTIATE, "warning"],
])

const formatCurrency = (amount: number, currency: string = CURRENCY.VND) => {
  if (currency === CURRENCY.VND) {
    return formatCurrencyUtil(amount)
  }
  return `${formatNumber(amount)} ${currency}`
}

const getCandidateName = (offer: IRecruitmentOffer) => {
  return offer.candidateName ?? offer.candidate?.fullName ?? "N/A"
}

const getCandidateEmail = (offer: IRecruitmentOffer) => {
  return offer.candidateEmail ?? offer.candidate?.email ?? ""
}

/** Callbacks and permission flags passed when building recruitment offer table columns. */
export interface IGetOffersColumnsOptions {
  onViewDetails: (offer: IRecruitmentOffer) => void
  onSendOffer: (id: string) => void
  canManage: boolean
  isSending: boolean
  lng?: SupportedLocale
}

/** Builds localized data-table column definitions for the recruitment offer management list. */
export function getOffersColumns({
  onViewDetails,
  onSendOffer,
  canManage,
  isSending,
  lng,
}: IGetOffersColumnsOptions): IDataTableColumn<IRecruitmentOffer>[] {
  const lngOpt = lng ? { lng } : {}
  const offerResponseLabels = new Map(Object.entries(OFFER_RESPONSE_LABELS))

  return [
    {
      id: "candidate",
      header: i18n.t("recruitment:interviewsOffers.offersPage.columns.candidate", lngOpt),
      width: getTableColWidthPx("EMPLOYEE"),
      minWidth: getTableColWidthPx("EMPLOYEE"),
      sticky: true,
      cell: (offer) => (
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => {
            onViewDetails(offer)
          }}
        >
          <div className="size-9  rounded-full bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
            <span className="text-xs font-semibold text-primary">
              {getCandidateName(offer).charAt(0)?.toUpperCase() ?? "?"}
            </span>
          </div>
          <div className="min-w-0">
            <p
              className={cn(
                TYPOGRAPHY.CELL_PRIMARY,
                "group-hover:text-primary group-hover:underline transition-colors",
              )}
            >
              {getCandidateName(offer)}
            </p>
            <p className={TYPOGRAPHY.CELL_SECONDARY}>{getCandidateEmail(offer)}</p>
          </div>
        </div>
      ),
    },
    {
      id: "job",
      header: i18n.t("recruitment:interviewsOffers.offersPage.columns.jobAndDepartment", lngOpt),
      minWidth: getTableColWidthPx("SCHEDULE"),
      cell: (offer) => (
        <div className="min-w-0">
          <p className={TYPOGRAPHY.CELL_PRIMARY}>{offer.jobTitle ?? "—"}</p>
          <p className={TYPOGRAPHY.CELL_SECONDARY}>{offer.department ?? "—"}</p>
        </div>
      ),
    },
    {
      id: "salary",
      header: i18n.t("recruitment:interviewsOffers.offersPage.columns.offeredSalary", lngOpt),
      width: getTableColWidthPx("CURRENCY"),
      minWidth: getTableColWidthPx("CURRENCY"),
      cell: (offer) => (
        <span className={TYPOGRAPHY.CELL_CURRENCY}>
          {formatCurrency(offer.offeredSalary, offer.currency)}
        </span>
      ),
    },
    {
      id: "dates",
      header: i18n.t("recruitment:interviewsOffers.offersPage.columns.dates", lngOpt),
      minWidth: getTableColWidthPx("SCHEDULE"),
      cell: (offer) => (
        <div className="space-y-0.5">
          <p className={TYPOGRAPHY.CELL_DATE}>
            {i18n.t("recruitment:interviewsOffers.offersPage.columns.startDatePrefix", {
              date: offer.startDate ? formatDisplayDate(offer.startDate) : "—",
              ...lngOpt,
            })}
          </p>
          <p className={TYPOGRAPHY.CELL_TIME}>
            {i18n.t("recruitment:interviewsOffers.offersPage.columns.expirationDatePrefix", {
              date: offer.expirationDate ? formatDisplayDate(offer.expirationDate) : "—",
              ...lngOpt,
            })}
          </p>
        </div>
      ),
    },
    {
      id: "status",
      header: i18n.t("recruitment:interviewsOffers.offersPage.columns.status", lngOpt),
      width: getTableColWidthPx("STATUS"),
      minWidth: getTableColWidthPx("STATUS"),
      cell: (offer) => (
        <StatusPill
          variant={statusVariantMap.get(offer.status) ?? "neutral"}
          label={getOfferStatusLabel(offer.status)}
        />
      ),
    },
    {
      id: "candidateResponse",
      header: i18n.t("recruitment:interviewsOffers.offersPage.columns.response", lngOpt),
      width: getTableColWidthPx("STATUS"),
      minWidth: getTableColWidthPx("DATE"),
      cell: (offer) => {
        if (!offer.response) {
          return <span className={TYPOGRAPHY.CELL_SECONDARY}>—</span>
        }
        return (
          <StatusPill
            variant={responseVariantMap.get(offer.response) ?? "neutral"}
            label={offerResponseLabels.get(offer.response) ?? offer.response}
          />
        )
      },
    },
    {
      id: "actions",
      header: "",
      width: getTableColWidthPx("ACTIONS"),
      minWidth: getTableColWidthPx("ACTIONS"),
      align: "right",
      cell: (offer) => (
        <div
          className="flex items-center justify-end gap-1"
          onClick={(e) => {
            e.stopPropagation()
          }}
        >
          {canManage && offer.status === RECRUITMENT_OFFER_STATUS.DRAFT && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full hover:bg-muted size-8  text-primary"
                  onClick={() => {
                    onSendOffer(offer.id)
                  }}
                  disabled={isSending}
                >
                  <Send className="size-3.5 " />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {i18n.t("recruitment:interviewsOffers.offersPage.columns.sendOfferTooltip", lngOpt)}
              </TooltipContent>
            </Tooltip>
          )}

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full hover:bg-muted size-8 "
                onClick={() => {
                  onViewDetails(offer)
                }}
              >
                <Eye className="size-3.5 " />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {i18n.t("recruitment:interviewsOffers.offersPage.columns.viewDetailsTooltip", lngOpt)}
            </TooltipContent>
          </Tooltip>
        </div>
      ),
    },
  ]
}
