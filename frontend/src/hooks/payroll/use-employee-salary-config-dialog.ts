import { PAYROLL_MESSAGES } from "@/config/messages/payroll.message"
import {
  useActiveSalaryConfig,
  useAssignSalaryConfig,
  usePayslipTemplates,
  useSalaryConfigHistory,
} from "@/hooks/payroll/use-employee-salary-config"
import { usePermission } from "@/hooks/use-permission"
import { toast } from "@/lib/toast"
import { type SalaryConfigFormValues, salaryConfigFormSchema } from "@/schemas/payroll.schema"

import { useCallback, useEffect, useState } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

/** Options for the employee salary configuration dialog hook. */
export interface IUseEmployeeSalaryConfigDialogOptions {
  open: boolean
  onOpenChange: (open: boolean) => void
  employee: { id: string; fullName: string; position?: string } | null
}

/**
 * Manages form state, active config hydration, history loading, and submission
 * for `EmployeeSalaryConfigDialog`.
 *
 * @param options - Dialog visibility flag, close callback, and target employee summary.
 * @returns Permission flag, tab state, react-hook-form instance, query data, and submit handler.
 */
export function useEmployeeSalaryConfigDialog({
  open,
  onOpenChange,
  employee,
}: IUseEmployeeSalaryConfigDialogOptions) {
  const { hasPermission } = usePermission()
  const canReadConfig = hasPermission("payroll.read")
  const [activeTab, setActiveTab] = useState<string>("config")

  const { data: templates } = usePayslipTemplates()
  const { data: activeConfig, isLoading: isActiveLoading } = useActiveSalaryConfig(
    employee?.id || "",
  )
  const { data: history, isLoading: isHistoryLoading } = useSalaryConfigHistory(employee?.id || "")
  const assignMutation = useAssignSalaryConfig()

  const form = useForm<SalaryConfigFormValues>({
    resolver: zodResolver(salaryConfigFormSchema),
    defaultValues: {
      templateId: "",
      baseSalary: 0,
      effectiveFrom: new Date().toISOString().split("T")[0],
      note: "",
    },
  })

  const { reset } = form

  useEffect(() => {
    if (open) {
      setActiveTab("config")
    }
  }, [open])

  useEffect(() => {
    if (open && activeConfig) {
      reset({
        templateId: activeConfig.templateId,
        baseSalary: Number(activeConfig.baseSalary),
        effectiveFrom: new Date(activeConfig.effectiveFrom).toISOString().split("T")[0],
        note: activeConfig.note || "",
      })
    } else if (open) {
      // Auto pre-fill default PayslipTemplate for first-time employee onboarding
      const defaultTemplate = templates?.find((t) => t.isDefault) ?? templates?.[0]
      reset({
        templateId: defaultTemplate?.id ?? "",
        baseSalary: 0,
        effectiveFrom: new Date().toISOString().split("T")[0],
        note: "",
      })
    }
  }, [open, activeConfig, templates, reset])

  const onSubmit = useCallback(
    async (values: SalaryConfigFormValues) => {
      if (!employee) return

      try {
        await assignMutation.mutateAsync({
          employeeId: employee.id,
          templateId: values.templateId,
          baseSalary: values.baseSalary,
          effectiveFrom: new Date(values.effectiveFrom).toISOString(),
          note: values.note,
        })
        toast.success(PAYROLL_MESSAGES.SUCCESS.UPDATE_SALARY_CONFIG)
        onOpenChange(false)
      } catch (err) {
        const error = err as { response?: { data?: { message?: string } } }
        toast.error(error.response?.data?.message || PAYROLL_MESSAGES.ERRORS.UPDATE_SALARY_CONFIG)
      }
    },
    [assignMutation, employee, onOpenChange],
  )

  return {
    canReadConfig,
    activeTab,
    setActiveTab,
    templates,
    isActiveLoading,
    history,
    isHistoryLoading,
    isPending: assignMutation.isPending,
    form,
    onSubmit,
  }
}
