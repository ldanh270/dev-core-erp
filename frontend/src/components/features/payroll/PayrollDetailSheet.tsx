import { ExportButton, StatusPill } from "@/components/common"
import { PayslipDetailPage } from "@/components/features/payroll/PayslipDetailPage"
import { PayrollAuditLogSheet } from "@/components/features/payroll/payroll-detail/PayrollAuditLogSheet"
import { PayrollFormulaEditDialog } from "@/components/features/payroll/payroll-detail/PayrollFormulaEditDialog"
import { PayrollInputsInspectorDialog } from "@/components/features/payroll/payroll-detail/PayrollInputsInspectorDialog"
import { PayrollMatrixTable } from "@/components/features/payroll/payroll-detail/PayrollMatrixTable"
import { PayrollReasonActionDialog } from "@/components/features/payroll/payroll-detail/PayrollReasonActionDialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import {
  PAYROLL_STATUS,
  getPayrollScopeLabel,
  getPayrollStatusLabel,
} from "@/config/entities/payroll.config"
import {
  getPayrollStatusVariant,
  usePayrollDetailSheet,
} from "@/hooks/payroll/use-payroll-detail-sheet"
import { formatCurrency } from "@/lib/utils"
import { exportPayrollDetails } from "@/utils/payroll/payroll-export.util"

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

/** Props contract for `PayrollDetailSheet`. */
export interface IPayrollDetailSheetProps {
  payrollId: string | null
  onClose: () => void
}

/**
 * Full-width Excel-style Payroll Matrix Sheet composing header KPI rollups,
 * interactive Formula Bar, `PayrollMatrixTable`, and audited action dialogs.
 * All state, queries, and mutations live in `usePayrollDetailSheet`.
 *
 * @param props - Active payroll ID and close handler (`IPayrollDetailSheetProps`).
 */
