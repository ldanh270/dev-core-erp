import { HTTP_STATUS, QUERY_PARAMS } from "@/config/system.config"

import { describe, expect, it } from "vitest"

describe("shared system constants", () => {
  it("should_keep_query_param_keys_unique", () => {
    const values = Object.values(QUERY_PARAMS)

    expect(new Set(values).size).toBe(values.length)
  })

  it("should_expose_standard_http_status_codes", () => {
    expect(HTTP_STATUS.UNAUTHORIZED).toBe(401)
    expect(HTTP_STATUS.FORBIDDEN).toBe(403)
    expect(HTTP_STATUS.INTERNAL_SERVER_ERROR).toBe(500)
  })
})
