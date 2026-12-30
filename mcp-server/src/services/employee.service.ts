import { DEVCORE_API_CONSTANTS } from "../constants/devcore-api.constants.js"
import type {
  ICreateEmployeeInput,
  IListEmployeesInput,
  IUpdateEmployeeInput,
  IUpdateEmployeeStatusInput,
} from "../schemas/employee.schema.js"
import type { ISessionData } from "../types/session.types.js"
import { BaseApiService } from "./base-api.service.js"

/**
 * Proxies employee directory CRUD, approver discovery, and status transitions to DevCore ERP.
 *
 * @layer Service
 */
export class EmployeeService extends BaseApiService {
  /**
   * Retrieves a paginated, optionally filtered list of employees visible to the caller.
   *
   * @param session - Active MCP session.
   * @param params - Optional pagination, search term, role, and status filters.
   * @returns Paginated employee directory response.
   * @throws {Error} When the directory query fails.
   */
  public async list(session: ISessionData, params?: IListEmployeesInput) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.EMPLOYEE.BASE, {
        params,
      })
      return res.data
    }, "Failed to list employees")
  }

  /**
   * Lists employees eligible to approve HR applications (Team Leader, HR, GM, Admin).
   *
   * @param session - Active MCP session.
   * @returns Approver candidate list payload.
   * @throws {Error} When the approver lookup fails.
   */
  public async listApprovers(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.EMPLOYEE.APPROVERS)
      return res.data
    }, "Failed to list approvers")
  }

  /**
   * Fetches detailed profile information for a single employee by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Target employee CUID.
   * @returns Employee detail payload.
   * @throws {Error} When the employee does not exist or caller lacks access.
   */
  public async getOne(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.EMPLOYEE.BY_ID(id))
      return res.data
    }, "Failed to fetch employee")
  }

  /**
   * Provisions a new employee record (restricted to Admin, HR Manager, and General Manager).
   *
   * @param session - Active MCP session with employee creation privileges.
   * @param data - Email, full name parts, role identifier, and optional join date.
   * @returns Created employee payload.
   * @throws {Error} When email conflicts, validation fails, or caller is unauthorized.
   */
  public async create(session: ISessionData, data: ICreateEmployeeInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.EMPLOYEE.BASE,
        data,
      )
      return res.data
    }, "Failed to create employee")
  }

  /**
   * Partially updates an employee's name or assigned role.
   *
   * @param session - Active MCP session.
   * @param id - Target employee CUID.
   * @param data - Partial employee attribute updates.
   * @returns Updated employee payload.
   * @throws {Error} When unauthorized, missing, or validation fails.
   */
  public async update(session: ISessionData, id: string, data: IUpdateEmployeeInput) {
    return this.execute(async () => {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.EMPLOYEE.BY_ID(id),
        data,
      )
      return res.data
    }, "Failed to update employee")
  }

  /**
   * Transitions an employee's lifecycle status (e.g. `ACTIVE`, `ON_LEAVE`, `TERMINATED`).
   *
   * @param session - Active MCP session.
   * @param id - Target employee CUID.
   * @param data - Target status and optional audit reason.
   * @returns Updated employee status payload.
   * @throws {Error} When transition or authorization fails.
   */
  public async updateStatus(session: ISessionData, id: string, data: IUpdateEmployeeStatusInput) {
    return this.execute(async () => {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.EMPLOYEE.STATUS(id),
        data,
      )
      return res.data
    }, "Failed to update employee status")
  }

  /**
   * Soft-deletes an employee record via `DELETE /api/employees/:id`.
   *
   * @param session - Active MCP session.
   * @param id - Employee CUID to delete.
   * @returns Deletion confirmation payload.
   * @throws {Error} When unauthorized or the employee cannot be deleted.
   */
  public async delete(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).delete(
        DEVCORE_API_CONSTANTS.ENDPOINTS.EMPLOYEE.BY_ID(id),
      )
      return res.data
    }, "Failed to delete employee")
  }
}

/** Shared employee service instance for MCP employee tools. */
export const employeeService = new EmployeeService()
