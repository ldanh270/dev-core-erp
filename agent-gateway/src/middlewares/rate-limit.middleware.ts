import type { Context, MiddlewareFn } from "telegraf"

import { type IRedisService, redisService } from "../services/redis.service.js"

/**
 * Factory creating a per-user Redis rate-limiting middleware (1 message/second).
 *
 * @param redis - Redis service providing atomic rate-limit checks.
 * @returns Telegraf middleware that silently drops burst messages exceeding the quota.
 */
export function createRateLimitMiddleware(redis: IRedisService): MiddlewareFn<Context> {
  return async (ctx, next) => {
    const userId = String(ctx.from?.id)
    if (!userId) return next()

    const allowed = await redis.checkRateLimit(userId)
    if (!allowed) return

    return next()
  }
}

/** Default per-user Telegram rate-limit middleware backed by the shared Redis service. */
export const rateLimitMiddleware: MiddlewareFn<Context> = createRateLimitMiddleware(redisService)
