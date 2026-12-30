import { API_ENDPOINTS } from "@/config/api.config"
import { EMPLOYEE_STATUS } from "@/config/entities/employee.config"
import {
  PAYROLL_QUERY_KEYS,
  PAYROLL_SCOPE_TYPE,
  type PayrollScopeType,
} from "@/config/entities/payroll.config"
import { usePositions } from "@/hooks/use-position-query"
import apiClient from "@/lib/api-client"
import type { IPayrollScopeTargets } from "@/types/payroll.types"

import { useCallback } from "react"

import { useQuery } from "@tanstack/react-query"

/** Minimal active employee option rendered inside the EMPLOYEES scope checklist. */
export interface IActiveEmployeeOption {
  id: string
  fullName: string
  employeeCode?: string | null
  position?: string | null
}

/** Static employee-type filter options for `PayrollScopeSelector`. */
export const PAYROLL_SCOPE_EMPLOYEE_TYPE_OPTIONS = [
  { value: "FULL_TIME", label: "Toàn thời gian (Full-time)" },
  { value: "PART_TIME", label: "Bán thời gian (Part-time)" },
  { value: "CONTRACTOR", label: "Cộng tác viên (Contractor)" },
  { value: "INTERN", label: "Thực tập sinh (Intern)" },
] as const

/** Static work-schedule filter options for `PayrollScopeSelector`. */
export const PAYROLL_SCOPE_WORK_SCHEDULE_OPTIONS = [
  { value: "FULL_TIME", label: "Lịch Full-time" },
  { value: "PART_TIME", label: "Lịch Part-time" },
] as const

function toggleIdInList(current: string[] | undefined, value: string): string[] {
  const list = current ?? []
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

interface IUsePayrollScopeSelectorParams {
  scopeType: PayrollScopeType
  targets: IPayrollScopeTargets
  onTargetsChange: (next: IPayrollScopeTargets) => void
}

/**
 * Encapsulates reference data fetching (positions, active employees) and safe target toggling
 * for `PayrollScopeSelector` without dynamic object indexing.
 *
 * @param params - Active scope type, current targets, and change callback.
 * @returns Positions, active employees, and typed per-dimension toggle handlers.
 */
export function usePayrollScopeSelector({
  scopeType,
  targets,
  onTargetsChange,
}: IUsePayrollScopeSelectorParams) {
  const { data: positions } = usePositions()

  const { data: employees } = useQuery({
    queryKey: PAYROLL_QUERY_KEYS.SCOPE_ACTIVE_EMPLOYEES,
    queryFn: async () => {
      const res = await apiClient.get<{
        data: IActiveEmployeeOption[] | { data: IActiveEmployeeOption[] }
      }>(API_ENDPOINTS.PAYROLL.EMPLOYEE_SALARY_CONFIG, {
        params: { status: EMPLOYEE_STATUS.ACTIVE, limit: 200 },
      })
      const payload = res.data.data
      return Array.isArray(payload) ? payload : (payload?.data ?? [])
    },
    enabled: scopeType === PAYROLL_SCOPE_TYPE.EMPLOYEES,
    staleTime: 60_000,
  })

  const togglePositionId = useCallback(
    (id: string) => {
      onTargetsChange({ ...targets, positionIds: toggleIdInList(targets.positionIds, id) })
    },
    [onTargetsChange, targets],
  )

  const toggleEmployeeType = useCallback(
    (value: string) => {
      onTargetsChange({ ...targets, employeeTypes: toggleIdInList(targets.employeeTypes, value) })
    },
    [onTargetsChange, targets],
  )

  const toggleWorkScheduleType = useCallback(
    (value: string) => {
      onTargetsChange({
        ...targets,
        workScheduleTypes: toggleIdInList(targets.workScheduleTypes, value),
      })
    },
    [onTargetsChange, targets],
  )

  const toggleEmployeeId = useCallback(
    (id: string) => {
      onTargetsChange({ ...targets, employeeIds: toggleIdInList(targets.employeeIds, id) })
    },
    [onTargetsChange, targets],
  )

  return {
    positions,
    employees,
    togglePositionId,
    toggleEmployeeType,
    toggleWorkScheduleType,
    toggleEmployeeId,
  }
}
