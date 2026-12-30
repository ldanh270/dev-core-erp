import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { AUTH_ERROR_CODES, AUTH_ERROR_MESSAGES } from "@/constants/auth.constants.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  activityLogQuerySchema,
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  validateResetTokenSchema,
} from "@/schemas/auth.schema.ts"
import { IAuthService } from "@/types/auth.types.ts"
import { CookieUtil } from "@/utils/cookie.util.ts"
import { AppError } from "@/utils/error.util.ts"

import { Request, Response } from "express"

const REFRESH_TOKEN_COOKIE_NAME = "refresh_token"

/**
 * HTTP controller handling authentication, session rotation, password resets, and activity-log endpoints.
 * Delegates business logic to `IAuthService` and throws `AppError` so the global error handler
 * produces consistent API envelopes.
 *
 * @layer Controller
 */
export class AuthController {
  constructor(private readonly service: IAuthService) {}

  /**
   * Validates credentials, issues access/refresh cookies, and returns the authenticated user profile.
   *
   * @param req - Express request carrying `loginSchema` credentials.
   * @param res - Express response setting session cookies and returning `{ data, error: null }`.
   */
  login = async (req: Request, res: Response) => {
    const validatedData = loginSchema.parse(req.body)
    const result = await this.service.login(validatedData, req.ip)
    const { accessToken, refreshToken, refreshExpiresAt, ...authData } = result

    CookieUtil.setAccessToken(res, accessToken)
    CookieUtil.setRefreshToken(res, refreshToken, refreshExpiresAt)

    res.status(HttpStatusCode.OK).json({
      data: {
        ...authData,
        accessToken,
      },
      error: null,
    })
  }

  /**
   * Revokes the active refresh token and clears authentication cookies for the current session.
   *
   * @param req - Authenticated request populated by `authenticate` middleware.
   * @param res - Express response returning logout confirmation message.
   * @throws {AppError} With `401 Unauthorized` when session user is absent.
   */
  logout = async (req: IAuthRequest, res: Response) => {
    const empId = this.requireEmployeeId(req)
    const rawRefreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE_NAME]
    const result = await this.service.logout(empId, rawRefreshToken, req.ip)

    CookieUtil.clearTokens(res)

