import { AsyncLocalStorage } from "node:async_hooks"

/** Identifier used for audit columns when writes originate from background/cron jobs. */
export const SYSTEM_ACTOR_ID = "SYSTEM"

/** Per-request ambient metadata propagated across async boundaries via AsyncLocalStorage. */
export interface IRequestContext {
  readonly requestId: string
  userId?: string
  readonly ip?: string
}

/** AsyncLocalStorage store holding active request tracing and actor identity. */
export const requestContext = new AsyncLocalStorage<IRequestContext>()

/**
 * Returns the active request context if executing inside an HTTP request lifecycle.
 *
 * @returns Active `IRequestContext`, or `undefined` when called outside a request (e.g. startup/cron).
 */
export function getRequestContext(): IRequestContext | undefined {
  return requestContext.getStore()
}

/**
 * Mutates optional actor metadata (such as `userId` after JWT authentication) on the current store.
 * No-ops safely when invoked outside an active request context.
 *
 * @param patch - Partial context fields to merge into the active store.
 */
export function updateRequestContext(patch: Partial<Pick<IRequestContext, "userId">>): void {
  const store = requestContext.getStore()
  if (store && patch.userId !== undefined) {
    store.userId = patch.userId
  }
}
