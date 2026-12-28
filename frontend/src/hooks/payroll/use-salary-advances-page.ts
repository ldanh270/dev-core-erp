import {
  PAYROLL_SCOPE_TYPE,
  type PayrollScopeType,
  SALARY_ADVANCE_STATUS,
  SALARY_ADVANCE_STATUS_LABELS,
  type SalaryAdvanceStatus,
} from "@/config/entities/payroll.config"
import {
  useApproveSalaryAdvance,
  useCancelPersonalAdvance,
  useCreateAdvanceBatch,
  useDisburseAdvanceBatch,
  useDisburseSalaryAdvance,
  useMySalaryAdvances,
  usePreviewAdvanceBatch,
  useRejectSalaryAdvance,
  useRequestPersonalAdvance,
  useSalaryAdvanceBatches,
  useSalaryAdvances,
  useSettleAdvanceOutsidePayroll,
  useTerminatedAdvanceDebt,
} from "@/hooks/payroll/use-salary-advances"
import { usePermission } from "@/hooks/use-permission"
import type { IPayrollScopeTargets, IPreviewAdvanceBatchResult } from "@/types/payroll.types"

import { useCallback, useMemo, useState } from "react"

/** Safely resolves localized label for a `SalaryAdvanceStatus` without dynamic object indexing. */
export function getSalaryAdvanceStatusLabel(status: SalaryAdvanceStatus): string {
  switch (status) {
    case SALARY_ADVANCE_STATUS.PENDING:
      return SALARY_ADVANCE_STATUS_LABELS.PENDING
    case SALARY_ADVANCE_STATUS.APPROVED:
      return SALARY_ADVANCE_STATUS_LABELS.APPROVED
    case SALARY_ADVANCE_STATUS.DISBURSED:
      return SALARY_ADVANCE_STATUS_LABELS.DISBURSED
    case SALARY_ADVANCE_STATUS.PARTIALLY_DEDUCTED:
      return SALARY_ADVANCE_STATUS_LABELS.PARTIALLY_DEDUCTED
    case SALARY_ADVANCE_STATUS.FULLY_DEDUCTED:
      return SALARY_ADVANCE_STATUS_LABELS.FULLY_DEDUCTED
    case SALARY_ADVANCE_STATUS.REJECTED:
      return SALARY_ADVANCE_STATUS_LABELS.REJECTED
    case SALARY_ADVANCE_STATUS.CANCELLED:
      return SALARY_ADVANCE_STATUS_LABELS.CANCELLED
  }
}

/** Maps a `SalaryAdvanceStatus` to its `StatusPill` visual tone. */
export function getAdvanceStatusVariant(
  status: SalaryAdvanceStatus,
): "info" | "success" | "danger" | "neutral" {
  switch (status) {
    case SALARY_ADVANCE_STATUS.FULLY_DEDUCTED:
    case SALARY_ADVANCE_STATUS.DISBURSED:
      return "success"
    case SALARY_ADVANCE_STATUS.APPROVED:
    case SALARY_ADVANCE_STATUS.PARTIALLY_DEDUCTED:
      return "info"
    case SALARY_ADVANCE_STATUS.REJECTED:
      return "danger"
    default:
      return "neutral"
  }
}

/**
 * Encapsulates queries, mutations, active debt soft-warning metrics, and modal workflows
 * for the `SalaryAdvances` page.
 *
 * @returns Permission flags, table data, debt metrics, and modal/action handlers.
 */
