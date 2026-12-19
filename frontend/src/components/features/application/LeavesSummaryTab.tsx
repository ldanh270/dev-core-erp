import {
  DataTablePage,
  EmptyState,
  type IDataTableColumn,
  PageCard,
  SectionHeader,
} from "@/components/common"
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
          <PageCard padding="sm" className="space-y-3">
            <SectionHeader title={t("leave:balance.historyTitle")} />
            {adjustments.length === 0 ? (
              <EmptyState
                className="py-6"
                message={t("leave:balance.historyEmpty", { year: currentYear })}
              />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-border/60">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border/60 bg-muted/40 text-muted-foreground">
                      <th className="px-3 py-2 font-semibold">{t("leave:balance.colDate")}</th>
                      <th className="px-3 py-2 font-semibold">{t("leave:balance.colType")}</th>
                      <th className="px-3 py-2 text-right font-semibold">
                        {t("leave:balance.colDays")}
                      </th>
                      <th className="px-3 py-2 font-semibold">{t("leave:balance.colReason")}</th>
                      <th className="px-3 py-2 font-semibold">{t("leave:balance.colPeriod")}</th>
                      <th className="px-3 py-2 font-semibold">{t("leave:balance.colActor")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {adjustments.map((adj) => (
                      <tr key={adj.id} className="hover:bg-muted/20">
                        <td className="px-3 py-2 tabular-nums text-muted-foreground">
                          {formatDate(adj.createdAt)}
                        </td>
                        <td className="px-3 py-2">
                          <Badge variant="secondary" className="text-[11px]">
                            {getAdjustmentTypeLabel(adj.type, t)}
                          </Badge>
                        </td>
                        <td
                          className={cn(
                            "px-3 py-2 text-right font-bold tabular-nums",
                            adj.days > 0 ? "text-success" : "text-destructive",
                          )}
                        >
                          {adj.days > 0 ? `+${adj.days}` : adj.days}
                        </td>
                        <td className="px-3 py-2 text-foreground">{adj.reason}</td>
                        <td className="px-3 py-2 text-muted-foreground tabular-nums">
                          {adj.payrollMonth && adj.payrollYear
                            ? `${adj.payrollMonth}/${adj.payrollYear}`
                            : "—"}
                        </td>
                        <td className="px-3 py-2 text-muted-foreground">{adj.createdByName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </PageCard>
          {extraContent}
        </div>
      }
    />
  )
}