export function PayrollDetailSheet({ payrollId, onClose }: IPayrollDetailSheetProps) {
  const sheet = usePayrollDetailSheet(payrollId, onClose)
  const { payroll, isLoading, isEditable, items, payslips, selectedTarget } = sheet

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
                  {getPayrollScopeLabel(payroll.scopeType)}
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
              {/* Top KPI Rollup Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="rounded-xl border border-border bg-card p-3">
                  <div className="text-[11px] uppercase text-muted-foreground">Nhân viên</div>
                  <div className="text-lg font-bold mt-0.5">
                    {payroll.employeeCount ?? payslips.length}
                  </div>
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
                      onClick={() => sheet.setRecalcOpen(true)}
                    >
                      <RefreshCw className="size-3.5" /> Tính lại từ nguồn
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full gap-1.5"
                    onClick={() => sheet.setAuditOpen(true)}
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
                        onClick={() => void sheet.handleDelete()}
                        disabled={sheet.isDeleting}
                      >
                        <Trash2 className="size-3.5" /> Xóa nháp
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-full gap-1.5"
                        onClick={sheet.submitPayroll}
                        disabled={sheet.isSubmitting}
                      >
                        <Send className="size-3.5" /> Gửi duyệt
                      </Button>
                      <Button
                        size="sm"
                        className="rounded-full gap-1.5"
                        onClick={sheet.approvePayroll}
                        disabled={sheet.isApproving}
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
                        onClick={() => sheet.setRejectOpen(true)}
                      >
                        <XCircle className="size-3.5" /> Từ chối
                      </Button>
                      <Button
                        size="sm"
                        className="rounded-full gap-1.5"
                        onClick={sheet.approvePayroll}
                        disabled={sheet.isApproving}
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
                      onClick={sheet.reopenPayroll}
                      disabled={sheet.isReopening}
                    >
                      <RotateCcw className="size-3.5" /> Mở lại nháp
                    </Button>
                  )}
                  {payroll.status === PAYROLL_STATUS.APPROVED && (
                    <Button
                      size="sm"
                      className="rounded-full gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={sheet.markPaid}
                      disabled={sheet.isPaying}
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
                  {selectedTarget ? sheet.activeFormulaBarText : "fx —"}
                </div>

                {selectedTarget?.kind === "cell" &&
                  selectedTarget.payslip.systemContextSnapshot && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full gap-1.5 shrink-0 h-8"
                      onClick={() => sheet.setInputsInspectorOpen(true)}
                    >
                      <Eye className="size-3.5" /> Xem đầu vào
                    </Button>
                  )}

                {selectedTarget && isEditable && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full gap-1.5 shrink-0 h-8"
                    onClick={() => sheet.openFormulaEditor(selectedTarget)}
                  >
                    <Pencil className="size-3.5" /> Sửa công thức
                  </Button>
                )}
              </div>

              <PayrollMatrixTable
                payroll={payroll}
                items={items}
                payslips={payslips}
                columnTotals={sheet.columnTotals}
                selectedTarget={selectedTarget}
                latestColumnOverrideAudit={sheet.latestColumnOverrideAudit}
                latestCellOverrideAudit={sheet.latestCellOverrideAudit}
                onSelectTarget={sheet.setSelectedTarget}
                onDoubleClickTarget={sheet.openFormulaEditor}
                onSelectPayslip={sheet.setSelectedPayslip}
              />
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Payslip Detail Drawer */}
      <Sheet
        open={Boolean(sheet.selectedPayslip)}
        onOpenChange={(open) => {
          if (!open) sheet.setSelectedPayslip(null)
        }}
      >
        <SheetContent className="w-[95vw] max-w-[95vw]! sm:max-w-250! p-0 overflow-hidden">
          {sheet.selectedPayslip && (
            <div className="h-full overflow-y-auto">
              <PayslipDetailPage
                payslip={sheet.selectedPayslip}
                onClose={() => sheet.setSelectedPayslip(null)}
              />
            </div>
          )}
        </SheetContent>
      </Sheet>

      <PayrollFormulaEditDialog
        open={sheet.formulaModalOpen}
        onOpenChange={sheet.setFormulaModalOpen}
        selectedTarget={selectedTarget}
        editingFormula={sheet.editingFormula}
        onFormulaChange={sheet.setEditingFormula}
        editReason={sheet.editReason}
        onReasonChange={sheet.setEditReason}
        isSaving={sheet.isSavingFormula}
        onSave={sheet.handleSaveFormula}
      />

      <PayrollReasonActionDialog
        open={sheet.recalcOpen}
        onOpenChange={sheet.setRecalcOpen}
        title="Tính lại bảng lương từ dữ liệu nguồn"
        description="Hệ thống sẽ kéo lại chấm công, nghỉ phép, Spent Time Part-time, khoản phát sinh và tạm ứng mới nhất để tính lại toàn bộ bảng lương nháp."
        reasonLabel="Lý do tính lại"
        placeholder="VD: Đã bổ sung đơn quên chấm công cho 2 nhân viên..."
        minLength={5}
        reason={sheet.recalcReason}
        onReasonChange={sheet.setRecalcReason}
        confirmLabel={sheet.isRecalculating ? "Đang tính lại..." : "Xác nhận tính lại"}
        isPending={sheet.isRecalculating}
        onConfirm={sheet.handleRecalculate}
      />

      <PayrollReasonActionDialog
        open={sheet.rejectOpen}
        onOpenChange={sheet.setRejectOpen}
        title="Từ chối bảng lương"
        reasonLabel="Lý do từ chối"
        placeholder="Nhập lý do từ chối..."
        minLength={3}
        reason={sheet.rejectReason}
        onReasonChange={sheet.setRejectReason}
        confirmLabel="Từ chối"
        confirmVariant="destructive"
        isPending={sheet.isRejecting}
        onConfirm={sheet.handleReject}
      />

      <PayrollInputsInspectorDialog
        open={sheet.inputsInspectorOpen}
        onOpenChange={sheet.setInputsInspectorOpen}
        selectedTarget={selectedTarget}
        activeFormulaBarText={sheet.activeFormulaBarText}
      />

      <PayrollAuditLogSheet
        open={sheet.auditOpen}
        onOpenChange={sheet.setAuditOpen}
        auditLogs={sheet.auditLogs}
      />
    </>
  )
}
