import { DataTablePage } from "@/components/common"
import type { IRequisitionBackgroundCheckRow } from "@/components/features/recruitment/requisition-workspace/requisition-background-checks-columns"
import { useRequisitionBackgroundChecksTab } from "@/hooks/recruitment/use-requisition-background-checks-tab"
import type { IKanbanApplication } from "@/types/recruitment.types"

/** Props contract for `RequisitionBackgroundChecksTab`. */
export interface IRequisitionBackgroundChecksTabProps {
  applications: IKanbanApplication[]
}

/**
 * Renders background check verifications linked to candidate offers within a requisition.
 * UI only; row flattening and column builders live in `useRequisitionBackgroundChecksTab`.
 *
 * @param props - Requisition applications whose offers may contain background checks.
 */
export function RequisitionBackgroundChecksTab({
  applications,
}: IRequisitionBackgroundChecksTabProps) {
  const { t, checks, columns } = useRequisitionBackgroundChecksTab(applications)

  return (
    <DataTablePage<IRequisitionBackgroundCheckRow>
      variant="card"
      title={t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.title")}
      description={t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.description")}
      headerActions={
        <span className="text-xs text-muted-foreground">
          {t("recruitment:coreDashboard.workspaceHeader.itemsCount", {
            count: checks.length,
          })}
        </span>
      }
      columns={columns}
      data={checks}
      keyExtractor={({ check }) => check.id}
      emptyState={{
        title: t("recruitment:coreDashboard.requisitionDetail.backgroundChecks.empty"),
      }}
    />
  )
}
