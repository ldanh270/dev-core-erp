import { PAYROLL_SCOPE_TYPE } from "@/configs/entities/payroll.config.ts"
import type { IPayrollScopeInputDTO, IPayrollScopeTargetsDTO } from "@/types/payroll.types.ts"

import type { EmployeeType, PayrollScopeType, WorkScheduleType } from "@prisma/client"

export interface IScopeMatchableEmployee {
  id: string
  positionId: string | null
  employeeType: EmployeeType
  workScheduleType: WorkScheduleType
}

export interface IScopeTargetRow {
  positionId?: string | null
  employeeType?: EmployeeType | null
  workScheduleType?: WorkScheduleType | null
  employeeId?: string | null
}

/**
 * Pure helper evaluating whether an employee matches a given payroll/adjustment/advance scope.
 */
export function matchesPayrollScope(
  employee: IScopeMatchableEmployee,
  scopeType: PayrollScopeType,
  targets: readonly IScopeTargetRow[],
): boolean {
  switch (scopeType) {
    case PAYROLL_SCOPE_TYPE.ALL:
      return true
    case PAYROLL_SCOPE_TYPE.POSITION:
      return Boolean(
        employee.positionId && targets.some((t) => t.positionId === employee.positionId),
      )
    case PAYROLL_SCOPE_TYPE.EMPLOYEE_TYPE:
      return targets.some((t) => t.employeeType === employee.employeeType)
    case PAYROLL_SCOPE_TYPE.WORK_SCHEDULE_TYPE:
      return targets.some((t) => t.workScheduleType === employee.workScheduleType)
    case PAYROLL_SCOPE_TYPE.EMPLOYEES:
      return targets.some((t) => t.employeeId === employee.id)
    default:
      return false
  }
}

/** Converts API scope targets DTO into flat DB rows for `*Target` join tables. */
export function flattenScopeTargets(input: IPayrollScopeInputDTO): IScopeTargetRow[] {
  const targets: IPayrollScopeTargetsDTO | undefined = input.targets
  if (!targets) return []

  switch (input.scopeType) {
    case PAYROLL_SCOPE_TYPE.ALL:
      return []
    case PAYROLL_SCOPE_TYPE.POSITION:
      return Array.from(new Set(targets.positionIds ?? [])).map((positionId) => ({ positionId }))
    case PAYROLL_SCOPE_TYPE.EMPLOYEE_TYPE:
      return Array.from(new Set(targets.employeeTypes ?? [])).map((employeeType) => ({
        employeeType,
      }))
    case PAYROLL_SCOPE_TYPE.WORK_SCHEDULE_TYPE:
      return Array.from(new Set(targets.workScheduleTypes ?? [])).map((workScheduleType) => ({
        workScheduleType,
      }))
    case PAYROLL_SCOPE_TYPE.EMPLOYEES:
      return Array.from(new Set(targets.employeeIds ?? [])).map((employeeId) => ({ employeeId }))
    default:
      return []
  }
}
