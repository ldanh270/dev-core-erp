/**
 * Middleware to authenticate requests using JWT
 * Validates the 'Authorization: Bearer <token>' header
 * Populates req.user if the token is valid, otherwise returns 401 Unauthorized
 */
import { AUTH_ERRORS } from "@/configs/auth/auth.config.ts"
import { EMPLOYEE_STATUS } from "@/configs/entities/employee.config.ts"
import { ErrorCode, ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { prisma } from "@/libs/database.ts"
import { updateRequestContext } from "@/libs/request-context.ts"
import { PrismaEmployeeRepository } from "@/repositories/employee.repository.ts"
import { AppError } from "@/utils/error.util.ts"
import { JwtUtil } from "@/utils/jwt.util.ts"

import { NextFunction, Request, Response } from "express"

const employeeRepository = new PrismaEmployeeRepository(prisma)

/**
 * Interface extending the Express Request to include the authenticated user's information.
 * role is intentionally absent — all authorization decisions go through dynamic RBAC.
 */
export interface IAuthRequest extends Request {
  user?: {
    empId: string
    username: string
  }
}

/** Minimum supported JWT access-token payload version. */
const MIN_ACCESS_TOKEN_VERSION = 3
/** Cookie name carrying the JWT access token. */
const ACCESS_TOKEN_COOKIE = "access_token"
/** Path suffix allowed to authenticate via query token for browser EventSource SSE streams. */
const SSE_STREAM_PATH_SUFFIX = "/stream"
/** Message returned when an access token predates the minimum required version. */
const SESSION_EXPIRED_MESSAGE = "Session expired. Please login again."

/**
 * Authenticates incoming requests via HTTP-only cookie or Authorization Bearer token.
 * Query-string tokens are restricted exclusively to SSE `/stream` connections where
 * native browser `EventSource` cannot attach custom Authorization headers.
 * Technical DB failures bubble to the global error handler instead of masquerading as 401.
 *
 * @param req - Incoming Express request extended with optional `user` identity.
 * @param res - Express response object.
 * @param next - Express next callback forwarding control or errors.
 */
export const authenticate = async (req: IAuthRequest, res: Response, next: NextFunction) => {
  const cookiesMap = new Map<string, string>(
    Object.entries((req.cookies ?? {}) as Record<string, string>),
  )
  let token = cookiesMap.get(ACCESS_TOKEN_COOKIE)

  // Fallback: check Authorization header
  if (!token && req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.slice(7)
  }

  // Fallback: allow query token ONLY for browser EventSource SSE streams
  const isSseStreamRequest =
    req.path.endsWith(SSE_STREAM_PATH_SUFFIX) ||
    req.headers.accept?.includes("text/event-stream") === true
  if (!token && isSseStreamRequest && typeof req.query.token === "string") {
    token = req.query.token
  }

  // Verify token presence
  if (!token) {
    return next(
      new AppError(
        AUTH_ERRORS.MISSING_TOKEN.message,
        HttpStatusCode.UNAUTHORIZED,
        ErrorLayer.MIDDLEWARE,
        AUTH_ERRORS.MISSING_TOKEN.code,
      ),
    )
  }

  // Verify token signature and expiry
  const decoded = JwtUtil.verifyAccessToken(token)
  if (!decoded) {
    return next(
      new AppError(
        AUTH_ERRORS.TOKEN_EXPIRED.message,
        HttpStatusCode.UNAUTHORIZED,
        ErrorLayer.MIDDLEWARE,
        AUTH_ERRORS.TOKEN_EXPIRED.code,
      ),
    )
  }

  // Reject tokens issued under deprecated schema versions
  if (!decoded.version || decoded.version < MIN_ACCESS_TOKEN_VERSION) {
    return next(
      new AppError(
        SESSION_EXPIRED_MESSAGE,
        HttpStatusCode.UNAUTHORIZED,
        ErrorLayer.MIDDLEWARE,
        ErrorCode.UNAUTHORIZED,
      ),
    )
  }

  // Verify that the user still exists and is active; let DB technical failures bubble to 500
  const employee = await employeeRepository.findAuthStatusById(decoded.empId)
  if (!employee || employee.status !== EMPLOYEE_STATUS.ACTIVE) {
    return next(
      new AppError(
        AUTH_ERRORS.ACCOUNT_INACTIVE.message,
        HttpStatusCode.UNAUTHORIZED,
        ErrorLayer.MIDDLEWARE,
        AUTH_ERRORS.ACCOUNT_INACTIVE.code,
      ),
    )
  }

  // Attach decoded user info to the request object and ambient request context
  req.user = {
    empId: decoded.empId,
    username: decoded.username,
  }
  updateRequestContext({ userId: decoded.empId })

  next()
}
