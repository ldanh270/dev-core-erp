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
import type { PayrollScopeType } from "@/config/entities/payroll.config"
import { formatCurrency } from "@/lib/utils"
import type { IPayrollScopeTargets, IPreviewAdvanceBatchResult } from "@/types/payroll.types"

import { Users } from "lucide-react"

/** Props contract for `CompanyAdvanceBatchDialog`. */
export interface ICompanyAdvanceBatchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentYear: number
  canApprove: boolean
  name: string
  onNameChange: (val: string) => void
  month: number
  onMonthChange: (val: number) => void
  year: number
  onYearChange: (val: number) => void
  formula: string
  onFormulaChange: (val: string) => void
  reason: string
  onReasonChange: (val: string) => void
  scopeType: PayrollScopeType
  onScopeTypeChange: (val: PayrollScopeType) => void
  targets: IPayrollScopeTargets
  onTargetsChange: (val: IPayrollScopeTargets) => void
  autoDisburse: boolean
  onAutoDisburseChange: (val: boolean) => void
  preview: IPreviewAdvanceBatchResult | null
  isPreviewPending: boolean
  isSubmitting: boolean
  onPreview: () => Promise<void>
  onSubmit: (e: React.FormEvent) => Promise<void>
}

/**
 * Modal for HR/Finance to create a company-wide salary advance batch using Excel formulas
 * and `PayrollScopeSelector` with dry-run amount preview.
 *
 * @param props - Controlled batch form state and handlers (`ICompanyAdvanceBatchDialogProps`).
 */
export function CompanyAdvanceBatchDialog(props: ICompanyAdvanceBatchDialogProps) {
  const {
    open,
    onOpenChange,
    currentYear,
    canApprove,
    name,
    onNameChange,
    month,
    onMonthChange,
    year,
    onYearChange,
    formula,
    onFormulaChange,
    reason,
    onReasonChange,
    scopeType,
    onScopeTypeChange,
    targets,
    onTargetsChange,
    autoDisburse,
    onAutoDisburseChange,
    preview,
    isPreviewPending,
    isSubmitting,
    onPreview,
    onSubmit,
  } = props

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl">
        <DialogHeader>
          <DialogTitle>Tạo đợt tạm ứng công ty</DialogTitle>
          <DialogDescription>
            Hỗ trợ nhập số tiền cố định hoặc công thức Excel (vd:{" "}
            <code>ROUND(baseSalary * 0.4, 0)</code>).
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => void onSubmit(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Tên đợt tạm ứng *</Label>
              <Input
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="VD: Ứng lương giữa tháng 12"
                className="rounded-xl"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Kỳ trừ (Tháng)</Label>
              <Select value={String(month)} onValueChange={(v) => onMonthChange(Number(v))}>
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
              <Label>Năm</Label>
              <Select value={String(year)} onValueChange={(v) => onYearChange(Number(v))}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[currentYear, currentYear + 1].map((y) => (
                    <SelectItem key={y} value={String(y)}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Mức tạm ứng (Số hoặc Công thức Excel) *</Label>
            <ExcelFormulaInput value={formula} onChange={onFormulaChange} showQuickChips={false} />
          </div>

          <PayrollScopeSelector
            scopeType={scopeType}
            targets={targets}
            onScopeTypeChange={onScopeTypeChange}
            onTargetsChange={onTargetsChange}
          />

          <div className="space-y-1.5">
            <Label>Lý do *</Label>
            <Textarea
              value={reason}
              onChange={(e) => onReasonChange(e.target.value)}
              placeholder="VD: Ứng lương kỳ 1 theo quy chế công ty"
              className="rounded-xl"
              required
            />
          </div>

          {canApprove && (
            <div className="flex items-center justify-between rounded-xl border border-border px-4 py-3 bg-muted/20">
              <div>
                <div className="text-xs font-semibold">
                  Tự động duyệt & xác nhận giải ngân ngay
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Nếu kỳ lương đang có bảng nháp (DRAFT), hệ thống tự động cập nhật cấn trừ ngay.
                </div>
              </div>
              <Switch checked={autoDisburse} onCheckedChange={onAutoDisburseChange} />
            </div>
          )}

          {preview && (
            <div className="rounded-xl border border-border bg-muted/30 p-3 text-xs space-y-1">
              <div className="flex items-center justify-between font-semibold">
                <span className="flex items-center gap-1.5">
                  <Users className="size-3.5 text-primary" /> {preview.matchedEmployees.length} nhân
                  viên
                </span>
                <span className="text-primary">
                  Tổng dự kiến: {formatCurrency(preview.totalAmount)}
                </span>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => void onPreview()}
              disabled={!formula.trim() || isPreviewPending}
            >
              Tính thử danh sách
            </Button>
            <Button type="submit" className="rounded-full" disabled={isSubmitting}>
              Tạo đợt tạm ứng
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
