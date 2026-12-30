import { DEVCORE_API_CONSTANTS } from "../constants/devcore-api.constants.js"
import type { ICreateShiftChangeRequestInput } from "../schemas/shift.schema.js"
import type { ISessionData } from "../types/session.types.js"
import { BaseApiService } from "./base-api.service.js"

/**
 * Proxies employee shift-change request submission, self-listing, and approval endpoints
 * to DevCore ERP.
 *
 * @layer Service
 */
export class ShiftChangeRequestService extends BaseApiService {
  /**
   * Lists shift-change requests created by the authenticated employee.
   *
   * @param session - Active MCP session.
   * @returns Caller's shift-change request list payload.
   * @throws {Error} When the backend query fails.
   */
  public async getMine(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SHIFT_CHANGE_MINE,
      )
      return res.data
    }, "Failed to fetch my shift change requests")
  }

  /**
   * Submits a new shift-change or peer-swap request for an existing employee shift.
   *
   * @param session - Active MCP session.
   * @param data - Target date, source shift ID, and optional target shift/colleague details.
   * @returns Created shift-change request payload.
   * @throws {Error} When validation fails or the shift is ineligible.
   */
  public async create(session: ISessionData, data: ICreateShiftChangeRequestInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SHIFT_CHANGE_REQUESTS,
        data,
      )
      return res.data
    }, "Failed to create shift change request")
  }

  /**
   * Approves a pending shift-change request directly via the shift-change approval endpoint.
   *
   * @param session - Active MCP session of an authorized approver.
   * @param id - Shift-change request CUID.
   * @returns Approved request payload.
   * @throws {Error} When unauthorized or state transition fails.
   */
  public async approve(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SHIFT_CHANGE_APPROVE(id),
      )
      return res.data
    }, "Failed to approve shift change request")
  }

  /**
   * Rejects a pending shift-change request directly via the shift-change rejection endpoint.
   *
   * @param session - Active MCP session of an authorized approver.
   * @param id - Shift-change request CUID.
   * @returns Rejected request payload.
   * @throws {Error} When unauthorized or state transition fails.
   */
  public async reject(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SHIFT_CHANGE_REJECT(id),
      )
      return res.data
    }, "Failed to reject shift change request")
  }
}

/** Shared shift-change request service instance for MCP shift-change tools. */
export const shiftChangeRequestService = new ShiftChangeRequestService()
