/** Normalized error structure returned inside failed `ApiResponse` envelopes. */
export type ApiError = {
  code: string
  message: string
  details?: unknown
}

/** Standard `{ data, error, meta }` envelope shared across DevCore ERP API adapters. */
export type ApiResponse<T> = {
  data: T | null
  error: ApiError | null
  meta: unknown
}

/**
 * Wraps a successful payload into the standard `ApiResponse<T>` envelope with `error: null`.
 *
 * @param data - Successful response payload.
 * @param meta - Optional pagination or transport metadata; defaults to `null`.
 * @returns Normalized success envelope.
 */
export const successResponse = <T>(data: T, meta: unknown = null): ApiResponse<T> => ({
  data,
  error: null,
  meta,
})

/**
 * Wraps a normalized `ApiError` into a failed `ApiResponse` envelope with `data: null`.
 *
 * @param error - Structured error payload describing the failure.
 * @param meta - Optional HTTP status or diagnostic metadata; defaults to `null`.
 * @returns Normalized failure envelope.
 */
export const errorResponse = <T = never>(
  error: ApiError,
  meta: unknown = null,
): ApiResponse<T> => ({
  data: null,
  error,
  meta,
})

/**
 * Extracts a consistent `ApiError` from heterogeneous backend error response bodies.
 *
 * @param body - Raw response body returned by the upstream API (string, object, or unknown).
 * @param fallbackMessage - Default message used when the response omits a string error message.
 * @param fallbackCode - Default error code (e.g. `HTTP_500`) used when no code is present.
 * @returns Normalized `ApiError` preserving nested `details` when provided.
 */
export const normalizeApiError = (
  body: unknown,
  fallbackMessage: string,
  fallbackCode: string,
): ApiError => {
  if (typeof body === "string") {
    return { code: fallbackCode, message: body }
  }

  if (!body || typeof body !== "object") {
    return { code: fallbackCode, message: fallbackMessage }
  }

  const record = body as Record<string, unknown>
  const nestedError =
    record.error && typeof record.error === "object"
      ? (record.error as Record<string, unknown>)
      : null
  const message = nestedError?.message ?? record.message ?? record.error

  return {
    code: String(nestedError?.code ?? record.code ?? fallbackCode),
    message: typeof message === "string" ? message : fallbackMessage,
    ...(nestedError?.details !== undefined && { details: nestedError.details }),
  }
}
