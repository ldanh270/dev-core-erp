import {
  ErrorCode,
  ErrorCodeType,
  ErrorLayer,
  ErrorMessage,
} from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"

/**
 * Base class for expected, client-caused domain errors (4xx).
 * Never logged as a 500 technical crash; translated by `globalErrorHandler` into a structured
 * API failure response carrying a stable `errorCode` and optional `meta`.
 *
 * @layer Shared
 */
export class AppError extends Error {
  public readonly statusCode: number
  public readonly layer: string
  public readonly errorCode: string
  public readonly meta?: unknown

  /**
   * Initializes a new `AppError` instance with captured stack trace and proper subclass `name`.
   *
   * @param message - Safe human-readable description suitable for client display.
   * @param statusCode - HTTP 4xx status code representing the domain violation.
   * @param layer - Architectural layer where the error originated (defaults to `ErrorLayer.SERVICE`).
   * @param errorCode - Stable machine-readable contract code (defaults to `ErrorCode.APP_ERROR`).
   * @param meta - Optional structured context (e.g. validation issues or conflicting field names).
   */
  constructor(
    message: string,
    statusCode: number,
    layer: string = ErrorLayer.SERVICE,
    errorCode: string = ErrorCode.APP_ERROR,
    meta?: unknown,
  ) {
    super(message)
    this.name = new.target.name
    this.statusCode = statusCode
    this.layer = layer
    this.errorCode = errorCode
    this.meta = meta

    Error.captureStackTrace(this, this.constructor)
  }
}

/**
 * Domain error indicating a requested entity does not exist or has been soft-deleted (`404`).
 */
export class NotFoundError extends AppError {
  constructor(
    message: string = ErrorMessage.NOT_FOUND,
    errorCode: ErrorCodeType | string = ErrorCode.NOT_FOUND,
    meta?: unknown,
  ) {
    super(message, HttpStatusCode.NOT_FOUND, ErrorLayer.SERVICE, errorCode, meta)
  }
}

/**
 * Domain error indicating a uniqueness, state-transition, or optimistic-lock conflict (`409`).
 */
export class ConflictError extends AppError {
  constructor(
    message: string = ErrorMessage.CONFLICT,
    errorCode: ErrorCodeType | string = ErrorCode.CONFLICT,
    meta?: unknown,
  ) {
    super(message, HttpStatusCode.CONFLICT, ErrorLayer.SERVICE, errorCode, meta)
  }
}

/**
 * Domain error indicating malformed or semantically invalid client input (`400`).
 */
export class ValidationError extends AppError {
  constructor(
    message: string = ErrorMessage.VALIDATION_ERROR,
    errorCode: ErrorCodeType | string = ErrorCode.VALIDATION_ERROR,
    meta?: unknown,
  ) {
    super(message, HttpStatusCode.BAD_REQUEST, ErrorLayer.VALIDATION, errorCode, meta)
  }
}

/**
 * Domain error indicating missing, expired, or invalid authentication credentials (`401`).
 */
export class UnauthorizedError extends AppError {
  constructor(
    message: string = ErrorMessage.UNAUTHORIZED,
    errorCode: ErrorCodeType | string = ErrorCode.UNAUTHORIZED,
    meta?: unknown,
  ) {
    super(message, HttpStatusCode.UNAUTHORIZED, ErrorLayer.MIDDLEWARE, errorCode, meta)
  }
}

/**
 * Domain error indicating an authenticated caller lacks permission for the target action (`403`).
 */
export class ForbiddenError extends AppError {
  constructor(
    message: string = ErrorMessage.FORBIDDEN,
    errorCode: ErrorCodeType | string = ErrorCode.FORBIDDEN,
    meta?: unknown,
  ) {
    super(message, HttpStatusCode.FORBIDDEN, ErrorLayer.MIDDLEWARE, errorCode, meta)
  }
}
