import { ErrorCode, ErrorLayer, ErrorMessage } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  IGeneratedTaskSuggestion,
  ITaskEstimateAiSuggestion,
  TaskEstimateAiService,
} from "@/services/task-estimate-ai.service.ts"
import { IApiResponse } from "@/types"
import { AppError } from "@/utils/error.util.ts"

import { Response } from "express"

/**
 * Handles HTTP requests for AI-assisted task assignee estimation and task decomposition.
 * Lets all domain (`AppError`) and technical exceptions bubble to `globalErrorHandler`.
 *
 * @layer Controller
 */
export class TaskEstimateAiController {
  constructor(private readonly service: TaskEstimateAiService) {}

  /**
   * Retrieves AI assignee recommendations for a specific task (`GET /api/task-estimate-ai/tasks/:id/suggestions`).
   *
   * @param req - Authenticated Express request containing the task `:id` path parameter.
   * @param res - Express response returning ranked assignee suggestions.
   * @throws {AppError} When the caller is unauthenticated (`401`).
   */
  getSuggestions = async (
    req: IAuthRequest,
    res: Response<IApiResponse<ITaskEstimateAiSuggestion[]>>,
  ) => {
    if (!req.user) {
      throw new AppError(
        ErrorMessage.UNAUTHORIZED,
        HttpStatusCode.UNAUTHORIZED,
        ErrorLayer.CONTROLLER,
        ErrorCode.UNAUTHORIZED,
      )
    }

    const taskId = String(req.params.id)
    const suggestions = await this.service.getAssigneeSuggestions(taskId)
    return res.status(HttpStatusCode.OK).json({
      data: suggestions,
      error: null,
    })
  }

  /**
   * Generates AI task breakdown suggestions for a project (`POST /api/task-estimate-ai/projects/:projectId/generate-tasks`).
   *
   * @param req - Authenticated Express request containing the `:projectId` path parameter.
   * @param res - Express response returning generated task recommendations.
   * @throws {AppError} When the caller is unauthenticated (`401`).
   */
  generateTasks = async (
    req: IAuthRequest,
    res: Response<IApiResponse<IGeneratedTaskSuggestion[]>>,
  ) => {
    if (!req.user) {
      throw new AppError(
        ErrorMessage.UNAUTHORIZED,
        HttpStatusCode.UNAUTHORIZED,
        ErrorLayer.CONTROLLER,
        ErrorCode.UNAUTHORIZED,
      )
    }

    const projectId = String(req.params.projectId)
    const generatedTasks = await this.service.generateProjectTasks(projectId)
    return res.status(HttpStatusCode.OK).json({
      data: generatedTasks,
      error: null,
    })
  }
}