    res.status(HttpStatusCode.OK).json({
      data: { message: result.message },
      error: null,
    })
  }

  /**
   * Rotates session tokens using the HTTP-only refresh-token cookie and clears cookies on any failure.
   * Never exposes the raw refresh token in the JSON response body.
   *
   * @param req - Express request carrying the `refresh_token` cookie.
   * @param res - Express response setting rotated cookies and returning refreshed access metadata.
   * @throws {AppError} With `401 Unauthorized` when the refresh token cookie is missing or invalid.
   */
  refresh = async (req: Request, res: Response) => {
    try {
      const rawRefreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE_NAME]
      if (!rawRefreshToken) {
        throw new AppError(
          AUTH_ERROR_MESSAGES.NO_REFRESH_TOKEN,
          HttpStatusCode.UNAUTHORIZED,
          ErrorLayer.CONTROLLER,
          AUTH_ERROR_CODES.NO_REFRESH_TOKEN,
        )
      }

      const result = await this.service.refresh(rawRefreshToken)
      const { accessToken, refreshToken, refreshExpiresAt, ...authData } = result

      CookieUtil.setAccessToken(res, accessToken)
      CookieUtil.setRefreshToken(res, refreshToken, refreshExpiresAt)

      res.status(HttpStatusCode.OK).json({
        data: {
          ...authData,
          accessToken,
        },
        error: null,
      })
    } catch (error) {
      // Clear potentially stale or revoked cookies before forwarding to globalErrorHandler.
      CookieUtil.clearTokens(res)
      throw error
    }
  }

  /**
   * Returns the authenticated employee's full profile and authorization context.
   *
   * @param req - Authenticated request carrying session user info.
   * @param res - Express response returning `{ data: { employee }, error: null }`.
   * @throws {AppError} With `401 Unauthorized` when session user is absent.
   */
  getMe = async (req: IAuthRequest, res: Response) => {
    const empId = this.requireEmployeeId(req)
    const result = await this.service.getMe(empId)

    res.status(HttpStatusCode.OK).json({
      data: {
        employee: result,
      },
      error: null,
    })
  }

  /**
   * Initiates a password-reset workflow for the requested account email.
   *
   * @param req - Express request carrying `forgotPasswordSchema` body.
   * @param res - Express response returning status message.
   */
  forgotPassword = async (req: Request, res: Response) => {
    const validatedData = forgotPasswordSchema.parse(req.body)
    const result = await this.service.forgotPassword(validatedData)

    res.status(HttpStatusCode.OK).json({
      data: { message: result.message },
      error: null,
    })
  }

  /**
   * Updates the authenticated user's password after verifying the current password.
   *
   * @param req - Authenticated request carrying `changePasswordSchema` body.
   * @param res - Express response returning confirmation message.
   * @throws {AppError} With `401 Unauthorized` when session user is absent.
   */
  changePassword = async (req: IAuthRequest, res: Response) => {
    const empId = this.requireEmployeeId(req)
    const validatedData = changePasswordSchema.parse(req.body)
    const result = await this.service.changePassword(empId, validatedData)

    res.status(HttpStatusCode.OK).json({
      data: { message: result.message },
      error: null,
    })
  }

  /**
   * Verifies whether a password-reset token is still valid and unused.
   *
   * @param req - Express request carrying `validateResetTokenSchema` body.
   * @param res - Express response returning validation metadata.
   * @throws {AppError} With `400 Bad Request` when the token is invalid or expired.
   */
  validateResetToken = async (req: Request, res: Response) => {
    const validatedData = validateResetTokenSchema.parse(req.body)
    const result = await this.service.validateResetToken(validatedData)

    if (!result.isValid) {
      throw new AppError(
        result.message || AUTH_ERROR_MESSAGES.INVALID_TOKEN,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.CONTROLLER,
        AUTH_ERROR_CODES.INVALID_TOKEN,
      )
    }

    res.status(HttpStatusCode.OK).json({
      data: result,
      error: null,
    })
  }

  /**
   * Completes password reset using a valid reset token and replacement password.
   *
   * @param req - Express request carrying `resetPasswordSchema` body.
   * @param res - Express response returning confirmation message.
   */
  resetPassword = async (req: Request, res: Response) => {
    const validatedData = resetPasswordSchema.parse(req.body)
    const result = await this.service.resetPassword(validatedData)

    res.status(HttpStatusCode.OK).json({
      data: { message: result.message },
      error: null,
    })
  }

  /**
   * Lists paginated authentication activity logs for the currently signed-in employee.
   *
   * @param req - Authenticated request with `activityLogQuerySchema` query params.
   * @param res - Express response returning personal login/activity history.
   * @throws {AppError} With `401 Unauthorized` when session user is absent.
   */
  listMyActivityLogs = async (req: IAuthRequest, res: Response) => {
    const empId = this.requireEmployeeId(req)
    const validatedQuery = activityLogQuerySchema.parse(req.query)
    const result = await this.service.getMyActivityLogs(empId, validatedQuery)

    res.status(HttpStatusCode.OK).json({
      data: result,
      error: null,
    })
  }

  /**
   * Fetches one authentication activity log entry owned by the currently signed-in employee.
   *
   * @param req - Authenticated request with `:id` path parameter.
   * @param res - Express response returning the activity log detail.
   * @throws {AppError} With `401 Unauthorized` or `404 Not Found` when record does not exist.
   */
  getMyActivityLogDetail = async (req: IAuthRequest, res: Response) => {
    const empId = this.requireEmployeeId(req)
    const result = await this.service.getMyActivityLogDetail(empId, String(req.params.id))

    if (!result) {
      throw new AppError(
        AUTH_ERROR_MESSAGES.ACTIVITY_LOG_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.CONTROLLER,
        AUTH_ERROR_CODES.NOT_FOUND,
      )
    }

    res.status(HttpStatusCode.OK).json({
      data: result,
      error: null,
    })
  }

  /**
   * Lists filtered organization-wide authentication activity logs for authorized security admins.
   *
   * @param req - Authenticated request with `activityLogQuerySchema` query params.
   * @param res - Express response returning paginated activity logs.
   */
  listActivityLogs = async (req: IAuthRequest, res: Response) => {
    const validatedQuery = activityLogQuerySchema.parse(req.query)
    const result = await this.service.getActivityLogs(validatedQuery)

    res.status(HttpStatusCode.OK).json({
      data: result,
      error: null,
    })
  }

  /**
   * Fetches a single organization-wide authentication activity log entry by ID.
   *
   * @param req - Authenticated request with `:id` path parameter.
   * @param res - Express response returning the activity log detail.
   * @throws {AppError} With `404 Not Found` when the activity log does not exist.
   */
  getActivityLogDetail = async (req: IAuthRequest, res: Response) => {
    const result = await this.service.getActivityLogDetail(String(req.params.id))

    if (!result) {
      throw new AppError(
        AUTH_ERROR_MESSAGES.ACTIVITY_LOG_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.CONTROLLER,
        AUTH_ERROR_CODES.NOT_FOUND,
      )
    }

    res.status(HttpStatusCode.OK).json({
      data: result,
      error: null,
    })
  }

  /**
   * Extracts the authenticated employee ID from `req.user` or throws a `401 Unauthorized` business error.
   */
  private requireEmployeeId(req: IAuthRequest): string {
    if (!req.user) {
      throw new AppError(
        AUTH_ERROR_MESSAGES.UNAUTHORIZED,
        HttpStatusCode.UNAUTHORIZED,
        ErrorLayer.CONTROLLER,
        AUTH_ERROR_CODES.UNAUTHORIZED,
      )
    }
    return req.user.empId
  }
}
