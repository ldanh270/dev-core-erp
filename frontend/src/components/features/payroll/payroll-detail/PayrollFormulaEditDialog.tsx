import { ExcelFormulaInput } from "@/components/features/payroll/ExcelFormulaInput"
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
import { Textarea } from "@/components/ui/textarea"
import type { SelectedMatrixTarget } from "@/hooks/payroll/use-payroll-detail-sheet"

import { RotateCcw } from "lucide-react"

/** Props contract for `PayrollFormulaEditDialog`. */
export interface IPayrollFormulaEditDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  selectedTarget: SelectedMatrixTarget
  editingFormula: string
  onFormulaChange: (val: string) => void
  editReason: string
  onReasonChange: (val: string) => void
  isSaving: boolean
  onSave: (resetToDefault: boolean) => Promise<void>
}

/**
 * Modal dialog enforcing formula-only edits (column or cell) with mandatory audit reason
 * and one-click restore to default formula.
 *
 * @param props - Controlled formula/reason fields and save handler (`IPayrollFormulaEditDialogProps`).
 */
export function PayrollFormulaEditDialog({
  open,
  onOpenChange,
  selectedTarget,
  editingFormula,
  onFormulaChange,
  editReason,
  onReasonChange,
  isSaving,
  onSave,
}: IPayrollFormulaEditDialogProps) {
  const isReasonTooShort = editReason.trim().length < 5

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
              onChange={onFormulaChange}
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
              onChange={(e) => onReasonChange(e.target.value)}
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
            disabled={isReasonTooShort || isSaving}
            onClick={() => void onSave(true)}
          >
            <RotateCcw className="size-3.5 mr-1.5" /> Khôi phục công thức gốc
          </Button>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              className="rounded-full"
              disabled={!editingFormula.trim() || isReasonTooShort || isSaving}
              onClick={() => void onSave(false)}
            >
              Lưu & Tính lại
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
