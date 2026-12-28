import { PAYROLL_AUDIT_ACTION, PAYROLL_STATUS } from "@/config/entities/payroll.config"
import {
  useApprovePayroll,
  useDeletePayroll,
  useMarkPayrollPaid,
  usePayrollAuditLogs,
  usePayrollDetails,
  useRecalculatePayroll,
  useRejectPayroll,
  useReopenPayroll,
  useSubmitPayroll,
  useUpdatePayrollCellFormula,
  useUpdatePayrollColumnFormula,
} from "@/hooks/payroll/use-payrolls"
import type { IPayrollItem, IPayslipDetail, IPayslipWithEmployee } from "@/types/payroll.types"

import { useCallback, useMemo, useState } from "react"

/** Currently highlighted column header or individual cell in the payroll Excel matrix. */
export type SelectedMatrixTarget =
  | { kind: "column"; item: IPayrollItem }
  | { kind: "cell"; payslip: IPayslipWithEmployee; item: IPayrollItem; detail: IPayslipDetail }
  | null

/** Audit metadata shown when hovering an overridden column or cell indicator. */
export interface IOverrideAuditSummary {
  reason: string
  actor: string
}

/** Maps a `PayrollStatus` string to its `StatusPill` variant. */
export function getPayrollStatusVariant(
  status: string,
): "info" | "success" | "danger" | "neutral" {
  switch (status) {
    case PAYROLL_STATUS.APPROVED:
    case PAYROLL_STATUS.PAID:
      return "success"
    case PAYROLL_STATUS.DRAFT:
    case PAYROLL_STATUS.PENDING_APPROVAL:
      return "info"
    case PAYROLL_STATUS.REJECTED:
      return "danger"
    default:
      return "neutral"
  }
}

/**
 * Encapsulates data loading, lifecycle mutations, audit-reason tooltip maps,
 * column totals, and dialog states for `PayrollDetailSheet`.
 *
 * @param payrollId - Selected payroll CUID, or `null` when closed.
 * @param onClose - Callback invoked after closing or deleting the draft payroll.
 * @returns Reactive payroll detail state, derived matrix summaries, and action handlers.
 */
