import type { ISessionData } from "../types/session.types.js"
import { requireSession } from "./session-guard.js"

/**
 * Extracts a safe string message from an unknown caught error value.
 *
 * @param error - Unknown error object.
 * @returns Human-readable error message.
 */
export const extractErrorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message
  return String(error)
}

/**
 * Wraps an MCP tool payload into the standard success response envelope.
 *
 * @param data - Serializable tool result.
 * @returns MCP tool response with `isError: false`.
 */
export const buildSuccess = (data: unknown) => {
  const structuredContent = { data, error: null, meta: null }
  return {
    content: [
      {
        type: "text" as const,
        text: typeof data === "string" ? data : JSON.stringify(data, null, 2),
      },
    ],
    structuredContent,
    isError: false,
  }
}

/**
 * Wraps an error message and optional details into the standard MCP error response envelope.
 *
 * @param message - High-level failure description.
 * @param errorDetails - Optional granular detail or cause.
 * @returns MCP tool response with `isError: true`.
 */
export const buildError = (message: string, errorDetails?: unknown) => {
  const errorObj = {
    error: { code: "MCP_TOOL_ERROR", message },
    ...(errorDetails !== undefined && { details: errorDetails }),
  }
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(errorObj, null, 2),
      },
    ],
    structuredContent: { data: null, error: errorObj.error, meta: errorDetails ?? null },
    isError: true,
  }
}

/**
 * Higher-order aspect for authenticated MCP tool handlers.
 * Enforces session lookup, runs the domain handler, and normalizes success/error envelopes.
 *
 * @param errorMessage - High-level message returned if the handler throws.
 * @param handler - Domain callback receiving the validated session and remaining tool arguments.
 * @returns Wrapped MCP tool callback safe against unhandled exceptions.
 */
export function withAuthedTool<TArgs extends { sessionId: string }>(
  errorMessage: string,
  handler: (session: ISessionData, args: Omit<TArgs, "sessionId">) => Promise<unknown>,
) {
  return async (args: TArgs) => {
    try {
      const { sessionId, ...rest } = args
      const session = requireSession(sessionId)
      const data = await handler(session, rest as Omit<TArgs, "sessionId">)
      return buildSuccess(data)
    } catch (error: unknown) {
      return buildError(errorMessage, extractErrorMessage(error))
    }
  }
}
