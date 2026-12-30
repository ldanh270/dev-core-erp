import { SYSTEM_CONFIG } from "@/config/system.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { useBulkAssignSalaryTemplate } from "@/hooks/payroll/use-employee-salary-config"
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"
import type { IPayslipTemplate } from "@/types/payroll.types"

import { useCallback, useMemo, useState } from "react"

/** Configuration parameters accepted by `useBulkAssignPayslipTemplateDialog`. */
export interface IUseBulkAssignPayslipTemplateDialogParams {
  template: IPayslipTemplate | null
  onOpenChange: (open: boolean) => void
}

/**
 * Encapsulates employee directory querying, multi-select state, assignment form fields,
 * and bulk mutation handling for `BulkAssignPayslipTemplateDialog`.
 *
 * @param params - Active payslip template being assigned and dialog visibility callback.
 * @returns Search/form state, visible employee records, selection helpers, and submit/close handlers.
 */
export function useBulkAssignPayslipTemplateDialog({
  template,
  onOpenChange,
}: IUseBulkAssignPayslipTemplateDialogParams) {
  const { t } = useLocale()
  const [search, setSearch] = useState("")
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [defaultBaseSalary, setDefaultBaseSalary] = useState(0)
  const [effectiveFrom, setEffectiveFrom] = useState(new Date().toISOString().split("T")[0])
  const [note, setNote] = useState("")
  const assignMutation = useBulkAssignSalaryTemplate()

  const { data: employeeData, isLoading } = useEmployees({
    page: 1,
    limit: SYSTEM_CONFIG.PAGINATION.BULK_LIMIT,
    search,
  })

  const employees = useMemo(() => employeeData?.data ?? [], [employeeData?.data])
  const visibleIds = useMemo(() => employees.map((employee) => employee.id), [employees])
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id))

  const toggleVisible = useCallback(() => {
    setSelectedIds((current) =>
      allVisibleSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : Array.from(new Set([...current, ...visibleIds])),
    )
  }, [allVisibleSelected, visibleIds])

  const toggleOne = useCallback((employeeId: string) => {
    setSelectedIds((current) =>
      current.includes(employeeId)
        ? current.filter((id) => id !== employeeId)
        : [...current, employeeId],
    )
  }, [])

  const handleClose = useCallback(() => {
    onOpenChange(false)
  }, [onOpenChange])

  const handleSubmit = useCallback(async () => {
    if (!template || selectedIds.length === 0) return
    try {
      const result = await assignMutation.mutateAsync({
        employeeIds: selectedIds,
        templateId: template.id,
        defaultBaseSalary,
        effectiveFrom: new Date(effectiveFrom).toISOString(),
        note: note || undefined,
      })
      toast.success(
        t(
          result.assignedCount === 1
            ? "payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.assignSuccessOne"
            : "payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.assignSuccessOther",
          { count: result.assignedCount },
        ),
      )
      setSelectedIds([])
      setNote("")
      onOpenChange(false)
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(
        error.response?.data?.message ||
          t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.assignErrorFallback"),
      )
    }
  }, [
    assignMutation,
    defaultBaseSalary,
    effectiveFrom,
    note,
    onOpenChange,
    selectedIds,
    t,
    template,
  ])

  return {
    search,
    setSearch,
    selectedIds,
    defaultBaseSalary,
    setDefaultBaseSalary,
    effectiveFrom,
    setEffectiveFrom,
    note,
    setNote,
    employees,
    isLoading,
    allVisibleSelected,
    isPending: assignMutation.isPending,
    toggleVisible,
    toggleOne,
    handleClose,
    handleSubmit,
  }
}
