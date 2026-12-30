import { DataTablePage } from "@/components/common"
import { CreateOfferDialog } from "@/components/features/recruitment/CreateOfferDialog"
import type { IRequisitionOfferRow } from "@/components/features/recruitment/requisition-workspace/requisition-offers-columns"
import { Button } from "@/components/ui/button"
import { useRequisitionOffersTab } from "@/hooks/recruitment/use-requisition-offers-tab"
import type { IKanbanApplication } from "@/types/recruitment.types"

import { Plus } from "lucide-react"

/** Props contract for `RequisitionOffersTab`. */
export interface IRequisitionOffersTabProps {
  applications: IKanbanApplication[]
  canCreate: boolean
  onCreated: () => void
}

/**
 * Renders the requisition-scoped candidate offers table and create-offer dialog trigger.
 * UI only; row flattening, column builders, and dialog state live in `useRequisitionOffersTab`.
 *
 * @param props - Requisition applications, RBAC create flag, and refresh callback (`IRequisitionOffersTabProps`).
 */
export function RequisitionOffersTab({
  applications,
  canCreate,
  onCreated,
}: IRequisitionOffersTabProps) {
  const { t, offers, columns, isCreateOpen, setIsCreateOpen } =
    useRequisitionOffersTab(applications)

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
