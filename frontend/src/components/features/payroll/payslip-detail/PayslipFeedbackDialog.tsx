import { DatePicker, TimePicker } from "@/components/common"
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
import { useSubmitPayslipFeedback } from "@/hooks/payroll/use-my-payslips"
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"

import { useEffect, useState } from "react"

interface IPayslipFeedbackDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  payslipId: string
  initialDate?: string
}

/**
 * Dialog enabling employees to submit inquiries or dispute calculations on their payslip.
 */
export function PayslipFeedbackDialog({
  open,
  onOpenChange,
  payslipId,
  initialDate = "",
}: IPayslipFeedbackDialogProps) {
  const { t } = useLocale()
  const submitFeedback = useSubmitPayslipFeedback()
  const [feedbackDate, setFeedbackDate] = useState(initialDate)
  const [feedbackReason, setFeedbackReason] = useState("")
  const [checkInAt, setCheckInAt] = useState("")
  const [checkOutAt, setCheckOutAt] = useState("")

  useEffect(() => {
    if (open) {
      setFeedbackDate(initialDate)
      setFeedbackReason("")
      setCheckInAt("")
      setCheckOutAt("")
    }
  }, [open, initialDate])

  const handleSubmit = () => {
    if (!feedbackDate || !feedbackReason.trim()) {
      toast.error(t("payroll:managementPayslips.payslipDetail.feedback.validationRequired"))
      return
    }
    submitFeedback.mutate(
      {
        payslipId,
        payload: {
          date: feedbackDate,
          reason: feedbackReason,
          checkInAt: checkInAt || null,
          checkOutAt: checkOutAt || null,
        },
      },
      {
        onSuccess: () => {
          toast.success(t("payroll:managementPayslips.payslipDetail.feedback.submitSuccess"))
          onOpenChange(false)
        },
        onError: () => {
          toast.error(t("payroll:managementPayslips.payslipDetail.feedback.submitError"))
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[520px] rounded-xl p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-5 py-4 border-b border-border">
          <DialogTitle className="text-base">
            {t("payroll:managementPayslips.payslipDetail.feedback.title")}
          </DialogTitle>
          <DialogDescription className="text-sm">
            {t("payroll:managementPayslips.payslipDetail.feedback.description")}
          </DialogDescription>
        </DialogHeader>
        <div className="px-5 py-4 space-y-3">
          <div className="space-y-2">
            <Label
              htmlFor="payroll-feedback-date"
              className="text-xs font-medium text-muted-foreground"
            >
              {t("payroll:managementPayslips.payslipDetail.feedback.dateLabel")}
            </Label>
            <DatePicker
              id="payroll-feedback-date"
              value={feedbackDate || null}
              onChange={(val) => {
                setFeedbackDate(val || "")
              }}
              placeholder={t("payroll:managementPayslips.payslipDetail.feedback.datePlaceholder")}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label
                htmlFor="payroll-feedback-check-in"
                className="text-xs font-medium text-muted-foreground"
              >
                {t("payroll:managementPayslips.payslipDetail.feedback.checkInLabel")}
              </Label>
              <TimePicker
                id="payroll-feedback-check-in"
                value={checkInAt}
                onChange={setCheckInAt}
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="payroll-feedback-check-out"
                className="text-xs font-medium text-muted-foreground"
              >
                {t("payroll:managementPayslips.payslipDetail.feedback.checkOutLabel")}
              </Label>
              <TimePicker
                id="payroll-feedback-check-out"
                value={checkOutAt}
                onChange={setCheckOutAt}
                className="h-10"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label
              htmlFor="payroll-feedback-reason"
              className="text-xs font-medium text-muted-foreground"
            >
              {t("payroll:managementPayslips.payslipDetail.feedback.reasonLabel")}
            </Label>
            <Textarea
              id="payroll-feedback-reason"
              value={feedbackReason}
              onChange={(event) => {
                setFeedbackReason(event.target.value)
              }}
              placeholder={t("payroll:managementPayslips.payslipDetail.feedback.reasonPlaceholder")}
              className="min-h-24 resize-none rounded-xl"
            />
          </div>
        </div>
        <DialogFooter className="px-5 py-4 border-t border-border bg-muted/30">
          <Button
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => {
              onOpenChange(false)
            }}
          >
            {t("common:actions.cancel")}
          </Button>
          <Button
            size="sm"
            className="rounded-full"
            onClick={handleSubmit}
            disabled={submitFeedback.isPending}
          >
            {t("payroll:managementPayslips.payslipDetail.feedback.submitButton")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
