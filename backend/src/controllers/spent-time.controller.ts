import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  createSpentTimeSchema,
  rejectSpentTimeSchema,
  spentTimeQuerySchema,
  updateSpentTimeSchema,
} from "@/schemas/spent-time.schema.ts"
import { IApiResponse, ISpentTime, ISpentTimeService } from "@/types"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"
import { NotFoundError } from "@/utils/error.util.ts"

import { Response } from "express"

/**
 * HTTP controller for part-time project/task spent-time logging and approval workflow endpoints.
 *
 * @layer Controller
 */
export class SpentTimeController {
  constructor(private readonly service: ISpentTimeService) {}

  /** Lists spent-time logs filtered by project, task, employee, or status. */
  list = async (req: IAuthRequest, res: Response<IApiResponse<ISpentTime[]>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const queryParams: Record<string, unknown> = { ...req.query }
    if (req.params.taskId) {
      queryParams.taskId = req.params.taskId
    }

    const query = spentTimeQuerySchema.parse(queryParams)
    const result = await this.service.listSpentTimes(query, actorId)
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /** Fetches a single spent-time entry by ID or throws `NotFoundError`. */
  getOne = async (req: IAuthRequest, res: Response<IApiResponse<ISpentTime>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const spentTime = await this.service.getSpentTime(String(req.params.id), actorId)
    if (!spentTime) {
      throw new NotFoundError("Spent time log not found")
    }
    res.status(HttpStatusCode.OK).json({ data: spentTime, error: null })
  }

  /** Logs new spent-time hours on a task (starts in `PENDING` state until lead review). */
  create = async (req: IAuthRequest, res: Response<IApiResponse<ISpentTime>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const body = { ...req.body }
    if (req.params.taskId) {
      body.taskId = req.params.taskId
    }

    const data = createSpentTimeSchema.parse(body)
    const spentTime = await this.service.createSpentTime(
      { ...data, date: data.date ?? new Date() },
      actorId,
    )
    res.status(HttpStatusCode.CREATED).json({ data: spentTime, error: null })
  }

  /** Updates a pending spent-time log or throws `NotFoundError` when absent. */
  update = async (req: IAuthRequest, res: Response<IApiResponse<ISpentTime>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const data = updateSpentTimeSchema.parse(req.body)
    const spentTime = await this.service.updateSpentTime(String(req.params.id), data, actorId)
    if (!spentTime) {
      throw new NotFoundError("Spent time log not found")
    }
    res.status(HttpStatusCode.OK).json({ data: spentTime, error: null })
  }

  /** Deletes a pending or rejected spent-time log (approved entries remain immutable for payroll). */
  delete = async (req: IAuthRequest, res: Response<IApiResponse<null>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    await this.service.deleteSpentTime(String(req.params.id), actorId)
    res.status(HttpStatusCode.OK).json({ data: null, error: null })
  }

  /** Approves a pending spent-time entry so it feeds into part-time payroll calculations. */
  approve = async (req: IAuthRequest, res: Response<IApiResponse<ISpentTime>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const spentTime = await this.service.approveSpentTime(String(req.params.id), actorId)
    res.status(HttpStatusCode.OK).json({ data: spentTime, error: null })
  }

  /** Rejects a pending spent-time entry with a mandatory reviewer reason. */
  reject = async (req: IAuthRequest, res: Response<IApiResponse<ISpentTime>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const { reason } = rejectSpentTimeSchema.parse(req.body)
    const spentTime = await this.service.rejectSpentTime(String(req.params.id), reason, actorId)
    res.status(HttpStatusCode.OK).json({ data: spentTime, error: null })
  }
}
