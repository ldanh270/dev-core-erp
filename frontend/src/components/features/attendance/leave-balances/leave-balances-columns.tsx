import type { IDataTableColumn } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { useLocale } from "@/hooks/use-locale"
import type {
  IEmployeeLeaveBalanceRow,
  ILeaveBalanceAdjustment,
  LeaveAdjustmentType,
} from "@/lib/api/leave.api"
import { cn } from "@/lib/utils"
import { formatDate } from "@/utils/formatters"

import { History, SlidersHorizontal } from "lucide-react"

/** Resolves the localized display label for a leave balance adjustment type. */
export function getLeaveAdjustmentLabel(
  type: LeaveAdjustmentType,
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

/** Options required to construct the workforce leave balances table columns. */
export interface ILeaveBalancesColumnsOptions {
  t: ReturnType<typeof useLocale>["t"]
  canAdjustBalance: boolean
  currentUserId: string | undefined
  onOpenHistory: (row: IEmployeeLeaveBalanceRow) => void
  onOpenAdjust: (row: IEmployeeLeaveBalanceRow) => void
}

/**
 * Builds the column definitions for the workforce leave balances table,
 * suppressing self-adjustment actions for the currently authenticated user.
 *
 * @param options - Translation function, permission flags, and row action handlers.
 * @returns Ordered table column descriptors for `DataTablePage`.
 */
export function getLeaveBalancesColumns({
  t,
  canAdjustBalance,
  currentUserId,
  onOpenHistory,
  onOpenAdjust,
}: ILeaveBalancesColumnsOptions): IDataTableColumn<IEmployeeLeaveBalanceRow>[] {
  return [
    {
      id: "employee",
      header: t("leave:adminBalancesPage.colEmployee"),
      cell: (row) => (
        <div>
          <p className="font-medium text-foreground">
            {row.fullName}
            {row.employeeCode ? (
              <span className="ml-1.5 font-mono text-xs text-muted-foreground">
                ({row.employeeCode})
              </span>
            ) : null}
          </p>
          <p className="text-xs text-muted-foreground">{row.email}</p>
        </div>
      ),
    },
    {
      id: "type",
      header: t("leave:adminBalancesPage.colType"),
      cell: (row) => (
        <Badge variant="secondary" className="text-[11px]">
          {t(`leave:employeeTypes.${row.employeeType}`)}
        </Badge>
      ),
    },
    {
      id: "base",
      header: t("leave:adminBalancesPage.colBase"),
      align: "center",
      cell: (row) => <span className="tabular-nums">{row.baseQuotaDays}</span>,
    },
    {
      id: "carryOver",
      header: t("leave:adminBalancesPage.colCarryOver"),
      align: "center",
      cell: (row) => <span className="tabular-nums">{row.carryOverDays}</span>,
    },
    {
      id: "adjustment",
      header: t("leave:adminBalancesPage.colAdjustment"),
      align: "center",
      cell: (row) => (
        <span
          className={cn(
            "font-semibold tabular-nums",
            row.adjustmentDays > 0 && "text-success",
            row.adjustmentDays < 0 && "text-destructive",
          )}
        >
          {row.adjustmentDays > 0 ? `+${row.adjustmentDays}` : row.adjustmentDays}
        </span>
      ),
    },
    {
      id: "total",
      header: t("leave:adminBalancesPage.colTotal"),
      align: "center",
      cell: (row) => <span className="font-semibold tabular-nums">{row.totalDays}</span>,
    },
    {
      id: "used",
      header: t("leave:adminBalancesPage.colUsed"),
      align: "center",
      cell: (row) => <span className="tabular-nums">{row.usedDays}</span>,
    },
    {
      id: "pending",
      header: t("leave:adminBalancesPage.colPending"),
      align: "center",
      cell: (row) => <span className="text-warning tabular-nums">{row.pendingDays}</span>,
    },
    {
      id: "remaining",
      header: t("leave:adminBalancesPage.colRemaining"),
      align: "center",
      cell: (row) => (
        <span className="font-bold text-primary tabular-nums">{row.remainingDays}</span>
      ),
    },
    {
      id: "actions",
      header: t("leave:adminBalancesPage.colActions"),
      align: "right",
      cell: (row) => {
        const isSelf = Boolean(currentUserId && row.employeeId === currentUserId)
        return (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-8 gap-1 text-xs"
              onClick={() => {
                onOpenHistory(row)
              }}
            >
              <History className="size-3.5" />
              <span>{t("leave:adminBalancesPage.historyAction")}</span>
            </Button>
            {canAdjustBalance && !isSelf ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 gap-1.5 text-xs"
                onClick={() => {
                  onOpenAdjust(row)
                }}
              >
                <SlidersHorizontal className="size-3.5" />
                <span>{t("leave:adminBalancesPage.adjustAction")}</span>
              </Button>
            ) : null}
          </div>
        )
      },
    },
  ]
}

/**
 * Builds the column definitions for an employee's immutable leave adjustment ledger table.
 *
 * @param t - Active i18n translation function.
 * @returns Ordered ledger column descriptors for `DataTablePage`.
 */
export function getLeaveAdjustmentHistoryColumns(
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
          {getLeaveAdjustmentLabel(adj.type, t)}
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
