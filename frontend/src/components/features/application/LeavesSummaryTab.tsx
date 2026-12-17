import { DataTablePage, type IDataTableColumn } from "@/components/common"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"

import { type ReactNode, useMemo } from "react"

import { Plus } from "lucide-react"

interface ILeaveSummaryRow {
  id: string
  totalLeaves: number
  usedLeaves: number
  remainingLeaves: number
}

interface ILeavesSummaryTabProps {
  subHeader?: ReactNode
  onOpenCreate: () => void
  extraContent?: ReactNode
}

const LEAVE_SUMMARY_ROWS: ILeaveSummaryRow[] = [
  {
    id: "annual-summary",
    totalLeaves: 7,
    usedLeaves: 0,
    remainingLeaves: 7,
  },
]

/**
 * Renders the personal leave entitlement summary using `DataTablePage`
 * so layout, toolbar action alignment, and i18n match `ApplicationList` identically.
 */
export function LeavesSummaryTab({
  subHeader,
  onOpenCreate,
  extraContent,
}: ILeavesSummaryTabProps) {
  const { t } = useLocale()

  const columns = useMemo<IDataTableColumn<ILeaveSummaryRow>[]>(
    () => [
      {
        id: "totalLeaves",
        header: t("application:dashboard.leavesSummary.totalLeaves"),
        align: "center",
        cell: (row) => (
          <span className={cn("text-lg font-bold", TYPOGRAPHY.CELL_CODE)}>{row.totalLeaves}</span>
        ),
      },
      {
        id: "usedLeaves",
        header: t("application:dashboard.leavesSummary.usedLeaves"),
        align: "center",
        cell: (row) => (
          <span className={cn("text-lg font-bold", TYPOGRAPHY.CELL_CODE)}>{row.usedLeaves}</span>
        ),
      },
      {
        id: "remainingLeaves",
        header: t("application:dashboard.leavesSummary.remainingLeaves"),
        align: "center",
        cell: (row) => (
          <span className={cn("text-lg font-bold text-primary", TYPOGRAPHY.CELL_CODE)}>
            {row.remainingLeaves}
          </span>
        ),
      },
    ],
    [t],
  )

  return (
    <DataTablePage<ILeaveSummaryRow>
      title={t("application:dashboard.mineTitle")}
      description={t("application:dashboard.mineDescription")}
      variant="viewport"
      primaryAction={{
        label: t("application:dashboard.createAction"),
        icon: Plus,
        onClick: onOpenCreate,
      }}
      subHeader={subHeader}
      columns={columns}
      data={LEAVE_SUMMARY_ROWS}
      keyExtractor={(row) => row.id}
      extraContent={extraContent}
    />
  )
}
