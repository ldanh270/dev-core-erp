import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  createProjectTaskStatusSchema,
  deleteProjectTaskStatusSchema,
  updateProjectTaskStatusSchema,
} from "@/schemas/project-task-status.schema.ts"
import { IApiResponse, IProjectTaskStatus, IProjectTaskStatusService } from "@/types"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"
import { NotFoundError } from "@/utils/error.util.ts"

import { Response } from "express"

/**
 * HTTP controller for project-scoped custom task status column endpoints.
 *
 * @layer Controller
 */
export class ProjectTaskStatusController {
  constructor(private readonly service: IProjectTaskStatusService) {}

  /** Lists all custom workflow statuses defined for `:projectId`. */
  list = async (req: IAuthRequest, res: Response<IApiResponse<IProjectTaskStatus[]>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const { projectId } = req.params as { projectId: string }
    const result = await this.service.listStatuses(projectId, actorId)
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /** Fetches a single custom task status by ID or throws `NotFoundError`. */
  getOne = async (req: IAuthRequest, res: Response<IApiResponse<IProjectTaskStatus>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const { id } = req.params as { id: string }
    const result = await this.service.getStatus(id, actorId)
    if (!result) {
      throw new NotFoundError("Status not found")
    }
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /** Creates a new custom task status column for `:projectId`. */
  create = async (req: IAuthRequest, res: Response<IApiResponse<IProjectTaskStatus>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const { projectId } = req.params as { projectId: string }
    const payload = createProjectTaskStatusSchema.parse({ ...req.body, projectId })
    const result = await this.service.createStatus(payload, actorId)
    res.status(HttpStatusCode.CREATED).json({ data: result, error: null })
  }

  /** Updates mutable metadata (name, color, order, default/completed flags) of a task status. */
  update = async (req: IAuthRequest, res: Response<IApiResponse<IProjectTaskStatus>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const { id } = req.params as { id: string }
    const payload = updateProjectTaskStatusSchema.parse(req.body)
    const result = await this.service.updateStatus(id, payload, actorId)
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /** Deletes a custom task status column after reassigning tasks to `fallbackStatusId`. */
  delete = async (req: IAuthRequest, res: Response<IApiResponse<{ success: boolean }>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const { id } = req.params as { id: string }
    const { fallbackStatusId } = deleteProjectTaskStatusSchema.parse(req.query)
    const result = await this.service.deleteStatus(id, fallbackStatusId, actorId)
    res.status(HttpStatusCode.OK).json({ data: { success: result }, error: null })
  }
}
