import { DataTablePage, type IDataTableColumn, StatusPill } from "@/components/common"
import { CreateOfferDialog } from "@/components/features/recruitment/CreateOfferDialog"
import { Button } from "@/components/ui/button"
import { getOfferStatusLabel, getOfferStatusVariant } from "@/config/entities/recruitment.config"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES, type SupportedLocale } from "@/i18n/i18n.constants"
import type { IKanbanApplication } from "@/types/recruitment.types"
import { formatCurrency } from "@/utils/formatters"

import { useMemo, useState } from "react"

import { Plus } from "lucide-react"

interface IRequisitionOfferRow {
  application: IKanbanApplication
  offer: NonNullable<IKanbanApplication["offers"]>[number]
}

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
 * Tab presenting candidate offers, compensation details,
 * and offer lifecycle status for the requisition, powered by DataTablePage.
 */
export function RequisitionOffersTab({
  applications,
  canCreate,
  onCreated,
}: IRequisitionOffersTabProps) {
  const { t, locale } = useLocale()
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const offers = useMemo<IRequisitionOfferRow[]>(
    () =>
      applications.flatMap((application) =>
        (application.offers ?? []).map((offer) => ({ application, offer })),
      ),
    [applications],
  )

  const columns = useMemo<IDataTableColumn<IRequisitionOfferRow>[]>(
    () => [
      {
        id: "candidate",
        header: t("recruitment:coreDashboard.requisitionDetail.offers.candidateCol"),
        cell: ({ application }) => (
          <div>
            <p className="font-medium">{application.candidate.fullName}</p>
            <p className="text-xs text-muted-foreground">{application.candidate.email}</p>
          </div>
        ),
      },
      {
        id: "position",
        header: t("recruitment:coreDashboard.requisitionDetail.offers.positionCol"),
        cell: ({ application, offer }) => offer.jobTitle ?? application.requisition.title,
      },
      {
        id: "salary",
        header: t("recruitment:coreDashboard.requisitionDetail.offers.salaryCol"),
        className: "font-medium",
        cell: ({ offer }) => formatMoney(offer.offeredSalary, offer.currency, locale),
      },
      {
        id: "status",
        header: t("recruitment:coreDashboard.requisitionDetail.offers.statusCol"),
        cell: ({ offer }) => (
          <StatusPill
            label={getOfferStatusLabel(offer.status)}
            variant={getOfferStatusVariant(offer.status)}
          />
        ),
      },
    ],
    [locale, t],
  )

  return (
    <>
      <DataTablePage<IRequisitionOfferRow>
        variant="card"
        title={t("recruitment:coreDashboard.requisitionDetail.offers.title")}
        description={t("recruitment:coreDashboard.requisitionDetail.offers.description")}
        headerActions={
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">
              {t("recruitment:coreDashboard.workspaceHeader.itemsCount", {
                count: offers.length,
              })}
            </span>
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
        }
        columns={columns}
        data={offers}
        keyExtractor={({ offer }) => offer.id}
        emptyState={{
          title: t("recruitment:coreDashboard.requisitionDetail.offers.empty"),
        }}
      />
      <CreateOfferDialog
        applications={applications}
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onCreated={onCreated}
      />
    </>
  )
}
