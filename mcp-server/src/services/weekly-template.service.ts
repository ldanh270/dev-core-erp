import { DEVCORE_API_CONSTANTS } from "../constants/devcore-api.constants.js"
import type {
  ICreateWeeklyTemplateInput,
  IUpdateWeeklyTemplateInput,
} from "../schemas/shift.schema.js"
import type { ISessionData } from "../types/session.types.js"
import { BaseApiService } from "./base-api.service.js"

/**
 * Proxies weekly schedule template CRUD and employee batch-application operations to DevCore ERP.
 *
 * @layer Service
 */
export class WeeklyTemplateService extends BaseApiService {
  /**
   * Lists all configured weekly schedule templates.
   *
   * @param session - Active MCP session.
   * @returns Weekly template collection payload.
   * @throws {Error} When unauthorized or query fails.
   */
  public async list(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.WEEKLY_TEMPLATE.BASE,
      )
      return res.data
    }, "Failed to list weekly templates")
  }

  /**
   * Fetches a single weekly schedule template and its weekday shift slots by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Weekly template CUID.
   * @returns Weekly template detail payload.
   * @throws {Error} When the template does not exist.
   */
  public async getOne(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.WEEKLY_TEMPLATE.BY_ID(id),
      )
      return res.data
    }, "Failed to fetch weekly template")
  }

  /**
   * Creates a new 7-day shift schedule template.
   *
   * @param session - Active MCP session.
   * @param data - Template name, optional default flag, and weekday-to-shift mappings.
   * @returns Created weekly template payload.
   * @throws {Error} When validation or authorization fails.
   */
  public async create(session: ISessionData, data: ICreateWeeklyTemplateInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.WEEKLY_TEMPLATE.BASE,
        data,
      )
      return res.data
    }, "Failed to create weekly template")
  }

  /**
   * Partially updates a weekly schedule template and its weekday mappings.
   *
   * @param session - Active MCP session.
   * @param id - Weekly template CUID.
   * @param data - Partial template updates.
   * @returns Updated weekly template payload.
   * @throws {Error} When the template is missing or validation fails.
   */
  public async update(session: ISessionData, id: string, data: IUpdateWeeklyTemplateInput) {
    return this.execute(async () => {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.WEEKLY_TEMPLATE.BY_ID(id),
        data,
      )
      return res.data
    }, "Failed to update weekly template")
  }

  /**
   * Deletes a weekly schedule template by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Weekly template CUID.
   * @returns Deletion confirmation payload.
   * @throws {Error} When unauthorized or deletion fails.
   */
  public async delete(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).delete(
        DEVCORE_API_CONSTANTS.ENDPOINTS.WEEKLY_TEMPLATE.BY_ID(id),
      )
      return res.data
    }, "Failed to delete weekly template")
  }

  /**
   * Applies a weekly schedule template to a batch of employees.
   *
   * @param session - Active MCP session.
   * @param id - Weekly template CUID to apply.
   * @param employeeIds - Target employee CUIDs receiving this template.
   * @returns Batch application confirmation payload.
   * @throws {Error} When template or employee validation fails.
   */
  public async apply(session: ISessionData, id: string, employeeIds: string[]) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.WEEKLY_TEMPLATE.APPLY(id),
        { employeeIds },
      )
      return res.data
    }, "Failed to apply weekly template")
  }
}

/** Shared weekly template service instance for MCP weekly template tools. */
export const weeklyTemplateService = new WeeklyTemplateService()
