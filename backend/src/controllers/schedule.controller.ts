import { SCHEDULE_VALIDATION_MESSAGES } from "@/configs/entities/attendance.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  assignShiftScheduleSchema,
  generateShiftsSchema,
  overrideEmployeeShiftSchema,
} from "@/schemas/shift.schema.ts"
import { IApiResponse } from "@/types"
import { IPlannedWeek, IScheduleService } from "@/types/shift.types.ts"
import { resolvePersonalEmployeeId } from "@/utils/attendance/resolve-personal-employee-id.ts"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"
import { ValidationError } from "@/utils/error.util.ts"

import { Request, Response } from "express"

const MAX_BATCH_PLANNED_WEEK_EMPLOYEES = 100

/**
 * HTTP controller for shift schedule assignment, personal/admin planned-week views,
 * single-day overrides, and batch shift materialization endpoints.
 *
 * @layer Controller
 */
export class ScheduleController {
  constructor(private readonly service: IScheduleService) {}

  /** Assigns a recurring shift schedule to one or more employees. */
  assignSchedule = async (req: IAuthRequest, res: Response<IApiResponse<unknown>>) => {
    const reqData = assignShiftScheduleSchema.parse(req.body)
    const data = { ...reqData, createdById: req.user?.empId || "system" }
    const schedule = await this.service.assignSchedule(data)
    res.status(HttpStatusCode.CREATED).json({ data: schedule, error: null })
  }

  /** Fetches the authenticated employee's active schedule for a target date (defaults to today). */
  getEmployeeSchedule = async (req: IAuthRequest, res: Response<IApiResponse<unknown>>) => {
    const accountId = requireAuthenticatedEmployeeId(req)
    const employeeId = await resolvePersonalEmployeeId(accountId)
    const dateQuery = req.query.date as string | undefined
    const scheduleDate = dateQuery ? new Date(dateQuery) : new Date()

    const schedule = await this.service.getScheduleForEmployee(employeeId, scheduleDate)
    res.status(HttpStatusCode.OK).json({ data: schedule, error: null })
  }

  /** Lists all recurring schedules assigned to the authenticated employee. */
  listEmployeeSchedules = async (req: IAuthRequest, res: Response<IApiResponse<unknown[]>>) => {
    const accountId = requireAuthenticatedEmployeeId(req)
    const employeeId = await resolvePersonalEmployeeId(accountId)
    const schedules = await this.service.listSchedulesForEmployee(employeeId)
    res.status(HttpStatusCode.OK).json({ data: schedules, error: null })
  }

  /** Returns the authenticated employee's planned week merging shift overrides with templates. */
  getEmployeePlannedWeek = async (req: IAuthRequest, res: Response<IApiResponse<IPlannedWeek>>) => {
    const accountId = requireAuthenticatedEmployeeId(req)
    const weekStart = this.requireWeekStart(req.query.weekStart)
    const employeeId = await resolvePersonalEmployeeId(accountId)
    const plannedWeek = await this.service.getPlannedWeekForEmployee(employeeId, weekStart)
    res.status(HttpStatusCode.OK).json({ data: plannedWeek, error: null })
  }

  /** Lists materialized shifts for the authenticated employee across `[startDate, endDate]`. */
  getMyShifts = async (req: IAuthRequest, res: Response<IApiResponse<unknown[]>>) => {
    const accountId = requireAuthenticatedEmployeeId(req)
    const { startDate, endDate } = this.requireDateRange(req.query.startDate, req.query.endDate)
    const employeeId = await resolvePersonalEmployeeId(accountId)
    const shifts = await this.service.getEmployeeShifts(employeeId, startDate, endDate)
    res.status(HttpStatusCode.OK).json({ data: shifts, error: null })
  }

  /** Retrieves a target employee's schedule for a given date (admin view). */
  getEmployeeScheduleById = async (
    req: Request<{ employeeId: string }>,
    res: Response<IApiResponse<unknown>>,
  ) => {
    const { employeeId } = req.params
    const dateQuery = req.query.date as string | undefined
    const scheduleDate = dateQuery ? new Date(dateQuery) : new Date()

    const schedule = await this.service.getScheduleForEmployee(employeeId, scheduleDate)
    res.status(HttpStatusCode.OK).json({ data: schedule, error: null })
  }

