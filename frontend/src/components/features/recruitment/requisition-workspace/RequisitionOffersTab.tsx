import { PageCard } from "@/components/common"
import { StatusPill } from "@/components/common/StatusPill"
import { CreateOfferDialog } from "@/components/features/recruitment/CreateOfferDialog"
import { Button } from "@/components/ui/button"
import { getOfferStatusLabel, getOfferStatusVariant } from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/i18n/i18n.constants"
import type { IKanbanApplication } from "@/types/recruitment.types"
import { formatCurrency } from "@/utils/formatters"

import { useState } from "react"

import { Plus } from "lucide-react"

import { EmptyRow } from "./EmptyRow"
import { WorkspaceHeader } from "./WorkspaceHeader"

interface IRequisitionOffersTabProps {
  applications: IKanbanApplication[]
  canCreate: boolean
  onCreated: () => void
}

const formatMoney = (value: number | string, currency: string, locale: SupportedLocale): string =>
  currency === "VND"
    ? formatCurrency(Number(value))
    : `${Number(value).toLocaleString(locale === SUPPORTED_LOCALES.EN ? "en-US" : "vi-VN")} ${currency}`

/**
 * Pure UI presentational tab presenting candidate offers, compensation details,
 * and offer lifecycle status for the requisition.
 */
export function RequisitionOffersTab({
  applications,
  canCreate,
  onCreated,
}: IRequisitionOffersTabProps) {
  const { t, locale } = useLocale()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const offers = applications.flatMap((application) =>
    (application.offers ?? []).map((offer) => ({ application, offer })),
  )

  return (
    <PageCard padding="sm">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <WorkspaceHeader
          title={t("recruitment:coreDashboard.requisitionDetail.offers.title")}
          description={t("recruitment:coreDashboard.requisitionDetail.offers.description")}
          count={offers.length}
        />
        {canCreate && (
          <Button
            className="rounded-full"
            onClick={() => {
              setIsCreateOpen(true)
            }}
          >
            <Plus className="mr-2 size-4" />
            {t("recruitment:coreDashboard.requisitionDetail.offers.createButton")}
          </Button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b text-left text-muted-foreground">
            <tr>
              <th className="p-3">
                {t("recruitment:coreDashboard.requisitionDetail.offers.candidateCol")}
              </th>
              <th className="p-3">
                {t("recruitment:coreDashboard.requisitionDetail.offers.positionCol")}
              </th>
              <th className="p-3">
                {t("recruitment:coreDashboard.requisitionDetail.offers.salaryCol")}
              </th>
              <th className="p-3">
                {t("recruitment:coreDashboard.requisitionDetail.offers.statusCol")}
              </th>
            </tr>
          </thead>
          <tbody>
            {offers.map(({ application, offer }) => (
              <tr key={offer.id} className="border-b last:border-0">
                <td className="p-3">
                  <p className="font-medium">{application.candidate.fullName}</p>
                  <p className="text-xs text-muted-foreground">{application.candidate.email}</p>
                </td>
                <td className="p-3">{offer.jobTitle ?? application.requisition.title}</td>
                <td className="p-3 font-medium">
                  {formatMoney(offer.offeredSalary, offer.currency, locale)}
                </td>
                <td className="p-3">
                  <StatusPill
                    label={getOfferStatusLabel(offer.status)}
                    variant={getOfferStatusVariant(offer.status)}
                  />
                </td>
              </tr>
            ))}
            <EmptyRow
              visible={offers.length === 0}
              message={t("recruitment:coreDashboard.requisitionDetail.offers.empty")}
            />
          </tbody>
        </table>
      </div>
      <CreateOfferDialog
        applications={applications}
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onCreated={onCreated}
      />
    </PageCard>
  )
}
