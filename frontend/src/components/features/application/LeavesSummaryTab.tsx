import { DataTablePage, type IDataTableColumn } from "@/components/common"
import { TYPOGRAPHY } from "@/config/typography.config"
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
  const columns = useMemo<IDataTableColumn<ILeaveSummaryRow>[]>(
    () => [
      {
        id: "totalLeaves",
        header: "Số phép",
        align: "center",
        cell: (row) => (
          <span className={cn("text-lg font-bold", TYPOGRAPHY.CELL_CODE)}>{row.totalLeaves}</span>
        ),
      },
      {
        id: "usedLeaves",
        header: "Đã dùng",
        align: "center",
        cell: (row) => (
          <span className={cn("text-lg font-bold", TYPOGRAPHY.CELL_CODE)}>{row.usedLeaves}</span>
        ),
      },
      {
        id: "remainingLeaves",
        header: "Còn lại",
        align: "center",
        cell: (row) => (
          <span className={cn("text-lg font-bold text-primary", TYPOGRAPHY.CELL_CODE)}>
            {row.remainingLeaves}
          </span>
        ),
      },
    ],
    [],
  )

  return (
    <DataTablePage<ILeaveSummaryRow>
      title="Đơn của tôi"
      description="Tra cứu, theo dõi và quản lý đơn từ cá nhân."
      variant="viewport"
      primaryAction={{
        label: "Tạo đơn",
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