export function useSalaryAdvancesPage() {
  const { hasPermission } = usePermission()
  const canManage = hasPermission("payroll.read")
  const canApprove = hasPermission("payroll.approve")

  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1

  const { data: myAdvances } = useMySalaryAdvances()
  const { data: allAdvances } = useSalaryAdvances()
  const { data: batches } = useSalaryAdvanceBatches()
  const { data: terminatedDebts } = useTerminatedAdvanceDebt()

  const requestMutation = useRequestPersonalAdvance()
  const cancelMutation = useCancelPersonalAdvance()
  const approveMutation = useApproveSalaryAdvance()
  const rejectMutation = useRejectSalaryAdvance()
  const disburseMutation = useDisburseSalaryAdvance()
  const disburseBatchMutation = useDisburseAdvanceBatch()
  const settleMutation = useSettleAdvanceOutsidePayroll()
  const previewBatchMutation = usePreviewAdvanceBatch()
  const createBatchMutation = useCreateAdvanceBatch()

  // Personal request modal state
  const [reqOpen, setReqOpen] = useState(false)
  const [reqAmount, setReqAmount] = useState("")
  const [reqMonth, setReqMonth] = useState(currentMonth)
  const [reqYear, setReqYear] = useState(currentYear)
  const [reqReason, setReqReason] = useState("")

  // Company batch modal state
  const [batchOpen, setBatchOpen] = useState(false)
  const [batchName, setBatchName] = useState("")
  const [batchMonth, setBatchMonth] = useState(currentMonth)
  const [batchYear, setBatchYear] = useState(currentYear)
  const [batchFormula, setBatchFormula] = useState("ROUND(baseSalary * 0.4, 0)")
  const [batchReason, setBatchReason] = useState("")
  const [batchScopeType, setBatchScopeType] = useState<PayrollScopeType>(PAYROLL_SCOPE_TYPE.ALL)
  const [batchTargets, setBatchTargets] = useState<IPayrollScopeTargets>({})
  const [autoDisburse, setAutoDisburse] = useState(false)
  const [batchPreview, setBatchPreview] = useState<IPreviewAdvanceBatchResult | null>(null)

  const outstandingDebtByEmployee = useMemo(() => {
    const map = new Map<string, number>()
    for (const adv of allAdvances ?? []) {
      if (
        adv.status === SALARY_ADVANCE_STATUS.DISBURSED ||
        adv.status === SALARY_ADVANCE_STATUS.PARTIALLY_DEDUCTED
      ) {
        map.set(adv.employeeId, (map.get(adv.employeeId) ?? 0) + Number(adv.remainingAmount ?? 0))
      }
    }
    return map
  }, [allAdvances])

  const myOutstandingDebt = useMemo(
    () =>
      (myAdvances ?? []).reduce((sum, adv) => {
        if (
          adv.status === SALARY_ADVANCE_STATUS.DISBURSED ||
          adv.status === SALARY_ADVANCE_STATUS.PARTIALLY_DEDUCTED
        ) {
          return sum + Number(adv.remainingAmount ?? 0)
        }
        return sum
      }, 0),
    [myAdvances],
  )

  const myBaseSalary = useMemo(() => {
    const raw = myAdvances?.find((a) => a.employee?.salaryConfigs?.[0]?.baseSalary)?.employee
      ?.salaryConfigs?.[0]?.baseSalary
    return raw ? Number(raw) : 0
  }, [myAdvances])

  const handleRequestSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      await requestMutation.mutateAsync({
        amount: Number(reqAmount),
        deductStartMonth: reqMonth,
        deductStartYear: reqYear,
        reason: reqReason.trim(),
      })
      setReqOpen(false)
      setReqAmount("")
      setReqReason("")
    },
    [reqAmount, reqMonth, reqReason, reqYear, requestMutation],
  )

  const handleBatchPreview = useCallback(async () => {
    const res = await previewBatchMutation.mutateAsync({
      name: batchName.trim() || "Đợt tạm ứng",
      deductStartMonth: batchMonth,
      deductStartYear: batchYear,
      formula: batchFormula.trim(),
      reason: batchReason.trim() || "Tạm ứng theo đợt",
      scopeType: batchScopeType,
      targets: batchTargets,
    })
    setBatchPreview(res)
  }, [
    batchFormula,
    batchMonth,
    batchName,
    batchReason,
    batchScopeType,
    batchTargets,
    batchYear,
    previewBatchMutation,
  ])

  const handleBatchSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      await createBatchMutation.mutateAsync({
        name: batchName.trim(),
        deductStartMonth: batchMonth,
        deductStartYear: batchYear,
        formula: batchFormula.trim(),
        reason: batchReason.trim(),
        scopeType: batchScopeType,
        targets: batchTargets,
        autoApproveAndDisburse: autoDisburse,
      })
      setBatchOpen(false)
      setBatchName("")
      setBatchReason("")
      setBatchPreview(null)
    },
    [
      autoDisburse,
      batchFormula,
      batchMonth,
      batchName,
      batchReason,
      batchScopeType,
      batchTargets,
      batchYear,
      createBatchMutation,
    ],
  )

  return {
    canManage,
    canApprove,
    myAdvances: myAdvances ?? [],
    allAdvances: allAdvances ?? [],
    batches: batches ?? [],
    terminatedDebts: terminatedDebts ?? [],
    outstandingDebtByEmployee,
    openPersonalRequest: () => setReqOpen(true),
    openBatchModal: () => setBatchOpen(true),
    onCancelAdvance: (id: string) => cancelMutation.mutate(id),
    onApproveAdvance: (id: string) => approveMutation.mutate(id),
    onRejectAdvance: (id: string) =>
      rejectMutation.mutate({ id, reason: "Không đủ điều kiện" }),
    onDisburseAdvance: (id: string) => disburseMutation.mutate(id),
    onDisburseBatch: (batchId: string) => disburseBatchMutation.mutate(batchId),
    onSettleOutside: (id: string) =>
      settleMutation.mutate({ id, reason: "Thu hồi tiền mặt khi thanh lý hợp đồng" }),
    personalDialogProps: {
      open: reqOpen,
      onOpenChange: setReqOpen,
      currentYear,
      amount: reqAmount,
      onAmountChange: setReqAmount,
      month: reqMonth,
      onMonthChange: setReqMonth,
      year: reqYear,
      onYearChange: setReqYear,
      reason: reqReason,
      onReasonChange: setReqReason,
      myOutstandingDebt,
      myBaseSalary,
      isSubmitting: requestMutation.isPending,
      onSubmit: handleRequestSubmit,
    },
    batchDialogProps: {
      open: batchOpen,
      onOpenChange: setBatchOpen,
      currentYear,
      canApprove,
      name: batchName,
      onNameChange: setBatchName,
      month: batchMonth,
      onMonthChange: setBatchMonth,
      year: batchYear,
      onYearChange: setBatchYear,
      formula: batchFormula,
      onFormulaChange: setBatchFormula,
      reason: batchReason,
      onReasonChange: setBatchReason,
      scopeType: batchScopeType,
      onScopeTypeChange: setBatchScopeType,
      targets: batchTargets,
      onTargetsChange: setBatchTargets,
      autoDisburse,
      onAutoDisburseChange: setAutoDisburse,
      preview: batchPreview,
      isPreviewPending: previewBatchMutation.isPending,
      isSubmitting: createBatchMutation.isPending,
      onPreview: handleBatchPreview,
      onSubmit: handleBatchSubmit,
    },
  }
}
