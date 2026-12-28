import { ExportButton, StatusPill } from "@/components/common"
import { ExcelFormulaInput } from "@/components/features/payroll/ExcelFormulaInput"
import { PayslipDetailPage } from "@/components/features/payroll/PayslipDetailPage"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import {
  COMPONENT_TYPE,
  PAYROLL_SCOPE_LABELS,
  PAYROLL_STATUS,
  getPayrollStatusLabel,
} from "@/config/entities/payroll.config"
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
import { cn, formatCurrency } from "@/lib/utils"
import type { IPayrollItem, IPayslipDetail, IPayslipWithEmployee } from "@/types/payroll.types"
import { exportPayrollDetails } from "@/utils/payroll/payroll-export.util"

import { useMemo, useState } from "react"

import {
  CheckCircle2,
  CreditCard,
  Eye,
  FunctionSquare,
  History,
  Pencil,
  RefreshCw,
  RotateCcw,
  Send,
  Trash2,
  XCircle,
} from "lucide-react"

const getPayrollStatusVariant = (status: string): "info" | "success" | "danger" | "neutral" => {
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

interface IPayrollDetailSheetProps {
  payrollId: string | null
  onClose: () => void
}

type SelectedMatrixTarget =
  | { kind: "column"; item: IPayrollItem }
  | { kind: "cell"; payslip: IPayslipWithEmployee; item: IPayrollItem; detail: IPayslipDetail }
  | null

/**
 * Full-width Excel-style Payroll Matrix Sheet:
 * - Header KPIs rolled up from Payslips
 * - Interactive Formula Bar with HyperFormula autocomplete & mandatory-reason audited edits
 * - Union `PayrollItem` columns (empty `—` for non-applicable template columns)
 * - Audit log drawer & full lifecycle actions (Submit, Approve, Reject, Reopen, Pay, Delete)
 */
export function PayrollDetailSheet({ payrollId, onClose }: IPayrollDetailSheetProps) {
  const { data: payroll, isLoading } = usePayrollDetails(payrollId || "")
  const [selectedPayslip, setSelectedPayslip] = useState<IPayslipWithEmployee | null>(null)
  const [selectedTarget, setSelectedTarget] = useState<SelectedMatrixTarget>(null)
  const [auditOpen, setAuditOpen] = useState(false)
  const [inputsInspectorOpen, setInputsInspectorOpen] = useState(false)

  // Formula edit modal state
  const [formulaModalOpen, setFormulaModalOpen] = useState(false)
  const [editingFormula, setEditingFormula] = useState("")
  const [editReason, setEditReason] = useState("")

  // Recalculate modal state
  const [recalcOpen, setRecalcOpen] = useState(false)
  const [recalcReason, setRecalcReason] = useState("")

  // Reject modal state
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
    const map = new Map<string, { reason: string; actor: string }>()
    for (const log of auditLogs ?? []) {
      if (log.action === "COLUMN_FORMULA_UPDATED" && log.targetCode && !map.has(log.targetCode)) {
        map.set(log.targetCode, { reason: log.reason, actor: log.actedBy?.fullName ?? "HR" })
      }
    }
    return map
  }, [auditLogs])

  const latestCellOverrideAudit = useMemo(() => {
    const map = new Map<string, { reason: string; actor: string }>()
    for (const log of auditLogs ?? []) {
      if (log.action === "CELL_FORMULA_UPDATED" && log.payslipId && log.targetCode) {
        const key = `${log.payslipId}:${log.targetCode}`
        if (!map.has(key)) {
          map.set(key, { reason: log.reason, actor: log.actedBy?.fullName ?? "HR" })
        }
      }
    }
    return map
  }, [auditLogs])

  const updateColumnMutation = useUpdatePayrollColumnFormula(payrollId || "")
  const updateCellMutation = useUpdatePayrollCellFormula(payrollId || "")
  const recalcMutation = useRecalculatePayroll(payrollId || "")
  const submitMutation = useSubmitPayroll()
  const approveMutation = useApprovePayroll()
  const rejectMutation = useRejectPayroll()
  const reopenMutation = useReopenPayroll()
  const payMutation = useMarkPayrollPaid()
  const deleteMutation = useDeletePayroll()

  // Compute footer column totals directly from payslips
  const columnTotals = useMemo(() => {
    const totals = new Map<string, number>()
    for (const ps of payslips) {
      for (const d of ps.details ?? []) {
        if (d.payrollItemId) {
          totals.set(d.payrollItemId, (totals.get(d.payrollItemId) ?? 0) + Number(d.value))
        }
      }
    }
    return totals
  }, [payslips])

  const openFormulaEditor = (target: SelectedMatrixTarget) => {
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
  }

  const handleSaveFormula = async (resetToDefault = false) => {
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
  }

  const handleRecalculate = async () => {
    if (recalcReason.trim().length < 5) return
    await recalcMutation.mutateAsync({ reason: recalcReason.trim() })
    setRecalcOpen(false)
    setRecalcReason("")
  }

  const handleReject = async () => {
    if (!payroll || rejectReason.trim().length < 3) return
    await rejectMutation.mutateAsync({ id: payroll.id, reason: rejectReason.trim() })
    setRejectOpen(false)
    setRejectReason("")
  }

  const handleDelete = async () => {
    if (!payroll) return
    await deleteMutation.mutateAsync(payroll.id)
    onClose()
  }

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

  return (
    <>
      <Sheet
        open={Boolean(payrollId)}
        onOpenChange={(open) => {
          if (!open) onClose()
        }}
      >
        <SheetContent className="w-[98vw] max-w-[98vw]! overflow-y-auto p-5 sm:p-6">
          <SheetHeader className="mb-4 p-0 flex flex-row items-center justify-between">
            <SheetTitle className="text-xl font-bold flex items-center gap-3">
              <span>{payroll?.name || "Chi tiết bảng lương"}</span>
              {payroll && (
                <StatusPill
                  label={getPayrollStatusLabel(payroll.status)}
                  variant={getPayrollStatusVariant(payroll.status)}
                />
              )}
              {payroll?.scopeType && (
                <Badge variant="outline" className="text-xs font-normal">
                  {PAYROLL_SCOPE_LABELS[payroll.scopeType] ?? payroll.scopeType}
                </Badge>
              )}
            </SheetTitle>
          </SheetHeader>

          {isLoading ? (
            <div className="flex items-center justify-center h-48">
              <p className="text-muted-foreground">Đang tải ma trận bảng lương...</p>
            </div>
          ) : !payroll ? (
            <div className="flex items-center justify-center h-48">
              <p className="text-muted-foreground">Không tìm thấy dữ liệu bảng lương.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Top KPI Rollup Strip (computed from Payslips) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="rounded-xl border border-border bg-card p-3">
                  <div className="text-[11px] uppercase text-muted-foreground">Nhân viên</div>
                  <div className="text-lg font-bold mt-0.5">{payroll.employeeCount ?? payslips.length}</div>
                </div>
                <div className="rounded-xl border border-border bg-card p-3">
                  <div className="text-[11px] uppercase text-muted-foreground">Tổng thu nhập</div>
                  <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-nums">
                    {formatCurrency(payroll.totalAdditions ?? 0)}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-card p-3">
                  <div className="text-[11px] uppercase text-muted-foreground">Tổng khấu trừ</div>
                  <div className="text-lg font-bold text-destructive mt-0.5 tabular-nums">
                    {formatCurrency(payroll.totalDeductions ?? 0)}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-card p-3">
                  <div className="text-[11px] uppercase text-muted-foreground">Tổng lương Net</div>
                  <div className="text-lg font-bold text-foreground mt-0.5 tabular-nums">
                    {formatCurrency(payroll.totalNet ?? payroll.totalAmount)}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-card p-3">
                  <div className="text-[11px] uppercase text-muted-foreground">Tạm ứng đã trừ</div>
                  <div className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-0.5 tabular-nums">
                    {formatCurrency(payroll.totalAdvanceDeducted ?? 0)}
                  </div>
                </div>
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-3">
                  <div className="text-[11px] uppercase text-primary font-semibold">
                    Tổng thực nhận
                  </div>
                  <div className="text-lg font-bold text-primary mt-0.5 tabular-nums">
                    {formatCurrency(payroll.totalTakeHome ?? payroll.totalAmount)}
                  </div>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {isEditable && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full gap-1.5"
                      onClick={() => setRecalcOpen(true)}
                    >
                      <RefreshCw className="size-3.5" /> Tính lại từ nguồn
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full gap-1.5"
                    onClick={() => setAuditOpen(true)}
                  >
                    <History className="size-3.5" /> Lịch sử chỉnh sửa
                  </Button>
                  <ExportButton
                    onExport={(format) => exportPayrollDetails(payroll, format)}
                    disabled={payslips.length === 0}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {payroll.status === PAYROLL_STATUS.DRAFT && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10"
                        onClick={handleDelete}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="size-3.5" /> Xóa nháp
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full gap-1.5"
                        onClick={() => submitMutation.mutate(payroll.id)}
                        disabled={submitMutation.isPending}
                      >
                        <Send className="size-3.5" /> Gửi duyệt
                      </Button>
                      <Button
                        size="sm"
                        className="rounded-full gap-1.5"
                        onClick={() => approveMutation.mutate(payroll.id)}
                        disabled={approveMutation.isPending}
                      >
                        <CheckCircle2 className="size-3.5" /> Phê duyệt
                      </Button>
                    </>
                  )}
                  {payroll.status === PAYROLL_STATUS.PENDING_APPROVAL && (
                    <>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="rounded-full gap-1.5"
                        onClick={() => setRejectOpen(true)}
                      >
                        <XCircle className="size-3.5" /> Từ chối
                      </Button>
                      <Button
                        size="sm"
                        className="rounded-full gap-1.5"
                        onClick={() => approveMutation.mutate(payroll.id)}
                        disabled={approveMutation.isPending}
                      >
                        <CheckCircle2 className="size-3.5" /> Phê duyệt
                      </Button>
                    </>
                  )}
                  {payroll.status === PAYROLL_STATUS.REJECTED && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full gap-1.5"
                      onClick={() => reopenMutation.mutate(payroll.id)}
                      disabled={reopenMutation.isPending}
                    >
                      <RotateCcw className="size-3.5" /> Mở lại nháp
                    </Button>
                  )}
                  {payroll.status === PAYROLL_STATUS.APPROVED && (
                    <Button
                      size="sm"
                      className="rounded-full gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={() => payMutation.mutate(payroll.id)}
                      disabled={payMutation.isPending}
                    >
                      <CreditCard className="size-3.5" /> Xác nhận thanh toán (Chốt tạm ứng)
                    </Button>
                  )}
                </div>
              </div>

              {/* Interactive Excel Formula Bar */}
              <div className="rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-primary shrink-0 min-w-44">
                  <FunctionSquare className="size-4" />
                  {selectedTarget ? (
                    selectedTarget.kind === "column" ? (
                      <span>Cột: {selectedTarget.item.name}</span>
                    ) : (
                      <span>
                        {selectedTarget.payslip.employee?.fullName} › {selectedTarget.item.name}
                      </span>
                    )
                  ) : (
                    <span className="text-muted-foreground font-normal">
                      Click tiêu đề cột hoặc ô để xem / sửa công thức Excel
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-52 font-mono text-xs bg-background border border-border rounded-lg px-3 py-1.5 truncate">
                  {selectedTarget ? activeFormulaBarText : "fx —"}
                </div>

                {selectedTarget?.kind === "cell" && selectedTarget.payslip.systemContextSnapshot && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full gap-1.5 shrink-0 h-8"
                    onClick={() => setInputsInspectorOpen(true)}
                  >
                    <Eye className="size-3.5" /> Xem đầu vào
                  </Button>
                )}

                {selectedTarget && isEditable && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full gap-1.5 shrink-0 h-8"
                    onClick={() => openFormulaEditor(selectedTarget)}
                  >
                    <Pencil className="size-3.5" /> Sửa công thức
                  </Button>
                )}
              </div>

              {/* Excel-style Matrix Grid */}
              <div className="border border-border rounded-xl bg-card overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-muted/60 border-b border-border">
                      <th className="sticky left-0 z-20 bg-muted px-3 py-2.5 text-center font-semibold text-muted-foreground border-r border-border w-10">
                        #
                      </th>
                      <th className="sticky left-10 z-20 bg-muted px-3 py-2.5 text-left font-semibold text-foreground border-r border-border min-w-48">
                        Nhân viên
                      </th>
                      {items.map((item) => {
                        const isColSelected =
                          selectedTarget?.kind === "column" && selectedTarget.item.id === item.id
                        const colAudit = item.overrideFormula
                          ? latestColumnOverrideAudit.get(item.code)
                          : undefined
                        const colOverrideNote = colAudit
                          ? `Ghi đè cột bởi ${colAudit.actor}: "${colAudit.reason}"`
                          : "Cột đã được ghi đè công thức"
                        return (
                          <th
                            key={item.id}
                            onClick={() => setSelectedTarget({ kind: "column", item })}
                            title={`Mã: ${item.code} | Công thức: ${item.overrideFormula ?? item.formulaSnapshot}${item.overrideFormula ? ` | ${colOverrideNote}` : ""}`}
                            className={cn(
                              "px-3 py-2.5 text-right font-semibold border-r border-border whitespace-nowrap cursor-pointer transition-colors min-w-32 relative",
                              item.type === COMPONENT_TYPE.ADDITION
                                ? "text-emerald-700 dark:text-emerald-400"
                                : item.type === COMPONENT_TYPE.DEDUCTION
                                  ? "text-rose-700 dark:text-rose-400"
                                  : "text-muted-foreground",
                              isColSelected && "ring-2 ring-inset ring-primary bg-primary/10",
                            )}
                          >
                            <div className="flex flex-col items-end">
                              <span>{item.name}</span>
                              <span className="font-mono text-[10px] opacity-70">{item.code}</span>
                            </div>
                            {item.overrideFormula && (
                              <span
                                className="absolute top-0 right-0 size-2 bg-amber-500 rounded-bl"
                                title={colOverrideNote}
                              />
                            )}
                          </th>
                        )
                      })}
                      <th className="px-3 py-2.5 text-right font-semibold text-emerald-700 dark:text-emerald-400 border-r border-border whitespace-nowrap min-w-32 bg-emerald-500/5">
                        Tổng thu nhập
                      </th>
                      <th className="px-3 py-2.5 text-right font-semibold text-destructive border-r border-border whitespace-nowrap min-w-32 bg-destructive/5">
                        Tổng khấu trừ
                      </th>
                      <th className="px-3 py-2.5 text-right font-semibold text-foreground border-r border-border whitespace-nowrap min-w-32">
                        Lương Net
                      </th>
                      <th className="px-3 py-2.5 text-right font-semibold text-amber-700 dark:text-amber-400 border-r border-border whitespace-nowrap min-w-28">
                        Tạm ứng
                      </th>
                      <th className="sticky right-0 z-20 bg-muted px-3 py-2.5 text-right font-bold text-primary whitespace-nowrap min-w-36 border-l border-primary/20 shadow-[-6px_0_12px_-6px_rgba(0,0,0,0.12)]">
                        Thực nhận
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border">
                    {payslips.map((ps, rowIdx) => {
                      const detailByItemId = new Map(
                        (ps.details ?? [])
                          .filter((d) => Boolean(d.payrollItemId))
                          .map((d) => [d.payrollItemId as string, d] as const),
                      )

                      return (
                        <tr key={ps.id} className="hover:bg-muted/30 transition-colors">
                          <td className="sticky left-0 z-10 bg-card px-3 py-2.5 text-center text-muted-foreground border-r border-border">
                            {rowIdx + 1}
                          </td>
                          <td
                            className="sticky left-10 z-10 bg-card px-3 py-2.5 border-r border-border cursor-pointer hover:text-primary"
                            onClick={() => setSelectedPayslip(ps)}
                          >
                            <div className="font-medium text-foreground truncate">
                              {ps.employee?.fullName}
                            </div>
                            <div className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                              <span>{ps.employee?.employeeCode || ps.employee?.email}</span>
                              {ps.salaryConfig?.template?.name && (
                                <Badge variant="secondary" className="text-[9px] px-1 py-0">
                                  {ps.salaryConfig.template.name}
                                </Badge>
                              )}
                            </div>
                          </td>

                          {items.map((item) => {
                            const detail = detailByItemId.get(item.id)
                            if (!detail) {
                              return (
                                <td
                                  key={item.id}
                                  className="px-3 py-2.5 text-right text-muted-foreground/40 border-r border-border tabular-nums"
                                >
                                  —
                                </td>
                              )
                            }
                            const isCellSelected =
                              selectedTarget?.kind === "cell" &&
                              selectedTarget.detail.id === detail.id
                            const cellAudit = detail.overrideFormula
                              ? latestCellOverrideAudit.get(`${ps.id}:${item.code}`)
                              : undefined
                            const cellOverrideNote = cellAudit
                              ? `Ghi đè ô bởi ${cellAudit.actor}: "${cellAudit.reason}"`
                              : "Ô đã ghi đè công thức riêng"
                            return (
                              <td
                                key={item.id}
                                onClick={() =>
                                  setSelectedTarget({ kind: "cell", payslip: ps, item, detail })
                                }
                                onDoubleClick={() =>
                                  openFormulaEditor({ kind: "cell", payslip: ps, item, detail })
                                }
                                title={`Công thức: ${detail.overrideFormula ?? detail.formulaUsed ?? item.formulaSnapshot}${detail.overrideFormula ? ` | ${cellOverrideNote}` : ""}`}
                                className={cn(
                                  "px-3 py-2.5 text-right border-r border-border tabular-nums cursor-pointer relative",
                                  isCellSelected && "ring-2 ring-inset ring-primary bg-primary/10",
                                )}
                              >
                                {formatCurrency(detail.value)}
                                {detail.overrideFormula && (
                                  <span
                                    className="absolute top-0 right-0 size-2 bg-amber-500 rounded-bl"
                                    title={cellOverrideNote}
                                  />
                                )}
                              </td>
                            )
                          })}

                          <td className="px-3 py-2.5 text-right font-semibold text-emerald-600 dark:text-emerald-400 border-r border-border tabular-nums bg-emerald-500/5">
                            {formatCurrency(ps.totalAdditions)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-semibold text-destructive border-r border-border tabular-nums bg-destructive/5">
                            {formatCurrency(ps.totalDeductions)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-semibold text-foreground border-r border-border tabular-nums">
                            {formatCurrency(ps.netSalary)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-medium text-amber-600 dark:text-amber-400 border-r border-border tabular-nums">
                            {Number(ps.totalAdvanceDeducted ?? 0) > 0
                              ? `-${formatCurrency(ps.totalAdvanceDeducted ?? 0)}`
                              : "—"}
                          </td>
                          <td className="sticky right-0 z-10 bg-card px-3 py-2.5 text-right font-bold text-primary tabular-nums border-l border-primary/20 shadow-[-6px_0_12px_-6px_rgba(0,0,0,0.12)]">
                            {formatCurrency(ps.takeHomePay ?? ps.netSalary)}
                          </td>
                        </tr>
                      )
                    })}

                    {payslips.length === 0 && (
                      <tr>
                        <td
                          colSpan={items.length + 7}
                          className="text-center py-10 text-muted-foreground"
                        >
                          Chưa có phiếu lương nào trong bảng lương này.
                        </td>
                      </tr>
                    )}
                  </tbody>

                  {payslips.length > 0 && (
                    <tfoot>
                      <tr className="bg-muted/70 border-t-2 border-border font-bold">
                        <td
                          colSpan={2}
                          className="sticky left-0 z-10 bg-muted px-3 py-2.5 text-right uppercase text-[11px] border-r border-border"
                        >
                          Tổng cộng ({payslips.length} NV)
                        </td>
                        {items.map((item) => (
                          <td
                            key={item.id}
                            className="px-3 py-2.5 text-right border-r border-border tabular-nums"
                          >
                            {formatCurrency(columnTotals.get(item.id) ?? 0)}
                          </td>
                        ))}
                        <td className="px-3 py-2.5 text-right text-emerald-700 dark:text-emerald-400 border-r border-border tabular-nums">
                          {formatCurrency(payroll.totalAdditions ?? 0)}
                        </td>
                        <td className="px-3 py-2.5 text-right text-destructive border-r border-border tabular-nums">
                          {formatCurrency(payroll.totalDeductions ?? 0)}
                        </td>
                        <td className="px-3 py-2.5 text-right border-r border-border tabular-nums">
                          {formatCurrency(payroll.totalNet ?? payroll.totalAmount)}
                        </td>
                        <td className="px-3 py-2.5 text-right text-amber-700 dark:text-amber-400 border-r border-border tabular-nums">
                          {formatCurrency(payroll.totalAdvanceDeducted ?? 0)}
                        </td>
                        <td className="sticky right-0 z-10 bg-muted px-3 py-2.5 text-right text-primary tabular-nums border-l border-primary/20 shadow-[-6px_0_12px_-6px_rgba(0,0,0,0.12)]">
                          {formatCurrency(payroll.totalTakeHome ?? payroll.totalAmount)}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Payslip Detail Drawer */}
      <Sheet
        open={Boolean(selectedPayslip)}
        onOpenChange={(open) => {
          if (!open) setSelectedPayslip(null)
        }}
      >
        <SheetContent className="w-[95vw] max-w-[95vw]! sm:max-w-250! p-0 overflow-hidden">
          {selectedPayslip && (
            <div className="h-full overflow-y-auto">
              <PayslipDetailPage
                payslip={selectedPayslip}
                onClose={() => setSelectedPayslip(null)}
              />
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Formula Edit Modal (Column or Cell — Mandatory Reason) */}
      <Dialog open={formulaModalOpen} onOpenChange={setFormulaModalOpen}>
        <DialogContent className="sm:max-w-2xl rounded-xl">
          <DialogHeader>
            <DialogTitle>
              {selectedTarget?.kind === "column"
                ? `Sửa công thức cả cột: ${selectedTarget.item.name}`
                : selectedTarget?.kind === "cell"
                  ? `Sửa công thức ô: ${selectedTarget.payslip.employee?.fullName} › ${selectedTarget.item.name}`
                  : "Sửa công thức Excel"}
            </DialogTitle>
            <DialogDescription>
              Mọi con số đều được tính bởi HyperFormula. Hệ thống sẽ tính lại toàn bộ các cột phụ
              thuộc (Thuế TNCN, Net, Tạm ứng, Tổng chi) và ghi nhận lịch sử kiểm toán.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Công thức Excel mới</Label>
              <ExcelFormulaInput
                value={editingFormula}
                onChange={setEditingFormula}
                componentCode={
                  selectedTarget?.kind === "column"
                    ? selectedTarget.item.code
                    : selectedTarget?.kind === "cell"
                      ? selectedTarget.detail.code
                      : undefined
                }
                showQuickChips={false}
              />
            </div>

            <div className="space-y-1.5">
              <Label>
                Lý do chỉnh sửa <span className="text-destructive">*</span>
              </Label>
              <Textarea
                value={editReason}
                onChange={(e) => setEditReason(e.target.value)}
                placeholder="Nhập rõ lý do điều chỉnh công thức (tối thiểu 5 ký tự)..."
                className="rounded-xl min-h-20"
              />
            </div>
          </div>

          <DialogFooter className="flex flex-wrap items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              disabled={
                editReason.trim().length < 5 ||
                updateColumnMutation.isPending ||
                updateCellMutation.isPending
              }
              onClick={() => void handleSaveFormula(true)}
            >
              <RotateCcw className="size-3.5 mr-1.5" /> Khôi phục công thức gốc
            </Button>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => setFormulaModalOpen(false)}
              >
                Hủy
              </Button>
              <Button
                type="button"
                className="rounded-full"
                disabled={
                  !editingFormula.trim() ||
                  editReason.trim().length < 5 ||
                  updateColumnMutation.isPending ||
                  updateCellMutation.isPending
                }
                onClick={() => void handleSaveFormula(false)}
              >
                Lưu & Tính lại
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Recalculate Modal */}
      <Dialog open={recalcOpen} onOpenChange={setRecalcOpen}>
        <DialogContent className="sm:max-w-md rounded-xl">
          <DialogHeader>
            <DialogTitle>Tính lại bảng lương từ dữ liệu nguồn</DialogTitle>
            <DialogDescription>
              Hệ thống sẽ kéo lại chấm công, nghỉ phép, Spent Time Part-time, khoản phát sinh và tạm
              ứng mới nhất để tính lại toàn bộ bảng lương nháp.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label>
              Lý do tính lại <span className="text-destructive">*</span>
            </Label>
            <Textarea
              value={recalcReason}
              onChange={(e) => setRecalcReason(e.target.value)}
              placeholder="VD: Đã bổ sung đơn quên chấm công cho 2 nhân viên..."
              className="rounded-xl"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-full" onClick={() => setRecalcOpen(false)}>
              Hủy
            </Button>
            <Button
              className="rounded-full"
              disabled={recalcReason.trim().length < 5 || recalcMutation.isPending}
              onClick={() => void handleRecalculate()}
            >
              {recalcMutation.isPending ? "Đang tính lại..." : "Xác nhận tính lại"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Modal */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="sm:max-w-md rounded-xl">
          <DialogHeader>
            <DialogTitle>Từ chối bảng lương</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label>
              Lý do từ chối <span className="text-destructive">*</span>
            </Label>
            <Textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Nhập lý do từ chối..."
              className="rounded-xl"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-full" onClick={() => setRejectOpen(false)}>
              Hủy
            </Button>
            <Button
              variant="destructive"
              className="rounded-full"
              disabled={rejectReason.trim().length < 3 || rejectMutation.isPending}
              onClick={() => void handleReject()}
            >
              Từ chối
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cell System Inputs Inspector Modal */}
      <Dialog open={inputsInspectorOpen} onOpenChange={setInputsInspectorOpen}>
        <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto rounded-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Eye className="size-4 text-primary" />
              Dữ liệu đầu vào của{" "}
              {selectedTarget?.kind === "cell" ? selectedTarget.payslip.employee?.fullName : ""}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Snapshot toàn bộ biến hệ thống đã bơm vào HyperFormula khi tính phiếu lương này.
            </DialogDescription>
          </DialogHeader>
          {selectedTarget?.kind === "cell" && (
            <div className="space-y-3 text-xs">
              <div className="rounded-lg bg-muted/50 p-2.5 font-mono">
                <div className="text-muted-foreground mb-1">
                  Ô đang chọn: <strong className="text-foreground">{selectedTarget.item.name}</strong> (
                  {selectedTarget.item.code})
                </div>
                <div className="text-primary">fx = {activeFormulaBarText}</div>
                <div className="mt-1 text-foreground">
                  Kết quả: <strong>{formatCurrency(selectedTarget.detail.value)}</strong>
                </div>
              </div>

              <div className="border border-border rounded-lg divide-y divide-border/60">
                {Object.entries(selectedTarget.payslip.systemContextSnapshot ?? {}).map(
                  ([key, val]) => (
                    <div key={key} className="flex items-center justify-between px-3 py-1.5">
                      <span className="font-mono text-muted-foreground">{key}</span>
                      <span className="font-mono font-semibold tabular-nums text-foreground">
                        {typeof val === "number" ? val.toLocaleString("vi-VN") : String(val)}
                      </span>
                    </div>
                  ),
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => setInputsInspectorOpen(false)}
            >
              Đóng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Audit Log Sheet */}
      <Sheet open={auditOpen} onOpenChange={setAuditOpen}>
        <SheetContent className="w-[95vw] sm:max-w-xl overflow-y-auto p-6">
          <SheetHeader className="mb-4 p-0">
            <SheetTitle className="flex items-center gap-2">
              <History className="size-5 text-primary" /> Lịch sử chỉnh sửa & Kiểm toán bảng lương
            </SheetTitle>
          </SheetHeader>
          <div className="space-y-3">
            {auditLogs?.map((log) => (
              <div key={log.id} className="rounded-xl border border-border p-3.5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    {log.action}
                  </Badge>
                  <span className="text-muted-foreground">
                    {new Date(log.createdAt).toLocaleString("vi-VN")}
                  </span>
                </div>
                <p className="font-medium text-foreground">{log.reason}</p>
                {log.targetCode && (
                  <p className="font-mono text-[11px] text-primary">Mã: {log.targetCode}</p>
                )}
                {(log.oldFormula || log.newFormula) && (
                  <div className="bg-muted/50 rounded-lg p-2 font-mono text-[11px] space-y-0.5">
                    {log.oldFormula && (
                      <div className="text-destructive line-through">- {log.oldFormula}</div>
                    )}
                    {log.newFormula && (
                      <div className="text-emerald-600 dark:text-emerald-400">
                        + {log.newFormula}
                      </div>
                    )}
                  </div>
                )}
                <div className="text-muted-foreground">
                  Thực hiện bởi: <span className="text-foreground">{log.actedBy.fullName}</span>
                </div>
              </div>
            ))}
            {(!auditLogs || auditLogs.length === 0) && (
              <p className="text-center text-sm text-muted-foreground py-8">
                Chưa có bản ghi lịch sử nào.
              </p>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
