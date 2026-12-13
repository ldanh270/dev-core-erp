import { ErrorCode } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import { createTaskSchema, listTasksQuerySchema, updateTaskSchema } from "@/schemas/task.schema.ts"
import { IApiResponse, IPaginatedTasksDto, ITask, ITaskService } from "@/types"
import { AppError } from "@/utils/error.util.ts"

import { Response } from "express"

export class TaskController {
  constructor(private service: ITaskService) {}

  /**
   * Retrieves a paginated list of tasks
   * Filters include project ID, status, priority, assignee, and search parameters
   * Access control: Users can only view tasks from projects they have access to
   */
  list = async (req: IAuthRequest, res: Response<IApiResponse<IPaginatedTasksDto>>) => {
    if (!req.user) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        data: null,
        error: { message: "Unauthorized", code: ErrorCode.UNAUTHORIZED },
      })
    }

    const query = listTasksQuerySchema.parse(req.query)
    const result = await this.service.listTasks(query, req.user.empId)
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /**
   * Retrieves a single task by ID
   * Validates user has access to the parent project before returning task details
   */
  getOne = async (req: IAuthRequest, res: Response<IApiResponse<ITask>>) => {
    if (!req.user) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        data: null,
        error: { message: "Unauthorized", code: ErrorCode.UNAUTHORIZED },
      })
    }

    const task = await this.service.getTask(String(req.params.id), req.user.empId)
    if (!task) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        data: null,
        error: { message: "Task not found", code: ErrorCode.NOT_FOUND },
      })
    }
    res.status(HttpStatusCode.OK).json({ data: task, error: null })
  }

  /**
   * Creates a new task within a project
   * Enforces task creation policy of the project (leader_only or all_members)
   * Validates assignee is a member of the project
   */
  create = async (req: IAuthRequest, res: Response<IApiResponse<ITask>>) => {
    if (!req.user) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        data: null,
        error: { message: "Unauthorized", code: ErrorCode.UNAUTHORIZED },
      })
    }

    const data = createTaskSchema.parse(req.body)
    const task = await this.service.createTask(data, req.user.empId)
    res.status(HttpStatusCode.CREATED).json({ data: task, error: null })
  }

  /**
   * Updates an existing task
   * Only Admins, project Team Leaders, task creator, or assignee can update
   * Validates new assignee is a member of the project
   */
  update = async (req: IAuthRequest, res: Response<IApiResponse<ITask>>) => {
    if (!req.user) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        data: null,
        error: { message: "Unauthorized", code: ErrorCode.UNAUTHORIZED },
      })
    }

    const data = updateTaskSchema.parse(req.body)
    const task = await this.service.updateTask(String(req.params.id), data, req.user.empId)
    if (!task) {
      return res.status(HttpStatusCode.NOT_FOUND).json({
        data: null,
        error: { message: "Task not found", code: ErrorCode.NOT_FOUND },
      })
    }
    res.status(HttpStatusCode.OK).json({ data: task, error: null })
  }

  /**
   * Deletes a task by ID
   * Only Admins, project Team Leaders, or task creator can delete
   */
  delete = async (req: IAuthRequest, res: Response<IApiResponse<null>>) => {
    if (!req.user) {
      return res.status(HttpStatusCode.UNAUTHORIZED).json({
        data: null,
        error: { message: "Unauthorized", code: ErrorCode.UNAUTHORIZED },
      })
    }

    await this.service.deleteTask(String(req.params.id), req.user.empId)
    res.status(HttpStatusCode.OK).json({ data: null, error: null })
  }
}
