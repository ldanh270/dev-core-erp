import type { IEmployeeStatus } from "../constants/entities/employee.config.js"

/** Query parameters for paginated and filtered employee directory lookups. */
export interface IListEmployeesInput {
  page?: number
  pageSize?: number
  search?: string
  role?: string
  status?: IEmployeeStatus
}

/** Payload for provisioning a new employee record via `POST /api/employees`. */
export interface ICreateEmployeeInput {
  email: string
  firstName: string
  lastName: string
  role: string
  joinDate?: string
}

/** Partial payload for editing an employee's core identity or assigned role. */
export interface IUpdateEmployeeInput {
  firstName?: string
  lastName?: string
  role?: string
}

/** Payload for transitioning an employee's employment status with an optional audit reason. */
export interface IUpdateEmployeeStatusInput {
  status: IEmployeeStatus
  reason?: string
}
