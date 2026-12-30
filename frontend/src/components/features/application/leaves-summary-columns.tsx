import { type IDataTableColumn } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { TYPOGRAPHY } from "@/config/typography.config"
import type { useLocale } from "@/hooks/use-locale"
import type { ILeaveBalanceAdjustment } from "@/lib/api/leave.api"
import { cn } from "@/lib/utils"
import { formatDate } from "@/utils/formatters"

/** Single-row view model summarizing an employee's annual leave entitlement. */
export interface ILeaveSummaryRow {
  id: string
  baseQuotaDays: number
  carryOverDays: number
  adjustmentDays: number
  totalDays: number
  usedDays: number
  pendingDays: number
  remainingDays: number
}

/**
 * Maps an immutable leave balance adjustment type enum to its localized display label.
 *
 * @param type - Backend adjustment ledger category.
 * @param t - Translation helper from `useLocale`.
 * @returns Localized label for the adjustment type badge.
 */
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
 * Builds localized column definitions for the annual leave balance summary row.
 *
 * @param t - Translation helper from `useLocale`.
 * @returns Column descriptors for base quota, carry-over, adjustments, totals, usage, pending, and remaining days.
 */
export function buildLeaveSummaryColumns(
  t: ReturnType<typeof useLocale>["t"],
): IDataTableColumn<ILeaveSummaryRow>[] {
  return [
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
        <span className="text-base font-semibold text-warning tabular-nums">{row.pendingDays}</span>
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
  ]
}

/**
 * Builds localized column definitions for the immutable leave adjustment history ledger.
 *
 * @param t - Translation helper from `useLocale`.
 * @returns Column descriptors for date, adjustment category, day delta, reason, payroll period, and actor.
 */
export function buildLeaveAdjustmentColumns(
  t: ReturnType<typeof useLocale>["t"],
): IDataTableColumn<ILeaveBalanceAdjustment>[] {
  return [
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
  ]
}
