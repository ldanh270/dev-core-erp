import { ErrorCode, ErrorLayer, ErrorMessage } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode, RESPONSE_STATUS } from "@/configs/system/http.config.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import { IAuthService, SecurityTimeRange } from "@/types/auth.types.ts"
import { AppError } from "@/utils/error.util.ts"

import { Response } from "express"

/** Allowed query time-range values for the security dashboard summary. */
const SECURITY_TIME_RANGES: readonly SecurityTimeRange[] = ["today", "7days", "30days", "all"]

/** Confirmation message returned after unlocking a locked employee account. */
const ACCOUNT_UNLOCKED_MESSAGE = "Account unlocked successfully"

/**
 * Handles security monitoring and account-unlock HTTP endpoints.
 * Delegates all business rules to `IAuthService` and lets `globalErrorHandler` handle errors.
 *
 * @layer Controller
 */
export class SecurityController {
  constructor(private readonly authService: IAuthService) {}

  /**
   * Returns aggregated security metrics for the requested time window (`GET /api/security/summary`).
   *
   * @param req - Authenticated Express request with optional `timeRange` query param (`today` | `7days` | `30days` | `all`).
   * @param res - Express response containing the security summary payload.
   */
  getSummary = async (req: IAuthRequest, res: Response) => {
    const rawRange = typeof req.query.timeRange === "string" ? req.query.timeRange : "today"
    const timeRange: SecurityTimeRange = (SECURITY_TIME_RANGES as readonly string[]).includes(
      rawRange,
    )
      ? (rawRange as SecurityTimeRange)
      : "today"

    const result = await this.authService.getSecuritySummary(timeRange)

    res.status(HttpStatusCode.OK).json({
      status: RESPONSE_STATUS.SUCCESS,
      data: result,
    })
  }

  /**
   * Lists all employee accounts currently locked due to failed login attempts (`GET /api/security/locked-accounts`).
   *
   * @param req - Authenticated Express request.
   * @param res - Express response containing locked employee records.
   */
  getLockedAccounts = async (req: IAuthRequest, res: Response) => {
    const result = await this.authService.getLockedAccounts()

    res.status(HttpStatusCode.OK).json({
      status: RESPONSE_STATUS.SUCCESS,
      data: result,
    })
  }

  /**
   * Unlocks a temporarily locked employee account and records an audit trail (`PATCH /api/security/unlock/:employeeId`).
   *
   * @param req - Authenticated Express request containing `:employeeId` param and caller identity.
   * @param res - Express response confirming the unlock operation.
   * @throws {AppError} When the caller is unauthenticated (`401`).
   */
  unlockAccount = async (req: IAuthRequest, res: Response) => {
    const { employeeId } = req.params
    const actorId = req.user?.empId

    if (!actorId) {
      throw new AppError(
        ErrorMessage.UNAUTHORIZED,
        HttpStatusCode.UNAUTHORIZED,
        ErrorLayer.CONTROLLER,
        ErrorCode.UNAUTHORIZED,
      )
    }

    await this.authService.unlockAccount(String(employeeId), actorId, req.ip)

    res.status(HttpStatusCode.OK).json({
      status: RESPONSE_STATUS.SUCCESS,
      message: ACCOUNT_UNLOCKED_MESSAGE,
    })
  }
}
