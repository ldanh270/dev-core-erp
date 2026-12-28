import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { SelectedMatrixTarget } from "@/hooks/payroll/use-payroll-detail-sheet"
import { formatCurrency } from "@/lib/utils"

import { Eye } from "lucide-react"

/** Props contract for `PayrollInputsInspectorDialog`. */
export interface IPayrollInputsInspectorDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  selectedTarget: SelectedMatrixTarget
  activeFormulaBarText: string
}

/**
 * Traceability modal showing the frozen `systemContextSnapshot` input variables
 * fed into HyperFormula when computing the selected payslip cell.
 *
 * @param props - Selected matrix cell and formula text (`IPayrollInputsInspectorDialogProps`).
 */
export function PayrollInputsInspectorDialog({
  open,
  onOpenChange,
  selectedTarget,
  activeFormulaBarText,
}: IPayrollInputsInspectorDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
                Ô đang chọn:{" "}
                <strong className="text-foreground">{selectedTarget.item.name}</strong> (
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
            onClick={() => onOpenChange(false)}
          >
            Đóng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
