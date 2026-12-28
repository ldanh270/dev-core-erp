import { PAYROLL_SCOPE_TYPE } from "@/configs/entities/payroll.config.ts"
import type { IPayrollScopeInputDTO, IPayrollScopeTargetsDTO } from "@/types/payroll.types.ts"

import type { EmployeeType, PayrollScopeType, WorkScheduleType } from "@prisma/client"

/** Minimal employee attributes needed for scope evaluation across payroll modules. */
export interface IScopeMatchableEmployee {
  id: string
  positionId: string | null
  employeeType: EmployeeType
  workScheduleType: WorkScheduleType
}

/** Normalized target row persisted in `*Target` scope join tables. */
export interface IScopeTargetRow {
  positionId?: string | null
  employeeType?: EmployeeType | null
  workScheduleType?: WorkScheduleType | null
  employeeId?: string | null
}

/**
 * Strategy contract encapsulating employee matching and target flattening for one scope dimension.
 *
 * @pattern Strategy
 */
export interface IPayrollScopeStrategy {
  matches(employee: IScopeMatchableEmployee, targets: readonly IScopeTargetRow[]): boolean
  flatten(targets: IPayrollScopeTargetsDTO): IScopeTargetRow[]
}

/**
 * Open/Closed registry mapping each `PayrollScopeType` to its matching & flattening strategy.
 * Adding a new dimension (e.g. `DEPARTMENT`) only requires registering one strategy entry.
 *
 * @pattern Strategy
 */
const PAYROLL_SCOPE_STRATEGIES: ReadonlyMap<PayrollScopeType, IPayrollScopeStrategy> = new Map<
  PayrollScopeType,
  IPayrollScopeStrategy
>([
  [
    PAYROLL_SCOPE_TYPE.ALL,
    {
      matches: () => true,
      flatten: () => [],
    },
  ],
  [
    PAYROLL_SCOPE_TYPE.POSITION,
    {
      matches: (employee, targets) =>
        Boolean(employee.positionId && targets.some((t) => t.positionId === employee.positionId)),
      flatten: (targets) =>
        Array.from(new Set(targets.positionIds ?? [])).map((positionId) => ({ positionId })),
    },
  ],
  [
    PAYROLL_SCOPE_TYPE.EMPLOYEE_TYPE,
    {
      matches: (employee, targets) =>
        targets.some((t) => t.employeeType === employee.employeeType),
      flatten: (targets) =>
        Array.from(new Set(targets.employeeTypes ?? [])).map((employeeType) => ({ employeeType })),
    },
  ],
  [
    PAYROLL_SCOPE_TYPE.WORK_SCHEDULE_TYPE,
    {
      matches: (employee, targets) =>
        targets.some((t) => t.workScheduleType === employee.workScheduleType),
      flatten: (targets) =>
        Array.from(new Set(targets.workScheduleTypes ?? [])).map((workScheduleType) => ({
          workScheduleType,
        })),
    },
  ],
  [
    PAYROLL_SCOPE_TYPE.EMPLOYEES,
    {
      matches: (employee, targets) => targets.some((t) => t.employeeId === employee.id),
      flatten: (targets) =>
        Array.from(new Set(targets.employeeIds ?? [])).map((employeeId) => ({ employeeId })),
    },
  ],
])

/**
 * Evaluates whether an employee belongs to a given payroll, adjustment, or advance scope.
 *
 * @param employee - Active employee slice carrying scope-relevant attributes.
 * @param scopeType - Selected scope dimension (`ALL`, `POSITION`, `EMPLOYEE_TYPE`, etc.).
 * @param targets - Persisted target rows constraining the scope.
 * @returns `true` when the employee satisfies the registered scope strategy, otherwise `false`.
 */
export function matchesPayrollScope(
  employee: IScopeMatchableEmployee,
  scopeType: PayrollScopeType,
  targets: readonly IScopeTargetRow[],
): boolean {
  const strategy = PAYROLL_SCOPE_STRATEGIES.get(scopeType)
  return strategy ? strategy.matches(employee, targets) : false
}

/**
 * Converts structured API scope targets into deduplicated rows for `*Target` join tables.
 *
 * @param input - Scope type and optional dimension ID arrays from a validated request DTO.
 * @returns Deduplicated target rows ready for Prisma nested `create`.
 */
export function flattenScopeTargets(input: IPayrollScopeInputDTO): IScopeTargetRow[] {
  if (!input.targets) return []
  const strategy = PAYROLL_SCOPE_STRATEGIES.get(input.scopeType)
  return strategy ? strategy.flatten(input.targets) : []
}
