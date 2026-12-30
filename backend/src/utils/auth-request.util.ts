import type { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import { UnauthorizedError } from "@/utils/error.util.ts"

/**
 * Extracts the authenticated employee ID (`empId`) from a guarded Express request.
 * Centralizes session presence checks across controllers so missing auth contexts consistently
 * flow through `globalErrorHandler` as `401 Unauthorized` instead of manual JSON responses.
 *
 * @param req - Express request populated by the `authenticate` middleware.
 * @returns Non-empty employee CUID for the signed-in user.
 * @throws {UnauthorizedError} When `req.user.empId` is absent.
 */
export function requireAuthenticatedEmployeeId(req: IAuthRequest): string {
  const empId = req.user?.empId
  if (!empId) {
    throw new UnauthorizedError("Unauthorized")
  }
  return empId
}
