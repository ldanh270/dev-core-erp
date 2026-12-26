import { DataTablePage, type IDataTableColumn } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useMyLeaveBalance } from "@/hooks/leave/use-leave"
import { useLocale } from "@/hooks/use-locale"
import type { ILeaveBalanceAdjustment } from "@/lib/api/leave.api"
import { cn } from "@/lib/utils"
import { formatDate } from "@/utils/formatters"

import { type ReactNode, useMemo } from "react"

import { Plus } from "lucide-react"

interface ILeaveSummaryRow {
  id: string
  baseQuotaDays: number
  carryOverDays: number
  adjustmentDays: number
  totalDays: number
  usedDays: number
  pendingDays: number
  remainingDays: number
}

interface ILeavesSummaryTabProps {
  subHeader?: ReactNode
  onOpenCreate: () => void
  extraContent?: ReactNode
}

function getAdjustmentTypeLabel(
  type: ILeaveBalanceAdjustment["type"],
  t: ReturnType<typeof useLocale>["t"],
): string {
  switch (type) {
    case "OPENING_BALANCE":
      return t("leave:adjustmentType.OPENING_BALANCE")
    case "BONUS":
      return t("leave:adjustmentType.BONUS")
    case "COMP_OFF":
      return t("leave:adjustmentType.COMP_OFF")
    case "CORRECTION":
      return t("leave:adjustmentType.CORRECTION")
    case "ENCASHMENT":
      return t("leave:adjustmentType.ENCASHMENT")
  }
}

/**
 * Renders the personal leave entitlement summary and immutable adjustment history ledger
 * powered by real backend data (`/api/leaves/balance`).
 */
export function LeavesSummaryTab({
  subHeader,
  onOpenCreate,
  extraContent,
}: ILeavesSummaryTabProps) {
  const { t } = useLocale()
  const currentYear = new Date().getFullYear()
  const { data: balance, isLoading } = useMyLeaveBalance(currentYear)

  const rows = useMemo<ILeaveSummaryRow[]>(() => {
    if (!balance) return []
    return [
      {
        id: `${balance.employeeId}-${balance.year}`,
        baseQuotaDays: balance.baseQuotaDays,
        carryOverDays: balance.carryOverDays,
        adjustmentDays: balance.adjustmentDays,
        totalDays: balance.totalDays,
        usedDays: balance.usedDays,
        pendingDays: balance.pendingDays,
        remainingDays: balance.remainingDays,
      },
    ]
  }, [balance])

  const columns = useMemo<IDataTableColumn<ILeaveSummaryRow>[]>(
    () => [
      {
        id: "baseQuotaDays",
        header: t("leave:balance.baseQuota"),
        align: "center",
        cell: (row) => (
          <span className={cn("text-base font-semibold tabular-nums", TYPOGRAPHY.CELL_CODE)}>
            {row.baseQuotaDays}
          </span>
        ),
      },
      {
        id: "carryOverDays",
        header: t("leave:balance.carryOver"),
        align: "center",
        cell: (row) => (
          <span className={cn("text-base font-semibold tabular-nums", TYPOGRAPHY.CELL_CODE)}>
            {row.carryOverDays}
          </span>
        ),
      },
      {
        id: "adjustmentDays",
        header: t("leave:balance.adjustment"),
        align: "center",
        cell: (row) => (
          <span
            className={cn(
              "text-base font-semibold tabular-nums",
              row.adjustmentDays > 0 && "text-success",
              row.adjustmentDays < 0 && "text-destructive",
            )}
          >
            {row.adjustmentDays > 0 ? `+${row.adjustmentDays}` : row.adjustmentDays}
          </span>
        ),
      },
      {
        id: "totalDays",
        header: t("leave:balance.total"),
        align: "center",
        cell: (row) => (
          <span className={cn("text-lg font-bold tabular-nums", TYPOGRAPHY.CELL_CODE)}>
            {row.totalDays}
          </span>
        ),
      },
      {
        id: "usedDays",
        header: t("leave:balance.used"),
        align: "center",
        cell: (row) => (
          <span className={cn("text-lg font-bold tabular-nums", TYPOGRAPHY.CELL_CODE)}>
            {row.usedDays}
          </span>
        ),
      },
      {
        id: "pendingDays",
        header: t("leave:balance.pending"),
        align: "center",
        cell: (row) => (
          <span className={cn("text-base font-semibold text-warning tabular-nums")}>
            {row.pendingDays}
          </span>
        ),
      },
      {
        id: "remainingDays",
        header: t("leave:balance.remaining"),
        align: "center",
        cell: (row) => (
          <span className={cn("text-lg font-bold text-primary tabular-nums", TYPOGRAPHY.CELL_CODE)}>
            {row.remainingDays}
          </span>
        ),
      },
    ],
    [t],
  )

  const adjustments = balance?.adjustments ?? []

  const adjustmentColumns = useMemo<IDataTableColumn<ILeaveBalanceAdjustment>[]>(
    () => [
      {
        id: "createdAt",
        header: t("leave:balance.colDate"),
        className: "text-xs tabular-nums text-muted-foreground whitespace-nowrap",
        cell: (adj) => formatDate(adj.createdAt),
      },
      {
        id: "type",
        header: t("leave:balance.colType"),
        cell: (adj) => (
          <Badge variant="secondary" className="text-[11px]">
            {getAdjustmentTypeLabel(adj.type, t)}
          </Badge>
        ),
      },
      {
        id: "days",
        header: t("leave:balance.colDays"),
        align: "right",
        cell: (adj) => (
          <span
            className={cn(
              "text-xs font-bold tabular-nums",
              adj.days > 0 ? "text-success" : "text-destructive",
            )}
          >
            {adj.days > 0 ? `+${adj.days}` : adj.days}
          </span>
        ),
      },
      {
        id: "reason",
        header: t("leave:balance.colReason"),
        className: "text-xs text-foreground",
        cell: (adj) => adj.reason,
      },
      {
        id: "period",
        header: t("leave:balance.colPeriod"),
        className: "text-xs text-muted-foreground tabular-nums whitespace-nowrap",
        cell: (adj) =>
          adj.payrollMonth && adj.payrollYear ? `${adj.payrollMonth}/${adj.payrollYear}` : "—",
      },
      {
        id: "createdByName",
        header: t("leave:balance.colActor"),
        className: "text-xs text-muted-foreground whitespace-nowrap",
        cell: (adj) => adj.createdByName,
      },
    ],
    [t],
  )

  return (
    <DataTablePage<ILeaveSummaryRow>
      title={t("leave:balance.title", { year: currentYear })}
      description={
        balance && !balance.isEligible
          ? t("leave:balance.notEligibleHint")
          : t("leave:balance.subtitle")
      }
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