export function usePayrollDetailSheet(payrollId: string | null, onClose: () => void) {
  const { data: payroll, isLoading } = usePayrollDetails(payrollId || "")
  const [selectedPayslip, setSelectedPayslip] = useState<IPayslipWithEmployee | null>(null)
  const [selectedTarget, setSelectedTarget] = useState<SelectedMatrixTarget>(null)
  const [auditOpen, setAuditOpen] = useState(false)
  const [inputsInspectorOpen, setInputsInspectorOpen] = useState(false)

  // Formula edit modal state
  const [formulaModalOpen, setFormulaModalOpen] = useState(false)
  const [editingFormula, setEditingFormula] = useState("")
  const [editReason, setEditReason] = useState("")

  // Recalculate & Reject modal states
  const [recalcOpen, setRecalcOpen] = useState(false)
  const [recalcReason, setRecalcReason] = useState("")
  const [rejectOpen, setRejectOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState("")

  const isEditable =
    payroll?.status === PAYROLL_STATUS.DRAFT || payroll?.status === PAYROLL_STATUS.REJECTED

  const items = useMemo(() => payroll?.items ?? [], [payroll?.items])
  const payslips = useMemo(() => payroll?.payslips ?? [], [payroll?.payslips])

  const hasAnyOverride = useMemo(
    () =>
      items.some((item) => Boolean(item.overrideFormula)) ||
      payslips.some((ps) => (ps.details ?? []).some((d) => Boolean(d.overrideFormula))),
    [items, payslips],
  )

  const { data: auditLogs } = usePayrollAuditLogs(payrollId || "", auditOpen || hasAnyOverride)

  const latestColumnOverrideAudit = useMemo(() => {
    const map = new Map<string, IOverrideAuditSummary>()
    for (const log of auditLogs ?? []) {
      if (
        log.action === PAYROLL_AUDIT_ACTION.COLUMN_FORMULA_UPDATED &&
        log.targetCode &&
        !map.has(log.targetCode)
      ) {
        map.set(log.targetCode, { reason: log.reason, actor: log.actedBy?.fullName ?? "HR" })
      }
    }
    return map
  }, [auditLogs])

  const latestCellOverrideAudit = useMemo(() => {
    const map = new Map<string, IOverrideAuditSummary>()
    for (const log of auditLogs ?? []) {
      if (
        log.action === PAYROLL_AUDIT_ACTION.CELL_FORMULA_UPDATED &&
        log.payslipId &&
        log.targetCode
      ) {
        const key = `${log.payslipId}:${log.targetCode}`
        if (!map.has(key)) {
          map.set(key, { reason: log.reason, actor: log.actedBy?.fullName ?? "HR" })
        }
      }
    }
    return map
  }, [auditLogs])

  const columnTotals = useMemo(() => {
    const totals = new Map<string, number>()
    for (const ps of payslips) {
      for (const detail of ps.details ?? []) {
        if (detail.payrollItemId) {
          totals.set(
            detail.payrollItemId,
            (totals.get(detail.payrollItemId) ?? 0) + Number(detail.value),
          )
        }
      }
    }
    return totals
  }, [payslips])

  const updateColumnMutation = useUpdatePayrollColumnFormula(payrollId || "")
  const updateCellMutation = useUpdatePayrollCellFormula(payrollId || "")
  const recalcMutation = useRecalculatePayroll(payrollId || "")
  const submitMutation = useSubmitPayroll()
  const approveMutation = useApprovePayroll()
  const rejectMutation = useRejectPayroll()
  const reopenMutation = useReopenPayroll()
  const payMutation = useMarkPayrollPaid()
  const deleteMutation = useDeletePayroll()

  const openFormulaEditor = useCallback(
    (target: SelectedMatrixTarget) => {
      if (!target || !isEditable) return
      setSelectedTarget(target)
      if (target.kind === "column") {
        setEditingFormula(target.item.overrideFormula ?? target.item.formulaSnapshot)
      } else {
        setEditingFormula(
          target.detail.overrideFormula ??
            target.detail.formulaUsed ??
            target.item.overrideFormula ??
            target.item.formulaSnapshot,
        )
      }
      setEditReason("")
      setFormulaModalOpen(true)
    },
    [isEditable],
  )

  const handleSaveFormula = useCallback(
    async (resetToDefault = false) => {
      if (!selectedTarget || editReason.trim().length < 5) return
      const nextFormula = resetToDefault ? null : editingFormula.trim()

      if (selectedTarget.kind === "column") {
        await updateColumnMutation.mutateAsync({
          itemId: selectedTarget.item.id,
          formula: nextFormula,
          reason: editReason.trim(),
        })
      } else if (selectedTarget.detail.id) {
        await updateCellMutation.mutateAsync({
          payslipId: selectedTarget.payslip.id,
          detailId: selectedTarget.detail.id,
          formula: nextFormula,
          reason: editReason.trim(),
        })
      }
      setFormulaModalOpen(false)
      setEditReason("")
    },
    [editReason, editingFormula, selectedTarget, updateCellMutation, updateColumnMutation],
  )

  const handleRecalculate = useCallback(async () => {
    if (recalcReason.trim().length < 5) return
    await recalcMutation.mutateAsync({ reason: recalcReason.trim() })
    setRecalcOpen(false)
    setRecalcReason("")
  }, [recalcMutation, recalcReason])

  const handleReject = useCallback(async () => {
    if (!payroll || rejectReason.trim().length < 3) return
    await rejectMutation.mutateAsync({ id: payroll.id, reason: rejectReason.trim() })
    setRejectOpen(false)
    setRejectReason("")
  }, [payroll, rejectMutation, rejectReason])

  const handleDelete = useCallback(async () => {
    if (!payroll) return
    await deleteMutation.mutateAsync(payroll.id)
    onClose()
  }, [deleteMutation, onClose, payroll])

  const activeFormulaBarText = useMemo(() => {
    if (!selectedTarget) return ""
    if (selectedTarget.kind === "column") {
      return selectedTarget.item.overrideFormula ?? selectedTarget.item.formulaSnapshot
    }
    return (
      selectedTarget.detail.overrideFormula ??
      selectedTarget.detail.formulaUsed ??
      selectedTarget.item.overrideFormula ??
      selectedTarget.item.formulaSnapshot
    )
  }, [selectedTarget])

  return {
    payroll,
    isLoading,
    isEditable,
    items,
    payslips,
    columnTotals,
    auditLogs: auditLogs ?? [],
    latestColumnOverrideAudit,
    latestCellOverrideAudit,
    selectedPayslip,
    setSelectedPayslip,
    selectedTarget,
    setSelectedTarget,
    activeFormulaBarText,
    auditOpen,
    setAuditOpen,
    inputsInspectorOpen,
    setInputsInspectorOpen,
    formulaModalOpen,
    setFormulaModalOpen,
    editingFormula,
    setEditingFormula,
    editReason,
    setEditReason,
    isSavingFormula: updateColumnMutation.isPending || updateCellMutation.isPending,
    openFormulaEditor,
    handleSaveFormula,
    recalcOpen,
    setRecalcOpen,
    recalcReason,
    setRecalcReason,
    isRecalculating: recalcMutation.isPending,
    handleRecalculate,
    rejectOpen,
    setRejectOpen,
    rejectReason,
    setRejectReason,
    isRejecting: rejectMutation.isPending,
    handleReject,
    handleDelete,
    isDeleting: deleteMutation.isPending,
    submitPayroll: () => payroll && submitMutation.mutate(payroll.id),
    isSubmitting: submitMutation.isPending,
    approvePayroll: () => payroll && approveMutation.mutate(payroll.id),
    isApproving: approveMutation.isPending,
    reopenPayroll: () => payroll && reopenMutation.mutate(payroll.id),
    isReopening: reopenMutation.isPending,
    markPaid: () => payroll && payMutation.mutate(payroll.id),
    isPaying: payMutation.isPending,
  }
}
