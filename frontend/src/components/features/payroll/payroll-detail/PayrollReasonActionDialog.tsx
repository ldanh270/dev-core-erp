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

/** Props contract for `PayrollReasonActionDialog`. */
export interface IPayrollReasonActionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  reasonLabel: string
  placeholder: string
  minLength: number
  reason: string
  onReasonChange: (val: string) => void
  confirmLabel: string
  confirmVariant?: "default" | "destructive"
  isPending: boolean
  onConfirm: () => Promise<void>
}

/**
 * Reusable audited-action confirmation dialog requiring a mandatory reason
 * (shared by Payroll Recalculate and Reject actions).
 *
 * @param props - Dialog copy, validation threshold, and confirm handler (`IPayrollReasonActionDialogProps`).
 */
export function PayrollReasonActionDialog({
  open,
  onOpenChange,
  title,
  description,
  reasonLabel,
  placeholder,
  minLength,
  reason,
  onReasonChange,
  confirmLabel,
  confirmVariant = "default",
  isPending,
  onConfirm,
}: IPayrollReasonActionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="space-y-2 py-2">
          <Label>
            {reasonLabel} <span className="text-destructive">*</span>
          </Label>
          <Textarea
            value={reason}
            onChange={(e) => onReasonChange(e.target.value)}
            placeholder={placeholder}
            className="rounded-xl"
          />
        </div>
        <DialogFooter>
          <Button variant="outline" className="rounded-full" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button
            variant={confirmVariant}
            className="rounded-full"
            disabled={reason.trim().length < minLength || isPending}
            onClick={() => void onConfirm()}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
