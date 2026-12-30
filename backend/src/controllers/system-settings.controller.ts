import { ErrorMessage } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import { ISystemSettingsService } from "@/services/system-settings.service.ts"
import { UnauthorizedError } from "@/utils/error.util.ts"

import { Response } from "express"

/**
 * Thin HTTP adapter exposing payroll and weekly-schedule automation settings endpoints.
 * Delegates validation and persistence to `ISystemSettingsService`.
 *
 * @layer Controller
 */
export class SystemSettingsController {
  constructor(private readonly service: ISystemSettingsService) {}

  /**
   * Returns global payroll automation settings (`GET /api/payrolls/settings`).
   *
   * @param _req - Authenticated Express request.
   * @param res - Express response containing the payroll settings record.
   */
  getPayrollSettings = async (_req: IAuthRequest, res: Response) => {
    const settings = await this.service.getPayrollSettings()
    res.status(HttpStatusCode.OK).json({ data: settings, error: null })
  }

  /**
   * Updates global payroll automation settings (`PUT /api/payrolls/settings`).
   *
   * @param req - Authenticated Express request with trigger/approval day and clock fields.
   * @param res - Express response containing the persisted payroll settings record.
   * @throws {UnauthorizedError} When `req.user` is missing (`401`).
   */
  updatePayrollSettings = async (req: IAuthRequest, res: Response) => {
    const actorId = req.user?.empId
    if (!actorId) {
      throw new UnauthorizedError(ErrorMessage.UNAUTHORIZED)
    }

    const settings = await this.service.updatePayrollSettings(req.body, actorId)
    res.status(HttpStatusCode.OK).json({ data: settings, error: null })
  }

  /**
   * Returns weekly schedule automation settings (`GET /api/schedules/settings`).
   *
   * @param _req - Authenticated Express request.
   * @param res - Express response containing weekly schedule settings.
   */
  getWeeklyScheduleSettings = async (_req: IAuthRequest, res: Response) => {
    const settings = await this.service.getWeeklyScheduleSettings()
    res.status(HttpStatusCode.OK).json({ data: settings, error: null })
  }

  /**
   * Updates weekly schedule automation settings (`PUT /api/schedules/settings`).
   *
   * @param req - Authenticated Express request with weekday and time trigger fields.
   * @param res - Express response containing the persisted weekly schedule settings.
   * @throws {UnauthorizedError} When `req.user` is missing (`401`).
   */
  updateWeeklyScheduleSettings = async (req: IAuthRequest, res: Response) => {
    const actorId = req.user?.empId
    if (!actorId) {
      throw new UnauthorizedError(ErrorMessage.UNAUTHORIZED)
    }

    const settings = await this.service.updateWeeklyScheduleSettings(req.body, actorId)
    res.status(HttpStatusCode.OK).json({ data: settings, error: null })
  }
}
