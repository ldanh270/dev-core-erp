import { ErrorCode, ErrorMessage } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { getRequestContext } from "@/libs/request-context.ts"
import { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import { IRequestWithId } from "@/middlewares/request-context.middleware.ts"
import { AppError } from "@/utils/error.util.ts"
import { logger } from "@/utils/logger.util.ts"

import { NextFunction, Response } from "express"
import { ZodError } from "zod"

/** HTTP 4xx statuses audited at `warn` level for security monitoring. */
const SECURITY_AUDIT_STATUSES = new Set<number>([
  HttpStatusCode.UNAUTHORIZED,
  HttpStatusCode.FORBIDDEN,
  HttpStatusCode.TOO_MANY_REQUESTS,
])

/** Known Prisma client error codes that represent client-caused constraint violations. */
const PRISMA_ERROR_CODE = {
  UNIQUE_VIOLATION: "P2002",
  FOREIGN_KEY_VIOLATION: "P2003",
  RECORD_NOT_FOUND: "P2025",
} as const

/** Known jsonwebtoken error class names mapped to 401 Unauthorized. */
const JWT_ERROR_NAMES = new Set<string>([
  "TokenExpiredError",
  "JsonWebTokenError",
  "NotBeforeError",
])

/** Normalized client-caused error descriptor produced by `mapClientLibraryError`. */
interface IMappedClientError {
  readonly statusCode: number
  readonly code: string
  readonly message: string
  readonly meta?: unknown
}

/**
 * Translates known third-party library exceptions (Zod, malformed JSON, Prisma constraint errors,
 * and JWT verification errors) into safe 4xx client error descriptors.
 *
 * @param err - Unknown thrown value intercepted by Express.
 * @returns Normalized client error descriptor, or `null` if the error is an unhandled technical failure.
 */
function mapClientLibraryError(err: unknown): IMappedClientError | null {
  if (err instanceof ZodError) {
    return {
      statusCode: HttpStatusCode.BAD_REQUEST,
      code: ErrorCode.VALIDATION_ERROR,
      message: ErrorMessage.VALIDATION_ERROR,
      meta: err.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    }
  }

  if (err instanceof SyntaxError && "body" in err && (err as { status?: number }).status === 400) {
    return {
      statusCode: HttpStatusCode.BAD_REQUEST,
      code: ErrorCode.BAD_REQUEST,
      message: "Malformed JSON request body",
    }
  }

  if (err !== null && typeof err === "object") {
    const candidate = err as { name?: unknown; code?: unknown; meta?: { target?: unknown } }

    if (typeof candidate.name === "string" && JWT_ERROR_NAMES.has(candidate.name)) {
      return {
        statusCode: HttpStatusCode.UNAUTHORIZED,
        code: ErrorCode.UNAUTHORIZED,
        message: ErrorMessage.UNAUTHORIZED,
      }
    }

    if (candidate.code === PRISMA_ERROR_CODE.UNIQUE_VIOLATION) {
      return {
        statusCode: HttpStatusCode.CONFLICT,
        code: ErrorCode.CONFLICT,
        message: "Resource already exists",
        meta: candidate.meta?.target ? { target: candidate.meta.target } : undefined,
      }
    }

    if (candidate.code === PRISMA_ERROR_CODE.RECORD_NOT_FOUND) {
      return {
        statusCode: HttpStatusCode.NOT_FOUND,
        code: ErrorCode.NOT_FOUND,
        message: ErrorMessage.NOT_FOUND,
      }
    }

    if (candidate.code === PRISMA_ERROR_CODE.FOREIGN_KEY_VIOLATION) {
      return {
        statusCode: HttpStatusCode.BAD_REQUEST,
        code: ErrorCode.BAD_REQUEST,
        message: "Referenced resource does not exist",
      }
    }
  }

  return null
}

/**
 * Centralized Express error-handling aspect separating expected business errors (4xx)
 * from unhandled technical exceptions (500).
 * Never exposes stack traces, SQL, or raw internal messages on 500 responses, and attaches
 * `requestId` to every failure response for server-log correlation.
 *
 * @param err - Thrown or forwarded error from routes, middlewares, or services.
 * @param req - Incoming Express request carrying correlation ID and optional user context.
 * @param res - Express response used to emit the standardized failure envelope.
 * @param _next - Unused Express next callback required by Express's 4-arg error middleware signature.
 * @layer Middleware
 */
export const globalErrorHandler = (
  err: unknown,
  req: IAuthRequest & IRequestWithId,
  res: Response,
  _next: NextFunction,
) => {
  const ctx = getRequestContext()
  const requestId = req.id ?? ctx?.requestId
  const userId = req.user?.empId ?? ctx?.userId

  // 1) Expected business exception (4xx): do not log as error; audit 401/403/429 at warn level.
  if (err instanceof AppError && err.statusCode < HttpStatusCode.INTERNAL_SERVER_ERROR) {
    if (SECURITY_AUDIT_STATUSES.has(err.statusCode)) {
      logger.warn(
        {
          requestId,
          code: err.errorCode,
          status: err.statusCode,
          method: req.method,
          path: req.originalUrl,
          userId,
        },
        "Security-relevant business error",
      )
    }

    return res.status(err.statusCode).json({
      data: null,
      error: {
        code: err.errorCode,
        message: err.message,
        ...(err.meta !== undefined ? { meta: err.meta } : {}),
        ...(requestId ? { requestId } : {}),
      },
    })
  }

  // 2) Known client-caused library errors (Zod, malformed JSON, Prisma P2002/P2025/P2003, JWT).
  const mapped = mapClientLibraryError(err)
  if (mapped) {
    if (SECURITY_AUDIT_STATUSES.has(mapped.statusCode)) {
      logger.warn(
        {
          requestId,
          code: mapped.code,
          status: mapped.statusCode,
          method: req.method,
          path: req.originalUrl,
          userId,
        },
        "Security-relevant client error",
      )
    }

    return res.status(mapped.statusCode).json({
      data: null,
      error: {
        code: mapped.code,
        message: mapped.message,
        ...(mapped.meta !== undefined ? { meta: mapped.meta } : {}),
        ...(requestId ? { requestId } : {}),
      },
    })
  }

  // 3) Technical exception (500): log full structured context server-side, expose nothing to client.
  logger.error(
    {
      err,
      requestId,
      method: req.method,
      url: req.originalUrl,
      userId,
    },
    "Unhandled technical exception",
  )

  return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
    data: null,
    error: {
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      message: ErrorMessage.INTERNAL_SERVER_ERROR,
      ...(requestId ? { requestId } : {}),
    },
  })
}
