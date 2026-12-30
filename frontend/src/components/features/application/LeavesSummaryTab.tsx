import { DataTablePage } from "@/components/common"
import type { ILeaveSummaryRow } from "@/components/features/application/leaves-summary-columns"
import { useLeavesSummaryTab } from "@/hooks/application/use-leaves-summary-tab"
import type { ILeaveBalanceAdjustment } from "@/lib/api/leave.api"

import type { ReactNode } from "react"

import { Plus } from "lucide-react"

/** Props contract for `LeavesSummaryTab`. */
export interface ILeavesSummaryTabProps {
  subHeader?: ReactNode
  onOpenCreate: () => void
  extraContent?: ReactNode
}

/**
 * Renders the personal annual leave entitlement summary table and immutable
 * adjustment history ledger. UI only; query and column derivation live in `useLeavesSummaryTab`.
 *
 * @param props - Optional header slot, create modal trigger, and trailing content (`ILeavesSummaryTabProps`).
 */
export function LeavesSummaryTab({
  subHeader,
  onOpenCreate,
  extraContent,
}: ILeavesSummaryTabProps) {
  const { t, currentYear, description, rows, columns, adjustments, adjustmentColumns, isLoading } =
    useLeavesSummaryTab()

  return (
    <DataTablePage<ILeaveSummaryRow>
      title={t("leave:balance.title", { year: currentYear })}
      description={description}
      variant="viewport"
      primaryAction={{
        label: t("application:dashboard.createAction"),
        icon: Plus,
        onClick: onOpenCreate,
      }}
      subHeader={subHeader}
      columns={columns}
      data={rows}
      isLoading={isLoading}
      keyExtractor={(row) => row.id}
      extraContent={
        <div className="space-y-4">
          <DataTablePage<ILeaveBalanceAdjustment>
            variant="card"
            density="compact"
            title={t("leave:balance.historyTitle")}
            columns={adjustmentColumns}
            data={adjustments}
            isLoading={isLoading}
            keyExtractor={(adj) => adj.id}
            emptyState={{
              title: t("leave:balance.historyEmpty", { year: currentYear }),
            }}
          />
          {extraContent}
        </div>
      }
    />
  )
}
