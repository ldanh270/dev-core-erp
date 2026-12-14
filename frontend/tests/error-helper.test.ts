import { API_ERROR_CODES } from "@/config/system.config"
import { extractErrorMessage, normalizeApiError } from "@/utils/error-helper"

import { describe, expect, it } from "vitest"

const buildResponseError = (status: number, error: Record<string, unknown>) => ({
  response: { status, data: { error } },
})

describe("normalizeApiError", () => {
  it("should_return_business_message_for_4xx_responses", () => {
    const result = normalizeApiError(
      buildResponseError(409, { code: "USER_EMAIL_TAKEN", message: "Email already in use" }),
    )

    expect(result.code).toBe("USER_EMAIL_TAKEN")
    expect(result.message).toBe("Email already in use")
    expect(result.isServerError).toBe(false)
  })

  it("should_mask_raw_message_and_expose_request_id_for_5xx_responses", () => {
    const result = normalizeApiError(
      buildResponseError(500, { message: "SELECT * FROM secrets failed", requestId: "req-42" }),
    )

    expect(result.isServerError).toBe(true)
    expect(result.message).not.toContain("SELECT")
    expect(result.message).toContain("req-42")
    expect(result.requestId).toBe("req-42")
  })

  it("should_join_validation_meta_for_validation_errors", () => {
    const result = normalizeApiError(
      buildResponseError(400, {
        code: API_ERROR_CODES.VALIDATION_ERROR,
        message: "Invalid",
        meta: [{ field: "email", message: "Required" }, { message: "Bad payload" }],
      }),
    )

    expect(result.message).toBe("email: Required, Bad payload")
  })

  it("should_flag_network_errors_without_response", () => {
    const result = normalizeApiError({
      code: API_ERROR_CODES.NETWORK_ERROR,
      response: undefined,
    })

    expect(result.isNetworkError).toBe(true)
  })

  it("should_fallback_to_generic_message_for_unknown_values", () => {
    expect(extractErrorMessage(null)).toBe("Đã xảy ra lỗi")
  })
})
