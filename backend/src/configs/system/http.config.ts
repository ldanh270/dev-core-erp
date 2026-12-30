/** Canonical HTTP status codes used across controllers, middlewares, and `AppError` instances. */
export const HttpStatusCode = {
  // Success
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  FOUND: 302,

  // Client errors
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,

  // Server errors
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const

export type HttpStatusCodeType = (typeof HttpStatusCode)[keyof typeof HttpStatusCode]

export const RESPONSE_STATUS = {
  SUCCESS: "success",
  ERROR: "error",
} as const

export type ResponseStatusType = (typeof RESPONSE_STATUS)[keyof typeof RESPONSE_STATUS]
