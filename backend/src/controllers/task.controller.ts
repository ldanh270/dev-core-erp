import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import { createTaskSchema, listTasksQuerySchema, updateTaskSchema } from "@/schemas/task.schema.ts"
import { IApiResponse, IPaginatedTasksDto, ITask, ITaskService } from "@/types"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"
import { NotFoundError } from "@/utils/error.util.ts"

import { Response } from "express"

/**
 * HTTP controller for project task CRUD endpoints.
 * Delegates project access checks and policy enforcement to `ITaskService`.
 *
 * @layer Controller
 */
export class TaskController {
  constructor(private readonly service: ITaskService) {}

  /** Lists paginated tasks visible to the authenticated user matching query filters. */
  list = async (req: IAuthRequest, res: Response<IApiResponse<IPaginatedTasksDto>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const query = listTasksQuerySchema.parse(req.query)
    const result = await this.service.listTasks(query, actorId)
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /** Fetches a single task by ID after project-access verification or throws `NotFoundError`. */
  getOne = async (req: IAuthRequest, res: Response<IApiResponse<ITask>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const task = await this.service.getTask(String(req.params.id), actorId)
    if (!task) {
      throw new NotFoundError("Task not found")
    }
    res.status(HttpStatusCode.OK).json({ data: task, error: null })
  }

  /** Creates a new task within a project subject to project creation policy and member validation. */
  create = async (req: IAuthRequest, res: Response<IApiResponse<ITask>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const data = createTaskSchema.parse(req.body)
    const task = await this.service.createTask(data, actorId)
    res.status(HttpStatusCode.CREATED).json({ data: task, error: null })
  }

  /** Updates an existing task by ID or throws `NotFoundError` when absent. */
  update = async (req: IAuthRequest, res: Response<IApiResponse<ITask>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const data = updateTaskSchema.parse(req.body)
    const task = await this.service.updateTask(String(req.params.id), data, actorId)
    if (!task) {
      throw new NotFoundError("Task not found")
    }
    res.status(HttpStatusCode.OK).json({ data: task, error: null })
  }

  /** Soft-deletes a task by ID when authorized by role or creator ownership. */
  delete = async (req: IAuthRequest, res: Response<IApiResponse<null>>) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    await this.service.deleteTask(String(req.params.id), actorId)
    res.status(HttpStatusCode.OK).json({ data: null, error: null })
  }
}
