import { sessionManager } from "../session/session.manager.js"
import type { ISessionData } from "../types/session.types.js"
import { logger } from "./logger.js"

/**
 * Business error thrown when an MCP tool call supplies an unknown or expired session ID.
 *
 * @layer Aspect
 */
export class UnauthorizedError extends Error {
  /**
   * Creates an authentication failure exception for invalid MCP sessions.
   *
   * @param message - Safe user-facing reason explaining how to re-authenticate.
   */
  constructor(message: string = "Invalid or expired session. Please login again.") {
    super(message)
    this.name = "UnauthorizedError"
  }
}

/**
 * Business error thrown when an authenticated MCP session lacks a required role.
 *
 * @layer Aspect
 */
export class ForbiddenError extends Error {
  /**
   * Creates an authorization failure exception for disallowed role access.
   *
   * @param message - Safe user-facing description of the permission denial.
   */
  constructor(message: string = "You do not have permission to perform this action.") {
    super(message)
    this.name = "ForbiddenError"
  }
}

/**
 * Resolves and validates an active MCP session by ID, logging an audit warning on misses.
 *
 * @param sessionId - Session identifier issued by `SessionManager.create` (`session-*`).
 * @returns Active session record containing JWT, cookies, role, and employee ID.
 * @throws {UnauthorizedError} When the session does not exist or has expired.
 */
export const requireSession = (sessionId: string): ISessionData => {
  const session = sessionManager.get(sessionId)
  if (!session) {
    logger.warn("requireSession failed: session not found or expired", { sessionId })
    throw new UnauthorizedError(
      `Invalid or expired session. Make sure you are passing the correct sessionId (which starts with 'session-') and not the loginId.`,
    )
  }
  return session
}

/**
 * Verifies that the active session's role belongs to the allowed role list.
 *
 * @param session - Validated MCP session returned by `requireSession`.
 * @param allowedRoles - Non-empty list of role identifiers permitted to run the action.
 * @throws {ForbiddenError} When `session.role` is not present in `allowedRoles`.
 */
export const requireRole = (session: ISessionData, allowedRoles: string[]): void => {
  if (!allowedRoles.includes(session.role)) {
    throw new ForbiddenError(
      `Required roles: ${allowedRoles.join(", ")}. Current role: ${session.role}`,
    )
  }
}
