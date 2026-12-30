import { useSubmitPayslipFeedback } from "@/hooks/payroll/use-my-payslips"
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"

import { useCallback, useEffect, useState } from "react"

/** Configuration parameters accepted by `usePayslipFeedbackDialog`. */
export interface IUsePayslipFeedbackDialogParams {
  open: boolean
  onOpenChange: (open: boolean) => void
  payslipId: string
  initialDate?: string
}

/**
 * Encapsulates form state, modal reset lifecycle, validation, and feedback submission
 * for `PayslipFeedbackDialog`.
 *
 * @param params - Modal visibility controls, target payslip ID, and optional pre-filled work date.
 * @returns Controlled field values/setters, submission state, and memoized submit/close handlers.
 */
export function usePayslipFeedbackDialog({
  open,
  onOpenChange,
  payslipId,
  initialDate = "",
}: IUsePayslipFeedbackDialogParams) {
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

  const handleClose = useCallback(() => {
    onOpenChange(false)
  }, [onOpenChange])

  const handleSubmit = useCallback(() => {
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
  }, [
    checkInAt,
    checkOutAt,
    feedbackDate,
    feedbackReason,
    onOpenChange,
    payslipId,
    submitFeedback,
    t,
  ])

  return {
    feedbackDate,
    setFeedbackDate,
    feedbackReason,
    setFeedbackReason,
    checkInAt,
    setCheckInAt,
    checkOutAt,
    setCheckOutAt,
    isPending: submitFeedback.isPending,
    handleSubmit,
    handleClose,
  }
}
