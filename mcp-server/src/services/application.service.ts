import { DEVCORE_API_CONSTANTS } from "../constants/devcore-api.constants.js"
import { APPLICATION_STATUS } from "../constants/entities/attendance.config.js"
import type {
  CreateApplicationPayload,
  ListApplicationsInput,
} from "../schemas/application.schema.js"
import type { ISessionData } from "../types/session.types.js"
import { BaseApiService } from "./base-api.service.js"

/**
 * Proxies HR application lifecycle operations (create, query, cancel, approve, reject)
 * to the DevCore ERP backend on behalf of an authenticated MCP session.
 *
 * @layer Service
 */
export class ApplicationService extends BaseApiService {
  /**
   * Submits a new HR application (leave, OT, WFH, shift swap, late/early, forgot card, regime,
   * recruitment, or resignation) under the authenticated employee.
   *
   * @param session - Active MCP session providing bearer credentials.
   * @param data - Discriminated application payload validated against the backend contract.
   * @returns Created application envelope from DevCore ERP.
   * @throws {Error} When validation fails or the backend rejects the request.
   */
  public async createApplication(session: ISessionData, data: CreateApplicationPayload) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.APPLICATION.BASE,
        data,
      )
      return res.data
    }, "Failed to create application")
  }

  /**
   * Retrieves paginated HR applications owned by the authenticated employee.
   *
   * @param session - Active MCP session.
   * @param params - Optional pagination, type, status, and date-range filters.
   * @returns Paginated list of the caller's applications.
   * @throws {Error} When the backend query fails.
   */
  public async getMyApplications(session: ISessionData, params?: ListApplicationsInput) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.APPLICATION.ME, {
        params,
      })
      return res.data
    }, "Failed to fetch my applications")
  }

  /**
   * Fetches full details of a single HR application by its CUID.
   *
   * @param session - Active MCP session.
   * @param id - Application CUID visible to the caller.
   * @returns Application detail envelope.
   * @throws {Error} When the application is missing or caller lacks read permission.
   */
  public async getApplication(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.APPLICATION.BY_ID(id),
      )
      return res.data
    }, "Failed to fetch application")
  }

  /**
   * Cancels a pending HR application owned by the caller.
   *
   * @param session - Active MCP session.
   * @param id - Application CUID to cancel.
   * @param reason - Optional cancellation explanation recorded for audit history.
   * @returns Updated cancelled application payload.
   * @throws {Error} When the application is no longer pending or cannot be cancelled.
   */
  public async cancelApplication(session: ISessionData, id: string, reason?: string) {
    return this.execute(async () => {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.APPLICATION.CANCEL(id),
        { reason },
      )
      return res.data
    }, "Failed to cancel application")
  }

  /**
   * Lists company-wide HR applications for privileged reviewer roles.
   *
   * @param session - Active MCP session with manager/HR/admin access.
   * @param params - Optional pagination, employee, type, status, and date filters.
   * @returns Paginated collection of matching applications.
   * @throws {Error} When caller lacks permission or the backend request fails.
   */
  public async listAllApplications(session: ISessionData, params?: ListApplicationsInput) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.APPLICATION.BASE, {
        params,
      })
      return res.data
    }, "Failed to list applications")
  }

  /**
   * Lists HR applications belonging to a specific employee for authorized reviewers.
   *
   * @param session - Active MCP session.
   * @param employeeId - Target employee CUID.
   * @param params - Optional pagination, type, status, and date-range filters.
   * @returns Paginated list of applications for the requested employee.
   * @throws {Error} When unauthorized or employee lookup fails.
   */
  public async listApplicationsByEmployee(
    session: ISessionData,
    employeeId: string,
    params?: ListApplicationsInput,
  ) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.APPLICATION.BY_EMPLOYEE(employeeId),
        { params },
      )
      return res.data
    }, "Failed to fetch employee applications")
  }

  /**
   * Marks a pending HR application as `APPROVED`.
   *
   * @param session - Active MCP session of an authorized approver.
   * @param id - Application CUID to approve.
   * @returns Approved application payload.
   * @throws {Error} When the caller lacks approval rights or the transition is invalid.
   */
  public async approveApplication(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.APPLICATION.APPROVE(id),
        { status: APPLICATION_STATUS.APPROVED },
      )
      return res.data
    }, "Failed to approve application")
  }

  /**
   * Marks a pending HR application as `REJECTED` with a mandatory audit reason.
   *
   * @param session - Active MCP session of an authorized approver.
   * @param id - Application CUID to reject.
   * @param reason - Rejection explanation (5-500 characters) surfaced to the applicant.
   * @returns Rejected application payload.
   * @throws {Error} When unauthorized, reason is invalid, or state transition fails.
   */
  public async rejectApplication(session: ISessionData, id: string, reason: string) {
    return this.execute(async () => {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.APPLICATION.REJECT(id),
        { rejectReason: reason },
      )
      return res.data
    }, "Failed to reject application")
  }
}

/** Shared application service instance for MCP application tools. */
export const applicationService = new ApplicationService()