  /** Lists materialized shifts for a target employee within `[startDate, endDate]` (e.g. shift-swap selector). */
  getShiftsByEmployee = async (
    req: Request<{ employeeId: string }>,
    res: Response<IApiResponse<unknown[]>>,
  ) => {
    const { employeeId } = req.params
    const { startDate, endDate } = this.requireDateRange(req.query.startDate, req.query.endDate)
    const shifts = await this.service.getEmployeeShifts(employeeId, startDate, endDate)
    res.status(HttpStatusCode.OK).json({ data: shifts, error: null })
  }

  /** Lists all recurring schedules assigned to a specific employee (admin view). */
  listEmployeeSchedulesById = async (
    req: Request<{ employeeId: string }>,
    res: Response<IApiResponse<unknown[]>>,
  ) => {
    const { employeeId } = req.params
    const schedules = await this.service.listSchedulesForEmployee(employeeId)
    res.status(HttpStatusCode.OK).json({ data: schedules, error: null })
  }

  /** Returns the planned week for one employee (admin part-time assignment and roster summary). */
  getEmployeePlannedWeekById = async (
    req: Request<{ employeeId: string }>,
    res: Response<IApiResponse<IPlannedWeek>>,
  ) => {
    const weekStart = this.requireWeekStart(req.query.weekStart)
    const plannedWeek = await this.service.getPlannedWeekForEmployee(
      req.params.employeeId,
      weekStart,
    )
    res.status(HttpStatusCode.OK).json({ data: plannedWeek, error: null })
  }

  /**
   * Batch-fetches planned weeks for up to 100 employees in a single request to avoid N+1 roster queries.
   *
   * @param req - Request carrying comma-separated `employeeIds` and `weekStart` (YYYY-MM-DD).
   * @param res - Express response returning a map from employee ID to `IPlannedWeek`.
   */
  getEmployeesPlannedWeeks = async (
    req: Request,
    res: Response<IApiResponse<Record<string, IPlannedWeek>>>,
  ) => {
    const weekStart = this.requireWeekStart(req.query.weekStart)
    const rawIds = req.query.employeeIds
    const employeeIds = (
      Array.isArray(rawIds)
        ? rawIds.flatMap((item) => String(item).split(","))
        : String(rawIds ?? "").split(",")
    )
      .map((id) => id.trim())
      .filter(Boolean)
      .slice(0, MAX_BATCH_PLANNED_WEEK_EMPLOYEES)

    const plannedWeeks = await this.service.getPlannedWeeksForEmployees(employeeIds, weekStart)
    res.status(HttpStatusCode.OK).json({ data: plannedWeeks, error: null })
  }

  /** Creates or updates a single-day shift override for an employee. */
  overrideShift = async (req: IAuthRequest, res: Response<IApiResponse<unknown>>) => {
    const data = overrideEmployeeShiftSchema.parse(req.body)
    const override = await this.service.overrideEmployeeShift(data)
    res.status(HttpStatusCode.CREATED).json({ data: override, error: null })
  }

  /** Previews employee shifts that would be materialized for the requested generation window. */
  previewGeneratedShifts = async (req: IAuthRequest, res: Response<IApiResponse<unknown[]>>) => {
    const data = generateShiftsSchema.parse(req.body)
    const preview = await this.service.previewGeneratedShifts(data)
    res.status(HttpStatusCode.OK).json({ data: preview, error: null })
  }

  /** Materializes employee shifts from active schedules across the requested generation window. */
  generateShifts = async (req: IAuthRequest, res: Response<IApiResponse<unknown>>) => {
    const data = generateShiftsSchema.parse(req.body)
    const result = await this.service.generateShifts({
      ...data,
      createdById: req.user?.empId || "system",
    })
    res.status(HttpStatusCode.CREATED).json({ data: result, error: null })
  }

  /** Validates presence of the required `weekStart` query string. */
  private requireWeekStart(rawWeekStart: unknown): string {
    const weekStart = String(rawWeekStart ?? "").trim()
    if (!weekStart) {
      throw new ValidationError(SCHEDULE_VALIDATION_MESSAGES.WEEK_START_REQUIRED)
    }
    return weekStart
  }

  /** Validates presence of required `startDate` and `endDate` query parameters. */
  private requireDateRange(rawStart: unknown, rawEnd: unknown): { startDate: Date; endDate: Date } {
    const startStr = typeof rawStart === "string" ? rawStart : ""
    const endStr = typeof rawEnd === "string" ? rawEnd : ""
    if (!startStr || !endStr) {
      throw new ValidationError("startDate and endDate are required")
    }
    return { startDate: new Date(startStr), endDate: new Date(endStr) }
  }
}
