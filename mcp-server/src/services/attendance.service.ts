import { DEVCORE_API_CONSTANTS } from "../constants/devcore-api.constants.js"
import { APPLICATION_STATUS } from "../constants/entities/attendance.config.js"
import type {
  AssignScheduleInput,
  CreateShiftInput,
  GetAttendanceInput,
  LocationInput,
  OverrideScheduleInput,
  SubmitShiftChangeInput,
  UpdateShiftInput,
} from "../schemas/attendance.schema.js"
import type { ISessionData } from "../types/session.types.js"
import { BaseApiService } from "./base-api.service.js"

/**
 * Handles attendance punches, attendance history queries, and legacy shift/schedule endpoints
 * against the DevCore ERP backend.
 *
 * @layer Service
 */
export class AttendanceService extends BaseApiService {
  // Attendance

  /**
   * Records a GPS-tagged attendance punch; backend auto-classifies check-in vs check-out by midpoint.
   *
   * @param session - Active MCP session.
   * @param location - Caller latitude and longitude coordinates.
   * @returns Reconciled punch response; backend returns 409 on duplicate tap within 60 seconds.
   * @throws {Error} When geofence validation, duplicate-tap guard, or network call fails.
   */
  public async scan(session: ISessionData, location: LocationInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(DEVCORE_API_CONSTANTS.ENDPOINTS.ATTENDANCE.SCAN, {
        location,
      })
      return res.data
    }, "Attendance scan failed")
  }

  /**
   * Retrieves attendance history records scoped to the caller or filtered by employee for admins/HR.
   *
   * @param session - Active MCP session.
   * @param params - Optional ISO date bounds, employee filter, and attendance status filter.
   * @returns Attendance history payload.
   * @throws {Error} When the query fails or filters are invalid.
   */
  public async getHistory(session: ISessionData, params?: GetAttendanceInput) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.ATTENDANCE.BASE, {
        params,
      })
      return res.data
    }, "Failed to fetch attendance history")
  }

  // Shifts

  /**
   * Lists all configured working shifts from the backend catalog.
   *
   * @param session - Active MCP session.
   * @returns Shift list envelope.
   * @throws {Error} When unauthorized or the backend request fails.
   */
  public async listShifts(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.BASE)
      return res.data
    }, "Failed to fetch shifts")
  }

  /**
   * Fetches a single shift definition by its CUID.
   *
   * @param session - Active MCP session.
   * @param id - Working shift CUID.
   * @returns Shift detail payload.
   * @throws {Error} When the shift does not exist or lookup fails.
   */
  public async getShift(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.BY_ID(id))
      return res.data
    }, "Failed to fetch shift")
  }

  /**
   * Creates a shift using minute-offset boundaries.
   *
   * @param session - Active MCP session.
   * @param data - Shift name and start/end times in minutes from midnight.
   * @returns Created shift payload.
   * @throws {Error} When validation or authorization fails.
   */
  public async createShift(session: ISessionData, data: CreateShiftInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.BASE, data)
      return res.data
    }, "Failed to create shift")
  }

  /**
   * Partially updates a shift definition by CUID.
   *
   * @param session - Active MCP session.
   * @param id - Working shift CUID.
   * @param data - Optional updated name or start/end minute offsets.
   * @returns Updated shift payload.
   * @throws {Error} When the shift is missing or validation fails.
   */
  public async updateShift(session: ISessionData, id: string, data: UpdateShiftInput) {
    return this.execute(async () => {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.BY_ID(id),
        data,
      )
      return res.data
    }, "Failed to update shift")
  }

  // Schedules

  /**
   * Retrieves the authenticated employee's active shift schedule.
   *
   * @param session - Active MCP session.
   * @returns Current schedule payload.
   * @throws {Error} When the backend request fails.
   */
  public async getMySchedule(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SCHEDULES_MY,
      )
      return res.data
    }, "Failed to fetch current schedule")
  }

  /**
   * Retrieves the authenticated employee's complete schedule history.
   *
   * @param session - Active MCP session.
   * @returns Historical and upcoming schedule list.
   * @throws {Error} When the backend request fails.
   */
  public async getMyScheduleHistory(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SCHEDULES_MY_ALL,
      )
      return res.data
    }, "Failed to fetch schedule history")
  }

  /**
   * Assigns a working shift schedule to an employee starting on an effective date.
   *
   * @param session - Active MCP session.
   * @param data - Employee, shift, and ISO effective-date assignment payload.
   * @returns Assignment confirmation payload.
   * @throws {Error} When assignment validation or authorization fails.
   */
  public async assignSchedule(session: ISessionData, data: AssignScheduleInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SCHEDULES_ASSIGN,
        data,
      )
      return res.data
    }, "Failed to assign schedule")
  }

  /**
   * Overrides a single employee's scheduled shift for one specific date.
   *
   * @param session - Active MCP session.
   * @param data - Employee, target shift, and ISO override date.
   * @returns Override confirmation payload.
   * @throws {Error} When override validation or authorization fails.
   */
  public async overrideSchedule(session: ISessionData, data: OverrideScheduleInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SCHEDULES_OVERRIDE,
        data,
      )
      return res.data
    }, "Failed to override schedule")
  }

  // Shift Change Requests

  /**
   * Lists shift-change requests initiated by the authenticated employee.
   *
   * @param session - Active MCP session.
   * @returns Caller's shift-change request records.
   * @throws {Error} When the backend request fails.
   */
  public async getMyShiftChangeRequests(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SHIFT_CHANGE_MINE,
      )
      return res.data
    }, "Failed to fetch shift change requests")
  }

  /**
   * Submits a new shift-change or peer-swap request.
   *
   * @param session - Active MCP session.
   * @param data - Source employee shift and optional swap target details.
   * @returns Created shift-change request payload.
   * @throws {Error} When the shift cannot be swapped or validation fails.
   */
  public async submitShiftChangeRequest(session: ISessionData, data: SubmitShiftChangeInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SHIFT_CHANGE_REQUESTS,
        data,
      )
      return res.data
    }, "Failed to submit shift change request")
  }

  /**
   * Approves a pending shift-change request by CUID.
   *
   * @param session - Active MCP session of an authorized approver.
   * @param id - Shift-change request CUID.
   * @returns Approved request payload.
   * @throws {Error} When unauthorized or the request cannot be approved.
   */
  public async approveShiftChangeRequest(session: ISessionData, id: string) {
    return this.execute(async () => {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SHIFT_CHANGE_APPROVE(id),
        { status: APPLICATION_STATUS.APPROVED },
      )
      return res.data
    }, "Failed to approve shift change request")
  }

  /**
   * Rejects a pending shift-change request with an explanation.
   *
   * @param session - Active MCP session of an authorized approver.
   * @param id - Shift-change request CUID.
   * @param rejectReason - Mandatory rejection reason (5-500 characters).
   * @returns Rejected request payload.
   * @throws {Error} When unauthorized or rejection fails.
   */
  public async rejectShiftChangeRequest(session: ISessionData, id: string, rejectReason: string) {
    return this.execute(async () => {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.SHIFTS.SHIFT_CHANGE_REJECT(id),
        { rejectReason },
      )
      return res.data
    }, "Failed to reject shift change request")
  }
}

/** Shared attendance service instance for MCP attendance tools. */
export const attendanceService = new AttendanceService()
