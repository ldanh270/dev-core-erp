import { PART_TIME_AVAILABILITY_QUERY_PARAMS } from "@/configs/entities/part-time-availability.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  assignPartTimeShiftsSchema,
  suggestPartTimeShiftsSchema,
  upsertPartTimeAvailabilitySchema,
  weekStartQuerySchema,
} from "@/schemas/part-time-availability.schema.ts"
import { PartTimeAvailabilityService } from "@/services/part-time-availability.service.ts"
import { IApiResponse } from "@/types"
import {
  IPartTimeAvailabilityService,
  IPartTimeWeeklyAvailability,
  IPtShiftSuggestionService,
  ISuggestPartTimeShiftsResult,
} from "@/types/part-time-availability.types.ts"
import { resolvePersonalEmployeeId } from "@/utils/attendance/resolve-personal-employee-id.ts"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"

import { Request, Response } from "express"

/**
 * HTTP controller for part-time weekly availability declarations, greedy shift suggestions,
 * and admin shift assignment actions.
 *
 * @layer Controller
 */
export class PartTimeAvailabilityController {
  constructor(
    private readonly service: IPartTimeAvailabilityService,
    private readonly suggestionService: IPtShiftSuggestionService,
  ) {}

  /** Returns the signed-in employee's part-time availability declaration for the requested week. */
  getMine = async (
    req: IAuthRequest,
    res: Response<IApiResponse<IPartTimeWeeklyAvailability | null>>,
  ) => {
    const accountId = requireAuthenticatedEmployeeId(req)
    const { weekStart } = weekStartQuerySchema.parse(req.query)
    const employeeId = await resolvePersonalEmployeeId(accountId)
    const availability = await this.service.getMine(employeeId, weekStart)
    res.status(HttpStatusCode.OK).json({ data: availability, error: null })
  }

  /** Creates or updates the signed-in employee's weekly free/busy availability slots. */
  upsertMine = async (
    req: IAuthRequest,
    res: Response<IApiResponse<IPartTimeWeeklyAvailability>>,
  ) => {
    const accountId = requireAuthenticatedEmployeeId(req)
    const payload = upsertPartTimeAvailabilitySchema.parse(req.body)
    const availability = await this.service.upsertMine(accountId, {
      weekStart: payload.weekStart,
      note: payload.note,
      status: payload.status,
      days: PartTimeAvailabilityService.mapPayloadDays(payload.days),
    })
    res.status(HttpStatusCode.OK).json({ data: availability, error: null })
  }

  /** Lists all submitted part-time availabilities for a target week (admin roster view). */
  listForWeek = async (
    req: Request,
    res: Response<IApiResponse<IPartTimeWeeklyAvailability[]>>,
  ) => {
    const { weekStart } = weekStartQuerySchema.parse(req.query)
    const items = await this.service.listForWeek(weekStart)
    res.status(HttpStatusCode.OK).json({ data: items, error: null })
  }

  /** Fetches one part-time employee's weekly availability for admin shift assignment drill-down. */
  getByEmployee = async (
    req: Request,
    res: Response<IApiResponse<IPartTimeWeeklyAvailability | null>>,
  ) => {
    const { weekStart } = weekStartQuerySchema.parse(req.query)
    const availability = await this.service.getByEmployee(String(req.params.employeeId), weekStart)
    res.status(HttpStatusCode.OK).json({ data: availability, error: null })
  }

  /** Generates read-only shift allocation suggestions without persisting schedule changes. */
  suggest = async (req: Request, res: Response<IApiResponse<ISuggestPartTimeShiftsResult>>) => {
    const input = suggestPartTimeShiftsSchema.parse(req.body)
    const result = await this.suggestionService.suggest(input)
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /** Persists admin-confirmed `EmployeeShift` assignments derived from a submitted availability week. */
  assignShifts = async (
    req: IAuthRequest,
    res: Response<IApiResponse<{ assigned: number; skipped: number }>>,
  ) => {
    const payload = assignPartTimeShiftsSchema.parse(req.body)
    const result = await this.service.assignShifts({
      availabilityId: String(req.params.id),
      assignments: payload.assignments,
      createdById: req.user?.empId || "system",
      suggestionDecision: payload.suggestionDecision,
    })
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }
}

export { PART_TIME_AVAILABILITY_QUERY_PARAMS }
