import { PAYROLL_MESSAGES } from "@/config/messages/payroll.message"
import { ROUTES } from "@/config/routes.config"
import { useUpdatePayrollSettings } from "@/hooks/payroll/use-payroll-settings"
import { i18n } from "@/i18n"
import { routerNavigate } from "@/lib/router-navigator"
import { toast } from "@/lib/toast"
import type { IPayrollSettings } from "@/types/payroll.types"

import { useCallback } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

/** Zod validation schema enforcing valid monthly trigger/approval days and ordering. */
export const settingsSchema = z
  .object({
    triggerDay: z
      .number()
      .min(1, { error: () => PAYROLL_MESSAGES.VALIDATION.TRIGGER_DAY_RANGE })
      .max(28, { error: () => PAYROLL_MESSAGES.VALIDATION.TRIGGER_DAY_RANGE }),
    triggerHour: z.number().min(0).max(23),
    triggerMinute: z.number().min(0).max(59),
    approvalDay: z
      .number()
      .min(1, { error: () => PAYROLL_MESSAGES.VALIDATION.TRIGGER_DAY_RANGE })
      .max(28, { error: () => PAYROLL_MESSAGES.VALIDATION.TRIGGER_DAY_RANGE }),
    approvalHour: z.number().min(0).max(23),
    approvalMinute: z.number().min(0).max(59),
  })
  .refine((values) => values.approvalDay >= values.triggerDay, {
    // Keep the client aligned with the API rule that preserves the employee feedback window.
    error: () => i18n.t("payroll:managementPayslips.cycle.validation.approvalBeforeTrigger"),
    path: ["approvalDay"],
  })

/** Inferred form value contract for monthly payroll cycle configuration. */
export type SettingsFormValues = z.infer<typeof settingsSchema>

/** Configuration parameters accepted by `usePayrollCycleForm`. */
export interface IUsePayrollCycleFormParams {
  initialData: IPayrollSettings
  onSuccess?: () => void
}

/**
 * Manages payroll cycle form state, Zod validation, update mutation, and reset-on-cancel navigation.
 *
 * @param params - Persisted payroll settings snapshot and optional post-save callback.
 * @returns React Hook Form instance, submission state, and memoized submit/cancel handlers.
 */
export function usePayrollCycleForm({ initialData, onSuccess }: IUsePayrollCycleFormParams) {
  const { mutateAsync: updateSettings, isPending } = useUpdatePayrollSettings()

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      triggerDay: initialData?.triggerDay || 5,
      triggerHour: initialData?.triggerHour || 0,
      triggerMinute: initialData?.triggerMinute || 0,
      approvalDay: initialData?.approvalDay || 10,
      approvalHour: initialData?.approvalHour || 0,
      approvalMinute: initialData?.approvalMinute || 0,
    },
  })

  const onSubmit = async (values: SettingsFormValues) => {
    try {
      await updateSettings(values)
      toast.success(PAYROLL_MESSAGES.SUCCESS.UPDATE_PAYROLL_CYCLE)
      // Update default values to new ones to reset isDirty state
      form.reset(values)
      if (onSuccess) onSuccess()
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message || PAYROLL_MESSAGES.ERRORS.UPDATE_PAYROLL_CYCLE)
    }
  }

  const handleCancel = useCallback(() => {
    form.reset({
      triggerDay: initialData.triggerDay,
      triggerHour: initialData.triggerHour,
      triggerMinute: initialData.triggerMinute,
      approvalDay: initialData.approvalDay,
      approvalHour: initialData.approvalHour,
      approvalMinute: initialData.approvalMinute,
    })
    routerNavigate(ROUTES.PAYROLL.LIST)
  }, [form, initialData])

  return { form, isPending, onSubmit: form.handleSubmit(onSubmit), handleCancel }
}
