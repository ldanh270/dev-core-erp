import { useLocale } from "@/hooks/use-locale"
import type { IPayslip } from "@/types/payroll.types"

import { useCallback, useState } from "react"

/**
 * Manages discrepancy feedback dialog state and normalized breakdown collections
 * rendered inside `PayslipDetailContent`.
 *
 * @param payslip - Active payslip record being inspected, or `null` when unavailable.
 * @returns Translation helper, feedback dialog controls, and memo-safe section arrays.
 */
export function usePayslipDetailContent(payslip: IPayslip | null) {
  const { t } = useLocale()
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [feedbackDate, setFeedbackDate] = useState("")

  const openFeedback = useCallback(
    (date?: string) => {
      setFeedbackDate(date ?? payslip?.dailyWorkLogs?.[0]?.date ?? "")
      setFeedbackOpen(true)
    },
    [payslip?.dailyWorkLogs],
  )

  return {
    t,
    feedbackOpen,
    setFeedbackOpen,
    feedbackDate,
    openFeedback,
    dailyWorkLogs: payslip?.dailyWorkLogs ?? [],
    advanceDeductions: payslip?.advanceDeductions ?? [],
    partTimeBreakdown: payslip?.partTimeBreakdown ?? [],
    hasAdvanceDeducted: Number(payslip?.totalAdvanceDeducted ?? 0) > 0,
  }
}

/**
 * Resolves localized drawer metadata (title and period subtitle) for `PayslipDetailPage`.
 *
 * @param payslip - Active payslip record displayed in the slide-over sheet, or `null`.
 * @returns Translation helper and formatted drawer period description when period data exists.
 */
export function usePayslipDetailPage(payslip: IPayslip | null) {
  const { t } = useLocale()
  const periodMonth = payslip?.periodMonth ?? payslip?.payroll?.periodMonth
  const periodYear = payslip?.periodYear ?? payslip?.payroll?.periodYear

  const periodDescription =
    payslip && periodMonth
      ? t("payroll:managementPayslips.payslipDetail.periodDescription", {
          month: periodMonth,
          year: periodYear ?? "",
        })
      : undefined

  return {
    t,
    periodDescription,
  }
}
