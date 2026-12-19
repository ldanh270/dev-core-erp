import { ErrorCode, ErrorMessage } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { globalErrorHandler } from "@/middlewares/error.middleware.ts"
import {
  AppError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "@/utils/error.util.ts"
import { logger, redactSensitiveData } from "@/utils/logger.util.ts"

import { z } from "zod"

/** Creates a minimal Express-like request and response mock pair for error middleware assertions. */
function createHttpMocks(requestId = "req-test-123") {
  const req = {
    id: requestId,
    method: "POST",
    originalUrl: "/api/employees",
    user: { empId: "emp-1", username: "alice" },
  }
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  }
  const next = jest.fn()
  return { req, res, next }
}

describe("globalErrorHandler", () => {
  let errorSpy: jest.SpyInstance
  let warnSpy: jest.SpyInstance

  beforeEach(() => {
    errorSpy = jest.spyOn(logger, "error").mockImplementation(() => {})
    warnSpy = jest.spyOn(logger, "warn").mockImplementation(() => {})
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it("should_return_404_without_logging_error_when_not_found_error_thrown", () => {
    const { req, res, next } = createHttpMocks()

    globalErrorHandler(
      new NotFoundError("Employee not found", "EMPLOYEE_NOT_FOUND"),
      req as never,
      res as never,
      next,
    )

    expect(errorSpy).not.toHaveBeenCalled()
    expect(warnSpy).not.toHaveBeenCalled()
    expect(res.status).toHaveBeenCalledWith(HttpStatusCode.NOT_FOUND)
    expect(res.json).toHaveBeenCalledWith({
      data: null,
      error: {
        code: "EMPLOYEE_NOT_FOUND",
        message: "Employee not found",
        requestId: "req-test-123",
      },
    })
  })

  it("should_log_security_warning_when_unauthorized_or_forbidden_thrown", () => {
    const { req, res, next } = createHttpMocks()

    globalErrorHandler(new ForbiddenError("Access denied"), req as never, res as never, next)

    expect(errorSpy).not.toHaveBeenCalled()
    expect(warnSpy).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(HttpStatusCode.FORBIDDEN)
    expect(res.json).toHaveBeenCalledWith({
      data: null,
      error: {
        code: ErrorCode.FORBIDDEN,
        message: "Access denied",
        requestId: "req-test-123",
      },
    })
  })

  it("should_map_zod_error_to_400_with_field_issues", () => {
    const { req, res, next } = createHttpMocks()
    const schema = z.object({ email: z.string().email() })
    const parsed = schema.safeParse({ email: "invalid" })
    expect(parsed.success).toBe(false)
    if (parsed.success) return

    globalErrorHandler(parsed.error, req as never, res as never, next)

    expect(errorSpy).not.toHaveBeenCalled()
    expect(res.status).toHaveBeenCalledWith(HttpStatusCode.BAD_REQUEST)
    expect(res.json).toHaveBeenCalledWith({
      data: null,
      error: {
        code: ErrorCode.VALIDATION_ERROR,
        message: ErrorMessage.VALIDATION_ERROR,
        meta: [{ field: "email", message: expect.any(String) }],
        requestId: "req-test-123",
      },
    })
  })

  it("should_map_prisma_p2002_unique_violation_to_409_conflict", () => {
    const { req, res, next } = createHttpMocks()
    const prismaError = Object.assign(new Error("Unique constraint failed"), {
      code: "P2002",
      meta: { target: ["email"] },
    })

    globalErrorHandler(prismaError, req as never, res as never, next)

    expect(errorSpy).not.toHaveBeenCalled()
    expect(res.status).toHaveBeenCalledWith(HttpStatusCode.CONFLICT)
    expect(res.json).toHaveBeenCalledWith({
      data: null,
      error: {
        code: ErrorCode.CONFLICT,
        message: "Resource already exists",
        meta: { target: ["email"] },
        requestId: "req-test-123",
      },
    })
  })

  it("should_map_prisma_p2025_record_not_found_to_404", () => {
    const { req, res, next } = createHttpMocks()
    const prismaError = Object.assign(new Error("Record to update not found"), {
      code: "P2025",
    })

    globalErrorHandler(prismaError, req as never, res as never, next)

    expect(errorSpy).not.toHaveBeenCalled()
    expect(res.status).toHaveBeenCalledWith(HttpStatusCode.NOT_FOUND)
    expect(res.json).toHaveBeenCalledWith({
      data: null,
      error: {
        code: ErrorCode.NOT_FOUND,
        message: ErrorMessage.NOT_FOUND,
        requestId: "req-test-123",
      },
    })
  })

  it("should_map_malformed_json_syntax_error_to_400", () => {
    const { req, res, next } = createHttpMocks()
    const jsonErr = Object.assign(new SyntaxError("Unexpected token"), {
      status: 400,
      body: "{bad",
    })

    globalErrorHandler(jsonErr, req as never, res as never, next)

    expect(errorSpy).not.toHaveBeenCalled()
    expect(res.status).toHaveBeenCalledWith(HttpStatusCode.BAD_REQUEST)
    expect(res.json).toHaveBeenCalledWith({
      data: null,
      error: {
        code: ErrorCode.BAD_REQUEST,
        message: "Malformed JSON request body",
        requestId: "req-test-123",
      },
    })
  })

  it("should_log_technical_error_and_return_generic_500_without_leaking_details", () => {
    const { req, res, next } = createHttpMocks()
    const technicalErr = new Error('SELECT * FROM "users" failed: connection refused')

    globalErrorHandler(technicalErr, req as never, res as never, next)

    expect(errorSpy).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(HttpStatusCode.INTERNAL_SERVER_ERROR)
    const payload = res.json.mock.calls[0][0]
    expect(payload).toEqual({
      data: null,
      error: {
        code: ErrorCode.INTERNAL_SERVER_ERROR,
        message: ErrorMessage.INTERNAL_SERVER_ERROR,
        requestId: "req-test-123",
      },
    })
    expect(JSON.stringify(payload)).not.toContain("SELECT *")
    expect(JSON.stringify(payload)).not.toContain("connection refused")
  })

  it("should_treat_500_app_error_as_technical_and_hide_internal_message", () => {
    const { req, res, next } = createHttpMocks()
    const serverAppErr = new AppError(
      "Upstream DB secret leak",
      HttpStatusCode.INTERNAL_SERVER_ERROR,
    )

    globalErrorHandler(serverAppErr, req as never, res as never, next)

    expect(errorSpy).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(HttpStatusCode.INTERNAL_SERVER_ERROR)
    expect(res.json).toHaveBeenCalledWith({
      data: null,
      error: {
        code: ErrorCode.INTERNAL_SERVER_ERROR,
        message: ErrorMessage.INTERNAL_SERVER_ERROR,
        requestId: "req-test-123",
      },
    })
  })

  it("should_preserve_instanceof_app_error_for_typed_subclasses", () => {
    expect(new ConflictError("dup")).toBeInstanceOf(AppError)
    expect(new UnauthorizedError("unauth")).toBeInstanceOf(AppError)
    expect(new NotFoundError("missing").name).toBe("NotFoundError")
  })
})

describe("redactSensitiveData", () => {
  it("should_redact_passwords_tokens_and_nested_secrets", () => {
    const result = redactSensitiveData({
      email: "user@example.com",
      password: "SuperSecret123!",
      nested: {
        accessToken: "jwt.token.here",
        authorization: "Bearer xyz",
        safeField: "visible",
      },
    })

    expect(result).toEqual({
      email: "user@example.com",
      password: "[REDACTED]",
      nested: {
        accessToken: "[REDACTED]",
        authorization: "[REDACTED]",
        safeField: "visible",
      },
    })
  })
})
