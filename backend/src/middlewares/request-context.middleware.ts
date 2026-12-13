import { requestContext } from "@/libs/request-context.ts"

import { NextFunction, Request, Response } from "express"
import crypto from "node:crypto"

/** HTTP header used to accept or emit correlation request IDs. */
export const REQUEST_ID_HEADER = "x-request-id"

/** Express Request augmented with a correlation identifier populated by `requestContextMiddleware`. */
export interface IRequestWithId extends Request {
  id?: string
}

/**
 * Initializes a per-request correlation ID and runs downstream middleware inside `AsyncLocalStorage`.
 * Preserves an incoming `X-Request-Id` header when non-empty (capped at 128 chars), otherwise
 * generates a new UUIDv4 and echoes it on the HTTP response header for support correlation.
 *
 * @param req - Incoming Express request.
 * @param res - Express response where `X-Request-Id` is written.
 * @param next - Express continuation executed inside the active `requestContext` store.
 */
export function requestContextMiddleware(
  req: IRequestWithId,
  res: Response,
  next: NextFunction,
): void {
  const incomingHeader = req.headers[REQUEST_ID_HEADER]
  const incomingId =
    typeof incomingHeader === "string" && incomingHeader.trim().length > 0
      ? incomingHeader.trim().slice(0, 128)
      : undefined
  const requestId = incomingId ?? crypto.randomUUID()

  req.id = requestId
  res.setHeader("X-Request-Id", requestId)

  requestContext.run({ requestId, ip: req.ip }, () => {
    next()
  })
}
