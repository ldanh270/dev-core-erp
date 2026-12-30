import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  forecastCapacityBoardQuerySchema,
  forecastProjectCapacitySchema,
} from "@/schemas/capacity-copilot.schema.ts"
import {
  CapacityCopilotService,
  ICapacityBoardForecastResult,
} from "@/services/capacity-copilot.service.ts"
import { IApiResponse } from "@/types"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"
import { ICapacityForecastResult } from "@/utils/project-capacity-copilot.util.ts"

import { Response } from "express"

/**
 * HTTP controller for project and cross-project weekly delivery capacity forecasts.
 * Validates query/body schemas and delegates forecast computation to `CapacityCopilotService`.
 *
 * @layer Controller
 */
export class CapacityCopilotController {
  constructor(private readonly service: CapacityCopilotService) {}

  /**
   * Returns the cross-project board capacity forecast for the requested week.
   *
   * @param req - Authenticated request carrying `forecastCapacityBoardQuerySchema` query params.
   * @param res - Express response returning `{ data: ICapacityBoardForecastResult, error: null }`.
   */
  forecastCapacityBoard = async (
    req: IAuthRequest,
    res: Response<IApiResponse<ICapacityBoardForecastResult>>,
  ) => {
    requireAuthenticatedEmployeeId(req)
    const query = forecastCapacityBoardQuerySchema.parse(req.query)
    const forecast = await this.service.forecastCapacityBoard(query)

    res.status(HttpStatusCode.OK).json({
      data: forecast,
      error: null,
    })
  }

  /**
   * Computes an advisory weekly delivery capacity forecast for a single project.
   *
   * @param req - Authenticated request with `:projectId` param and `forecastProjectCapacitySchema` body.
   * @param res - Express response returning `{ data: ICapacityForecastResult, error: null }`.
   */
  forecastProjectCapacity = async (
    req: IAuthRequest,
    res: Response<IApiResponse<ICapacityForecastResult>>,
  ) => {
    requireAuthenticatedEmployeeId(req)
    const projectId = String(req.params.projectId)
    const body = forecastProjectCapacitySchema.parse(req.body)
    const forecast = await this.service.forecastProjectCapacity(projectId, body)

    res.status(HttpStatusCode.OK).json({
      data: forecast,
      error: null,
    })
  }
}
