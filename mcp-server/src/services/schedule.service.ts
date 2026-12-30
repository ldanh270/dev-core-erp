import { DEVCORE_API_CONSTANTS } from "../constants/devcore-api.constants.js"
import type {
  IAssignScheduleInput,
  IGenerateScheduleInput,
  IOverrideShiftInput,
  IUpdateScheduleSettingsInput,
} from "../schemas/shift.schema.js"
import type { ISessionData } from "../types/session.types.js"
import { BaseApiService } from "./base-api.service.js"

/**
 * Proxies employee shift schedule lookups, manual overrides, batch generation,
 * and auto-generation cron settings to DevCore ERP.
 *
 * @layer Service
 */
export class ScheduleService extends BaseApiService {
  /**
   * Fetches the authenticated employee's active shift schedule.
   *
   * @param session - Active MCP session.
   * @returns Current schedule payload.
   * @throws {Error} When the backend query fails.
   */
  public async getMySchedule(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SCHEDULES_MY,
      )
      return res.data
    }, "Failed to fetch my schedule")
  }

  /**
   * Lists all past and future shift schedules for the authenticated employee.
   *
   * @param session - Active MCP session.
   * @returns Complete schedule history payload.
   * @throws {Error} When the backend query fails.
   */
  public async listMySchedules(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SCHEDULES_MY_ALL,
      )
      return res.data
    }, "Failed to list my schedules")
  }

  /**
   * Fetches the active schedule for a specific employee (Admin / HR / GM).
   *
   * @param session - Active MCP session.
   * @param employeeId - Target employee CUID.
   * @returns Employee schedule payload.
   * @throws {Error} When unauthorized or employee lookup fails.
   */
  public async getEmployeeSchedule(session: ISessionData, employeeId: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SCHEDULES_EMPLOYEE(employeeId),
      )
      return res.data
    }, "Failed to fetch employee schedule")
  }

  /**
   * Lists all historical and upcoming schedules for a specific employee.
   *
   * @param session - Active MCP session.
   * @param employeeId - Target employee CUID.
   * @returns Employee schedule history payload.
   * @throws {Error} When unauthorized or query fails.
   */
  public async listEmployeeSchedules(session: ISessionData, employeeId: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SCHEDULES_EMPLOYEE_ALL(employeeId),
      )
      return res.data
    }, "Failed to list employee schedules")
  }

  /**
   * Manually assigns a shift to one or more employees over an inclusive date span.
   *
   * @param session - Active MCP session.
   * @param data - Employee IDs, shift ID, and `YYYY-MM-DD` range bounds.
   * @returns Assignment result payload.
   * @throws {Error} When validation or authorization fails.
   */
  public async assign(session: ISessionData, data: IAssignScheduleInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SCHEDULES_ASSIGN,
        data,
      )
      return res.data
    }, "Failed to assign schedule")
  }

  /**
   * Overrides a single day's shift assignment for one employee.
   *
   * @param session - Active MCP session.
   * @param data - Employee ID, `YYYY-MM-DD` date, replacement shift ID, and optional note.
   * @returns Override confirmation payload.
   * @throws {Error} When override validation or authorization fails.
   */
  public async override(session: ISessionData, data: IOverrideShiftInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SCHEDULES_OVERRIDE,
        data,
      )
      return res.data
    }, "Failed to override shift")
  }

  /**
   * Runs a non-persisting preview of schedules that would be generated from weekly templates.
   *
   * @param session - Active MCP session.
   * @param data - Target generation window (`startDate` and `endDate`).
   * @returns Preview payload summarizing planned shift instances.
   * @throws {Error} When date bounds are invalid or preview fails.
   */
  public async previewGenerate(session: ISessionData, data: IGenerateScheduleInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SCHEDULES_GENERATE_PREVIEW,
        data,
      )
      return res.data
    }, "Failed to preview generated schedule")
  }

  /**
   * Materializes employee shift schedules from weekly templates for the requested date window.
   *
   * @param session - Active MCP session.
   * @param data - Inclusive generation window (`startDate` and `endDate`).
   * @returns Generation summary payload.
   * @throws {Error} When unauthorized or schedule generation fails.
   */
  public async generate(session: ISessionData, data: IGenerateScheduleInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SCHEDULES_GENERATE,
        data,
      )
      return res.data
    }, "Failed to generate schedule")
  }

  /**
   * Retrieves global auto-generation schedule cron settings.
   *
   * @param session - Active MCP session.
   * @returns Schedule automation settings payload.
   * @throws {Error} When unauthorized or lookup fails.
   */
  public async getSettings(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SCHEDULES_SETTINGS,
      )
      return res.data
    }, "Failed to fetch schedule settings")
  }

  /**
   * Updates the weekly day/hour/minute trigger for automatic schedule generation.
   *
   * @param session - Active MCP session.
   * @param data - Trigger day of week (`0=Sun..6=Sat`) and optional hour/minute.
   * @returns Updated schedule automation settings payload.
   * @throws {Error} When validation or authorization fails.
   */
  public async updateSettings(session: ISessionData, data: IUpdateScheduleSettingsInput) {
    return this.execute(async () => {
      const res = await this.client(session).put(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SCHEDULES_SETTINGS,
        data,
      )
      return res.data
    }, "Failed to update schedule settings")
  }
}

/** Shared schedule service instance for MCP schedule tools. */
export const scheduleService = new ScheduleService()
