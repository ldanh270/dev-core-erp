import { DEVCORE_API_CONSTANTS } from "../constants/devcore-api.constants.js"
import type {
  CreateEmployeeInput,
  ListEmployeesInput,
  UpdateEmployeeInput,
  UpdateEmployeeStatusInput,
} from "../schemas/employee.schema.js"
import { SessionData } from "../types/session.types.js"
import { BaseApiService } from "./base-api.service.js"

export class EmployeeService extends BaseApiService {

  async list(session: SessionData, params?: ListEmployeesInput) {
    try {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.EMPLOYEE.BASE, {
        params,
      })
      return res.data
    } catch (e: unknown) {
      this.handleError(e, "Failed to list employees")
    }
  }

  async listApprovers(session: SessionData) {
    try {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.EMPLOYEE.APPROVERS)
      return res.data
    } catch (e: unknown) {
      this.handleError(e, "Failed to list approvers")
    }
  }

  async getOne(session: SessionData, id: string) {
    try {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.EMPLOYEE.BY_ID(id))
      return res.data
    } catch (e: unknown) {
      this.handleError(e, "Failed to fetch employee")
    }
  }

  async create(session: SessionData, data: CreateEmployeeInput) {
    try {
      const res = await this.client(session).post(DEVCORE_API_CONSTANTS.ENDPOINTS.EMPLOYEE.BASE, data)
      return res.data
    } catch (e: unknown) {
      this.handleError(e, "Failed to create employee")
    }
  }

  async update(session: SessionData, id: string, data: UpdateEmployeeInput) {
    try {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.EMPLOYEE.BY_ID(id),
        data,
      )
      return res.data
    } catch (e: unknown) {
      this.handleError(e, "Failed to update employee")
    }
  }

  async updateStatus(session: SessionData, id: string, data: UpdateEmployeeStatusInput) {
    try {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.EMPLOYEE.STATUS(id),
        data,
      )
      return res.data
    } catch (e: unknown) {
      this.handleError(e, "Failed to update employee status")
    }
  }

  async delete(session: SessionData, id: string) {
    try {
      const res = await this.client(session).delete(DEVCORE_API_CONSTANTS.ENDPOINTS.EMPLOYEE.BY_ID(id))
      return res.data
    } catch (e: unknown) {
      this.handleError(e, "Failed to delete employee")
    }
  }
}

export const employeeService = new EmployeeService()
