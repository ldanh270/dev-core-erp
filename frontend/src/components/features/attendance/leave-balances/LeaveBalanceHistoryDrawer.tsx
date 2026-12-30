import { AppDrawer, DataTablePage, type IDataTableColumn } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"
import type {
  IEmployeeLeaveBalanceRow,
  ILeaveBalanceAdjustment,
  ILeaveBalanceSummary,
} from "@/lib/api/leave.api"

/** Props for the employee leave balance summary and adjustment history drawer. */
export interface ILeaveBalanceHistoryDrawerProps {
  year: number
  historyRow: IEmployeeLeaveBalanceRow | null
  detailSummary: ILeaveBalanceSummary | undefined
  isLoading: boolean
  columns: IDataTableColumn<ILeaveBalanceAdjustment>[]
  onClose: () => void
}

/**
 * Renders the slide-over drawer displaying an employee's annual leave KPI tiles
 * alongside their immutable adjustment history ledger.
 *
 * @param props - Selected employee row, fetched ledger summary, and close callback (`ILeaveBalanceHistoryDrawerProps`).
 */
export function LeaveBalanceHistoryDrawer({
  year,
  historyRow,
  detailSummary,
  isLoading,
  columns,
  onClose,
}: ILeaveBalanceHistoryDrawerProps) {
  const { t } = useLocale()

  return (
    <AppDrawer
      isOpen={Boolean(historyRow)}
      onClose={onClose}
      title={t("leave:adminBalancesPage.historyDrawerTitle", {
        name: historyRow?.fullName ?? "",
        year,
      })}
      description={historyRow?.email ?? ""}
      widthClassName="w-full sm:max-w-2xl"
    >
      <div className="space-y-4 p-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-border bg-muted/20 p-3 text-center">
            <p className="text-[11px] text-muted-foreground">{t("leave:balance.total")}</p>
            <p className="text-lg font-bold tabular-nums text-foreground">
              {detailSummary?.totalDays ?? historyRow?.totalDays ?? 0}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/20 p-3 text-center">
            <p className="text-[11px] text-muted-foreground">{t("leave:balance.used")}</p>
            <p className="text-lg font-bold tabular-nums text-foreground">
              {detailSummary?.usedDays ?? historyRow?.usedDays ?? 0}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/20 p-3 text-center">
            <p className="text-[11px] text-muted-foreground">{t("leave:balance.pending")}</p>
            <p className="text-lg font-bold tabular-nums text-warning">
              {detailSummary?.pendingDays ?? historyRow?.pendingDays ?? 0}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/20 p-3 text-center">
            <p className="text-[11px] text-muted-foreground">{t("leave:balance.remaining")}</p>
            <p className="text-lg font-bold tabular-nums text-primary">
              {detailSummary?.remainingDays ?? historyRow?.remainingDays ?? 0}
            </p>
          </div>
        </div>

        <DataTablePage<ILeaveBalanceAdjustment>
          variant="card"
          density="compact"
          title={t("leave:balance.historyTitle")}
          columns={columns}
          data={detailSummary?.adjustments ?? []}
          isLoading={isLoading}
          keyExtractor={(adj) => adj.id}
          emptyState={{
            title: t("leave:balance.historyEmpty", { year }),
          }}
        />
      </div>
    </AppDrawer>
  )
}
