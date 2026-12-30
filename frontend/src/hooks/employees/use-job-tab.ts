import { EMPLOYEE_STATUS } from "@/config/entities/employee.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { usePayslipTemplates } from "@/hooks/payroll/use-payslip-templates"
import { useRoles } from "@/hooks/security/queries/use-security-query"
import { usePermission } from "@/hooks/use-permission"
import { usePositions } from "@/hooks/use-position-query"
import { getDefaultPayslipTemplate } from "@/lib/api/payroll.api"
import { getJobFieldError } from "@/lib/employee-form-validation"
import type { IEmployeeWizardFormData } from "@/types/employee-wizard.types"

import { useCallback, useEffect, useState } from "react"

/** Configuration parameters accepted by `useJobTab`. */
export interface IUseJobTabParams {
  formData: IEmployeeWizardFormData
  updateField: <K extends keyof IEmployeeWizardFormData>(
    field: K,
    value: IEmployeeWizardFormData[K],
  ) => void
}

/** Per-field validation messages computed for the job assignment section. */
export interface IJobTabErrors {
  employeeCode: string | null
  workLocation: string | null
  department: string | null
  positionId: string | null
  startDate: string | null
}

/**
 * Encapsulates directory/reference queries (roles, positions, active managers, payslip templates),
 * field blur tracking, collapsible section states, and default payslip template pre-fill for `JobTab`.
 *
 * @param params - Wizard form state and generic field updater callback.
 * @returns Reference option lists, validation errors, touched-field checker, section toggles, and payroll handlers.
 */
export function useJobTab({ formData, updateField }: IUseJobTabParams) {
  const { hasPermission } = usePermission()
  const canConfigurePayroll = hasPermission("payroll.create")

  const { data: rolesData } = useRoles()
  const roles = Array.isArray(rolesData?.data) ? rolesData.data : []
  const { data: positions = [] } = usePositions()
  const { data: employeesPage } = useEmployees({
    limit: SYSTEM_CONFIG.PAGINATION.BULK_LIMIT,
    status: EMPLOYEE_STATUS.ACTIVE,
  })
  const managerCandidates = employeesPage?.data ?? []
  const { data: templates = [] } = usePayslipTemplates()

  const [touchedFields, setTouchedFields] = useState<Set<string>>(() => new Set())
  const [openJobInfo, setOpenJobInfo] = useState(true)
  const [openAccountInfo, setOpenAccountInfo] = useState(true)
  const [openPayroll, setOpenPayroll] = useState(true)
  const [hasManualTemplateChoice, setHasManualTemplateChoice] = useState(false)

  useEffect(() => {
    if (!canConfigurePayroll || hasManualTemplateChoice) return
    let cancelled = false
    void getDefaultPayslipTemplate({
      employeeType: formData.employeeType || undefined,
      workScheduleType: formData.workScheduleType || undefined,
    })
      .then((tpl) => {
        if (!cancelled && tpl?.id) {
          updateField("salaryTemplateId", tpl.id)
        }
      })
      .catch(() => {
        // Ignore when caller lacks payroll.read or no default template is configured
      })
    return () => {
      cancelled = true
    }
  }, [
    canConfigurePayroll,
    formData.employeeType,
    formData.workScheduleType,
    hasManualTemplateChoice,
    updateField,
  ])

  const handleBlur = useCallback((field: string) => {
    setTouchedFields((prev) => {
      if (prev.has(field)) return prev
      const next = new Set(prev)
      next.add(field)
      return next
    })
  }, [])

  const toggleJobInfo = useCallback(() => {
    setOpenJobInfo((prev) => !prev)
  }, [])

  const toggleAccountInfo = useCallback(() => {
    setOpenAccountInfo((prev) => !prev)
  }, [])

  const togglePayroll = useCallback(() => {
    setOpenPayroll((prev) => !prev)
  }, [])

  const handleSelectSalaryTemplate = useCallback(
    (value: string) => {
      setHasManualTemplateChoice(true)
      updateField("salaryTemplateId", value === "NONE" ? "" : value)
    },
    [updateField],
  )

  const errors: IJobTabErrors = {
    employeeCode: getJobFieldError("employeeCode", formData.employeeCode) ?? null,
    workLocation: getJobFieldError("workLocation", formData.workLocation) ?? null,
    department: getJobFieldError("department", formData.department) ?? null,
    positionId: getJobFieldError("positionId", formData.positionId) ?? null,
    startDate: getJobFieldError("startDate", formData.startDate) ?? null,
  }

  return {
    roles,
    positions,
    managerCandidates,
    templates,
    canConfigurePayroll,
    touchedFields,
    errors,
    openJobInfo,
    toggleJobInfo,
    openAccountInfo,
    toggleAccountInfo,
    openPayroll,
    togglePayroll,
    handleBlur,
    handleSelectSalaryTemplate,
  }
}
