import {
  type ILeaveSummaryRow,
  buildLeaveAdjustmentColumns,
  buildLeaveSummaryColumns,
} from "@/components/features/application/leaves-summary-columns"
import { useMyLeaveBalance } from "@/hooks/leave/use-leave"
import { useLocale } from "@/hooks/use-locale"

import { useMemo } from "react"

/**
 * Fetches the signed-in employee's current-year leave balance and memoizes
 * summary rows, adjustment ledger rows, and localized table column definitions.
 *
 * @returns Translation helper, active year, balance eligibility copy, table data, columns, and loading state.
 */
export function useLeavesSummaryTab() {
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

  const columns = useMemo(() => buildLeaveSummaryColumns(t), [t])
  const adjustmentColumns = useMemo(() => buildLeaveAdjustmentColumns(t), [t])
  const adjustments = balance?.adjustments ?? []
  const description =
    balance && !balance.isEligible
      ? t("leave:balance.notEligibleHint")
      : t("leave:balance.subtitle")

  return {
    t,
    currentYear,
    description,
    rows,
    columns,
    adjustments,
    adjustmentColumns,
    isLoading,
  }
}
