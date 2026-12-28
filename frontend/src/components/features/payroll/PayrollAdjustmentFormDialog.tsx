import { ExcelFormulaInput } from "@/components/features/payroll/ExcelFormulaInput"
import { PayrollScopeSelector } from "@/components/features/payroll/PayrollScopeSelector"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { COMPONENT_TYPE, type PayrollScopeType } from "@/config/entities/payroll.config"
import type { AdjustmentKind } from "@/hooks/payroll/use-payroll-adjustments-page"
import { formatCurrency } from "@/lib/utils"
import type { IPayrollScopeTargets, IPreviewPayrollAdjustmentResult } from "@/types/payroll.types"

import { AlertTriangle, CheckCircle2, Sparkles } from "lucide-react"

/** Props contract for `PayrollAdjustmentFormDialog`. */
export interface IPayrollAdjustmentFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  isEditing: boolean
  currentYear: number
  name: string
  onNameChange: (val: string) => void
  periodMonth: number
  onPeriodMonthChange: (val: number) => void
  periodYear: number
  onPeriodYearChange: (val: number) => void
  type: AdjustmentKind
  onTypeChange: (val: AdjustmentKind) => void
  isTaxable: boolean
  onIsTaxableChange: (val: boolean) => void
  formula: string
  onFormulaChange: (val: string) => void
  reason: string
  onReasonChange: (val: string) => void
  scopeType: PayrollScopeType
  onScopeTypeChange: (val: PayrollScopeType) => void
  targets: IPayrollScopeTargets
  onTargetsChange: (val: IPayrollScopeTargets) => void
  preview: IPreviewPayrollAdjustmentResult | null
  isPreviewPending: boolean
  isSaving: boolean
  onPreview: () => Promise<void>
  onSubmit: (e: React.FormEvent) => Promise<void>
}

/**
 * Modal dialog for creating or editing a period-scoped `PayrollAdjustment` (Apply)
 * with HyperFormula input, scope selector, and live DRAFT sync / lock preview.
 *
 * @param props - Controlled form fields and submission handlers (`IPayrollAdjustmentFormDialogProps`).
 */
export function PayrollAdjustmentFormDialog(props: IPayrollAdjustmentFormDialogProps) {
  const {
    open,
    onOpenChange,
    isEditing,
    currentYear,
    name,
    onNameChange,
    periodMonth,
    onPeriodMonthChange,
    periodYear,
    onPeriodYearChange,
    type,
    onTypeChange,
    isTaxable,
    onIsTaxableChange,
    formula,
    onFormulaChange,
    reason,
    onReasonChange,
    scopeType,
    onScopeTypeChange,
    targets,
    onTargetsChange,
    preview,
    isPreviewPending,
    isSaving,
    onPreview,
    onSubmit,
  } = props

  const isFormIncomplete = !name.trim() || !formula.trim() || !reason.trim()
  const isBlockedByLock = Boolean(preview && preview.lockedPayrollsBlocking.length > 0)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Chỉnh sửa khoản phát sinh kỳ lương" : "Tạo khoản phát sinh kỳ lương"}
          </DialogTitle>
          <DialogDescription>
            Hỗ trợ nhập số cố định hoặc công thức Excel (vd: <code>baseSalary * 0.1</code>).
            {isEditing
              ? " Nếu kỳ đã có bảng lương nháp (DRAFT), thay đổi sẽ tự động đồng bộ và tính lại."
              : ""}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => void onSubmit(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1 space-y-1.5">
              <Label>Tên khoản *</Label>
              <Input
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="VD: Thưởng lễ 30/4"
                className="rounded-xl"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Tháng *</Label>
              <Select
                value={String(periodMonth)}
                onValueChange={(v) => onPeriodMonthChange(Number(v))}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <SelectItem key={m} value={String(m)}>
                      Tháng {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Năm *</Label>
              <Select
                value={String(periodYear)}
                onValueChange={(v) => onPeriodYearChange(Number(v))}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[currentYear - 1, currentYear, currentYear + 1].map((y) => (
                    <SelectItem key={y} value={String(y)}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="space-y-1.5">
              <Label>Loại khoản *</Label>
              <Select value={type} onValueChange={(v) => onTypeChange(v as AdjustmentKind)}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={COMPONENT_TYPE.ADDITION}>Thưởng / Cộng thêm (+)</SelectItem>
                  <SelectItem value={COMPONENT_TYPE.DEDUCTION}>Phạt / Khấu trừ (-)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {type === COMPONENT_TYPE.ADDITION && (
              <div className="flex items-center justify-between rounded-xl border border-border px-3.5 py-2.5 mt-4 sm:mt-5">
                <div>
                  <div className="text-xs font-medium">Tính vào thu nhập chịu thuế TNCN</div>
                  <div className="text-[11px] text-muted-foreground">
                    Tự cộng vào <code>totalTaxableIncome</code>
                  </div>
                </div>
                <Switch checked={isTaxable} onCheckedChange={onIsTaxableChange} />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Giá trị hoặc Công thức Excel *</Label>
            <ExcelFormulaInput
              value={formula}
              onChange={onFormulaChange}
              placeholder="VD: 1000000 hoặc IF(actualWorkingDays >= 20, baseSalary * 0.1, 0)"
            />
          </div>

          <PayrollScopeSelector
            scopeType={scopeType}
            targets={targets}
            onScopeTypeChange={onScopeTypeChange}
            onTargetsChange={onTargetsChange}
          />

          <div className="space-y-1.5">
            <Label>Lý do áp dụng *</Label>
            <Textarea
              value={reason}
              onChange={(e) => onReasonChange(e.target.value)}
              placeholder="Ghi rõ căn cứ/quyết định áp dụng khoản phát sinh..."
              className="rounded-xl min-h-16"
              required
            />
          </div>

          {preview && (
            <div className="rounded-xl border border-border bg-muted/30 p-3 space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 text-foreground font-medium">
                <Sparkles className="size-3.5 text-primary" />
                Khớp <strong>{preview.matchedEmployeeCount}</strong> nhân viên · Giá trị mẫu:{" "}
                <strong>{formatCurrency(preview.sampleAmount)}</strong>
              </div>
              {preview.draftPayrollsToSync.length > 0 && (
                <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="size-3.5" />
                  Sẽ tự động đồng bộ vào:{" "}
                  {preview.draftPayrollsToSync
                    .map((p) => `${p.name} (${p.matchedCount} NV)`)
                    .join(", ")}
                </div>
              )}
              {preview.lockedPayrollsBlocking.length > 0 && (
                <div className="flex items-center gap-1.5 text-destructive font-medium">
                  <AlertTriangle className="size-3.5" />
                  Kỳ này có bảng lương đã khóa sổ:{" "}
                  {preview.lockedPayrollsBlocking.map((p) => p.name).join(", ")}.
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => void onPreview()}
              disabled={isFormIncomplete || isPreviewPending}
            >
              Kiểm tra & Xem trước
            </Button>
            <Button
              type="submit"
              className="rounded-full"
              disabled={isFormIncomplete || isSaving || isBlockedByLock}
            >
              {isSaving
                ? "Đang lưu..."
                : isEditing
                  ? "Cập nhật & Đồng bộ"
                  : "Lưu & Áp dụng"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
