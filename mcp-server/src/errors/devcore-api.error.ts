import type { ApiError } from "../contracts/api.contract.js"

/**
 * Normalized API exception carrying a stable backend error code, optional HTTP status, and details.
 *
 * @layer Infrastructure
 */
export class DevcoreApiError extends Error {
  public readonly code: string
  public readonly status: number | undefined
  public readonly details: unknown

  /**
   * Constructs a `DevcoreApiError` from a normalized backend error envelope.
   *
   * @param error - Normalized error descriptor containing `code`, `message`, and optional `details`.
   * @param status - HTTP status code returned by the DevCore ERP backend, if available.
   */
  constructor(error: ApiError, status?: number) {
    super(error.message)
    this.name = "DevcoreApiError"
    this.code = error.code
    this.status = status
    this.details = error.details
  }
}

/** Legacy alias for `DevcoreApiError`. */
export const HrpApiError = DevcoreApiError
