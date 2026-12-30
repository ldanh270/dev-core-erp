import { DEVCORE_API_CONSTANTS } from "../constants/devcore-api.constants.js"
import type { ICreateHolidayInput, IUpdateHolidayInput } from "../schemas/shift.schema.js"
import type { ISessionData } from "../types/session.types.js"
import { BaseApiService } from "./base-api.service.js"

/**
 * Proxies company and public holiday calendar management operations to DevCore ERP.
 *
 * @layer Service
 */
export class HolidayService extends BaseApiService {
  /**
   * Lists all configured holiday calendar entries.
   *
   * @param session - Active MCP session.
   * @returns Holiday list payload.
   * @throws {Error} When unauthorized or the backend query fails.
   */
  public async list(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.HOLIDAY.BASE)
      return res.data
    }, "Failed to list holidays")
  }

  /**
   * Fetches a single holiday entry by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Holiday CUID.
   * @returns Holiday detail payload.
   * @throws {Error} When the holiday is not found.
   */
  public async getOne(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.HOLIDAY.BY_ID(id))
      return res.data
    }, "Failed to fetch holiday")
  }

  /**
   * Checks whether a given `YYYY-MM-DD` date falls on an active holiday.
   *
   * @param session - Active MCP session.
   * @param date - Calendar date string (`YYYY-MM-DD`) to evaluate.
   * @returns Holiday match indicator and matching holiday metadata if applicable.
   * @throws {Error} When the date parameter is invalid or the backend request fails.
   */
  public async check(session: ISessionData, date: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.HOLIDAY.CHECK, {
        params: { date },
      })
      return res.data
    }, "Failed to check holiday")
  }

  /**
   * Creates a new holiday span in the company calendar.
   *
   * @param session - Active MCP session.
   * @param data - Holiday title, date bounds, classification, and optional description.
   * @returns Created holiday payload.
   * @throws {Error} When date validation or authorization fails.
   */
  public async create(session: ISessionData, data: ICreateHolidayInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.HOLIDAY.BASE,
        data,
      )
      return res.data
    }, "Failed to create holiday")
  }

  /**
   * Partially updates an existing holiday entry.
   *
   * @param session - Active MCP session.
   * @param id - Holiday CUID to modify.
   * @param data - Partial holiday updates.
   * @returns Updated holiday payload.
   * @throws {Error} When the holiday is missing or validation fails.
   */
  public async update(session: ISessionData, id: string, data: IUpdateHolidayInput) {
    return this.execute(async () => {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.HOLIDAY.BY_ID(id),
        data,
      )
      return res.data
    }, "Failed to update holiday")
  }

  /**
   * Removes a holiday entry from the calendar.
   *
   * @param session - Active MCP session.
   * @param id - Holiday CUID to delete.
   * @returns Deletion confirmation payload.
   * @throws {Error} When unauthorized or deletion fails.
   */
  public async delete(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).delete(
        DEVCORE_API_CONSTANTS.ENDPOINTS.HOLIDAY.BY_ID(id),
      )
      return res.data
    }, "Failed to delete holiday")
  }
}

/** Shared holiday service instance for MCP holiday tools. */
export const holidayService = new HolidayService()
