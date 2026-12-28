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
import { Textarea } from "@/components/ui/textarea"
import { formatCurrency } from "@/lib/utils"

import { AlertTriangle } from "lucide-react"

/** Props contract for `PersonalAdvanceRequestDialog`. */
export interface IPersonalAdvanceRequestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentYear: number
  amount: string
  onAmountChange: (val: string) => void
  month: number
  onMonthChange: (val: number) => void
  year: number
  onYearChange: (val: number) => void
  reason: string
  onReasonChange: (val: string) => void
  myOutstandingDebt: number
  myBaseSalary: number
  isSubmitting: boolean
  onSubmit: (e: React.FormEvent) => Promise<void>
}

/**
 * Self-service modal for an employee to submit a personal salary advance request
 * with live debt & base-salary soft-warning feedback.
 *
 * @param props - Controlled form state and submit handler (`IPersonalAdvanceRequestDialogProps`).
 */
export function PersonalAdvanceRequestDialog({
  open,
  onOpenChange,
  currentYear,
  amount,
  onAmountChange,
  month,
  onMonthChange,
  year,
  onYearChange,
  reason,
  onReasonChange,
  myOutstandingDebt,
  myBaseSalary,
  isSubmitting,
  onSubmit,
}: IPersonalAdvanceRequestDialogProps) {
  const exceedsBaseSalary =
    myBaseSalary > 0 && myOutstandingDebt + (Number(amount) || 0) > myBaseSalary

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-xl">
        <DialogHeader>
          <DialogTitle>Đơn xin tạm ứng lương</DialogTitle>
          <DialogDescription>
            Đơn sẽ được Quản lý/HR duyệt và Kế toán xác nhận giải ngân trước khi cấn trừ vào lương.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => void onSubmit(e)} className="space-y-4">
          <div className="rounded-xl border border-border bg-muted/30 p-3 text-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Dư nợ tạm ứng hiện tại</span>
              <span className="font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                {formatCurrency(myOutstandingDebt)}
              </span>
            </div>
            {myBaseSalary > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Lương cơ bản hiện tại</span>
                <span className="font-semibold tabular-nums">{formatCurrency(myBaseSalary)}</span>
              </div>
            )}
            {exceedsBaseSalary && (
              <div className="pt-1 flex items-start gap-1.5 text-amber-700 dark:text-amber-400">
                <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
                <span>
                  Tổng mức ứng và dư nợ vượt lương cơ bản — phần chưa trừ hết sẽ tự động chuyển sang
                  kỳ lương kế tiếp.
                </span>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Số tiền muốn tạm ứng (VND) *</Label>
            <Input
              type="number"
              min={100000}
              step={100000}
              value={amount}
              onChange={(e) => onAmountChange(e.target.value)}
              placeholder="VD: 3000000"
              className="rounded-xl"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Tháng bắt đầu trừ</Label>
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
            <Label>Lý do *</Label>
            <Textarea
              value={reason}
              onChange={(e) => onReasonChange(e.target.value)}
              placeholder="Nhập lý do xin tạm ứng..."
              className="rounded-xl"
              required
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </Button>
            <Button type="submit" className="rounded-full" disabled={isSubmitting}>
              Gửi đơn
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
