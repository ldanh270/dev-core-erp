import { DEVCORE_API_CONSTANTS } from "../constants/devcore-api.constants.js"
import type { ICreateShiftInput, IUpdateShiftInput } from "../schemas/shift.schema.js"
import type { ISessionData } from "../types/session.types.js"
import { BaseApiService } from "./base-api.service.js"

/**
 * Proxies working shift definition CRUD operations to DevCore ERP.
 *
 * @layer Service
 */
export class ShiftService extends BaseApiService {
  /**
   * Lists all configured working shift definitions.
   *
   * @param session - Active MCP session.
   * @returns Shift catalog payload.
   * @throws {Error} When unauthorized or lookup fails.
   */
  public async list(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.BASE)
      return res.data
    }, "Failed to list shifts")
  }

  /**
   * Fetches a single working shift definition by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Working shift CUID.
   * @returns Shift detail payload.
   * @throws {Error} When the shift does not exist.
   */
  public async getOne(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.BY_ID(id))
      return res.data
    }, "Failed to fetch shift")
  }

  /**
   * Creates a new working shift definition (Admin / HR Manager).
   *
   * @param session - Active MCP session.
   * @param data - Shift name, `HH:mm` time boundaries, optional breaks, and work-day value.
   * @returns Created shift payload.
   * @throws {Error} When validation or authorization fails.
   */
  public async create(session: ISessionData, data: ICreateShiftInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.BASE, data)
      return res.data
    }, "Failed to create shift")
  }

  /**
   * Partially updates an existing working shift definition.
   *
   * @param session - Active MCP session.
   * @param id - Working shift CUID.
   * @param data - Partial shift attribute updates.
   * @returns Updated shift payload.
   * @throws {Error} When the shift is missing or validation fails.
   */
  public async update(session: ISessionData, id: string, data: IUpdateShiftInput) {
    return this.execute(async () => {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.BY_ID(id),
        data,
      )
      return res.data
    }, "Failed to update shift")
  }

  /**
   * Deletes a working shift definition by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Working shift CUID.
   * @returns Deletion confirmation payload.
   * @throws {Error} When unauthorized or the shift is still in active use.
   */
  public async delete(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).delete(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.BY_ID(id),
      )
      return res.data
    }, "Failed to delete shift")
  }
}

/** Shared shift service instance for MCP shift tools. */
export const shiftService = new ShiftService()
