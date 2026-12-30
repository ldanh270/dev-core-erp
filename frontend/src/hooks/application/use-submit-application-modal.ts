import { APP_TYPE_META } from "@/components/attendance/attendance-ui.meta"
import { APPLICATION_TYPES } from "@/config/entities/attendance.config"
import { useSubmitApplicationForm } from "@/hooks/application/use-submit-application-form"
import { useMyLeaveBalance } from "@/hooks/leave/use-leave"
import { useLocale } from "@/hooks/use-locale"

import { useState } from "react"

/** Input options for `useSubmitApplicationModal`. */
export interface IUseSubmitApplicationModalOptions {
  initialType?: string
  onSuccess: () => void
  onClose: () => void
}

/**
 * Resolves UI metadata (icon, label, colors) for a given application type token.
 *
 * @param type - Application type label (e.g. `LEAVE`, `OVERTIME`, `SHIFT_SWAP`).
 * @returns Matching `APP_TYPE_META` entry, defaulting to `LEAVE`.
 */
export function resolveApplicationTypeMeta(type: string) {
  switch (type) {
    case APPLICATION_TYPES.OVERTIME.LABEL:
      return APP_TYPE_META.OVERTIME
    case APPLICATION_TYPES.WORK_FROM_HOME.LABEL:
      return APP_TYPE_META.WORK_FROM_HOME
    case APPLICATION_TYPES.SHIFT_SWAP.LABEL:
      return APP_TYPE_META.SHIFT_SWAP
    case APPLICATION_TYPES.LATE_EARLY.LABEL:
      return APP_TYPE_META.LATE_EARLY
    case APPLICATION_TYPES.RESIGNATION.LABEL:
      return APP_TYPE_META.RESIGNATION
    case APPLICATION_TYPES.FORGOT_CARD.LABEL:
      return APP_TYPE_META.FORGOT_CARD
    case APPLICATION_TYPES.REGIME.LABEL:
      return APP_TYPE_META.REGIME
    case APPLICATION_TYPES.RECRUITMENT.LABEL:
      return APP_TYPE_META.RECRUITMENT
    case APPLICATION_TYPES.LEAVE.LABEL:
    default:
      return APP_TYPE_META.LEAVE
  }
}

/**
 * Coordinates modal step navigation, form state/submission, type metadata,
 * and remaining paid-leave balance lookup for `SubmitApplicationModal`.
 *
 * @param options - Optional pre-selected type plus success and close callbacks.
 * @returns Translation helper, step state, form state/handlers, leave balance, and metadata.
 */
export function useSubmitApplicationModal({
  initialType,
  onSuccess,
  onClose,
}: IUseSubmitApplicationModalOptions) {
  const { t } = useLocale()
  const [step, setStep] = useState<"type" | "details">(initialType ? "details" : "type")
  const selectedType = initialType || ""

  const { form, setFormField, isSubmitting, handleSubmit } = useSubmitApplicationForm({
    selectedType,
    onSuccess,
    onClose,
  })

  const targetYear = form.startDate ? Number(form.startDate.slice(0, 4)) || undefined : undefined
  const { data: leaveBalance } = useMyLeaveBalance(targetYear)
  const isSingleDay = !form.endDate || form.endDate === form.startDate
  const meta = resolveApplicationTypeMeta(selectedType)

  const handleBackToTypePicker = () => {
    setStep("type")
  }

  return {
    t,
    step,
    selectedType,
    meta,
    form,
    setFormField,
    isSubmitting,
    isSingleDay,
    leaveBalance,
    handleSubmit,
    handleBackToTypePicker,
  }
}
