import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  createProjectTrackerSchema,
  updateProjectTrackerSchema,
} from "@/schemas/project-tracker.schema.ts"
import { IApiResponse, IProjectTracker, IProjectTrackerService } from "@/types"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"
import { NotFoundError } from "@/utils/error.util.ts"

import { Response } from "express"

/**
 * HTTP controller for project-scoped task tracker catalog CRUD endpoints.
 *
 * @layer Controller
 */
export class ProjectTrackerController {
  constructor(private readonly service: IProjectTrackerService) {}

  /** Lists all task trackers configured for `:projectId`. */
  list = async (req: IAuthRequest, res: Response<IApiResponse<IProjectTracker[]>>) => {
    requireAuthenticatedEmployeeId(req)
    const { projectId } = req.params as { projectId: string }
    const result = await this.service.list(projectId)
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /** Creates a new task tracker inside `:projectId`. */
  create = async (req: IAuthRequest, res: Response<IApiResponse<IProjectTracker>>) => {
    requireAuthenticatedEmployeeId(req)
    const { projectId } = req.params as { projectId: string }
    const data = createProjectTrackerSchema.parse(req.body)
    const result = await this.service.create(projectId, data)
    res.status(HttpStatusCode.CREATED).json({ data: result, error: null })
  }

  /** Updates an existing project task tracker or throws `NotFoundError` when absent. */
  update = async (req: IAuthRequest, res: Response<IApiResponse<IProjectTracker>>) => {
    requireAuthenticatedEmployeeId(req)
    const { projectId, id } = req.params as { projectId: string; id: string }
    const data = updateProjectTrackerSchema.parse(req.body)
    const result = await this.service.update(projectId, id, data)
    if (!result) {
      throw new NotFoundError("Loại yêu cầu không tồn tại")
    }
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /** Deletes a task tracker belonging to `:projectId`. */
  delete = async (req: IAuthRequest, res: Response<IApiResponse<null>>) => {
    requireAuthenticatedEmployeeId(req)
    const { projectId, id } = req.params as { projectId: string; id: string }
    await this.service.delete(projectId, id)
    res.status(HttpStatusCode.OK).json({ data: null, error: null })
  }
}
