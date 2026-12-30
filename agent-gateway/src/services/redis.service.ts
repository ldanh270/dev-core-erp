import { type ModelMessage } from "ai"
import { Redis } from "ioredis"

import { env } from "../config/env.js"
import { logger, type ILogger } from "../utils/logger.js"

/** Stored MCP session reference and expiry timestamp for a Telegram user. */
export interface ISessionData {
  sessionId: string
  expiresAt: number
}

/** @deprecated Use `ISessionData`. */
export type SessionData = ISessionData

// Redis Key Builders
const KEYS = {
  session: (userId: string) => `session:${userId}`,
  history: (userId: string) => `history:${userId}`,
  pendingLogin: (userId: string) => `login_poll:${userId}`,
  rateLimit: (userId: string) => `rate_limit:${userId}`,
} as const

// TTLs (seconds)
const TTL = {
  SESSION: 8 * 60 * 60,     // 8 hours — matches MCP SessionManager DEFAULT_TTL
  HISTORY: 24 * 60 * 60,    // 24 hours — auto-clear stale context
  PENDING_LOGIN: 5 * 60,    // 5 minutes — login must complete within this window
  RATE_LIMIT: 1,            // 1 second — 1 msg/s per user
} as const

// Max messages to keep in history (older ones are trimmed)
const MAX_HISTORY_MESSAGES = 20

/** Persistence contract for user sessions, conversation history, login locks, and rate limits. */
export interface IRedisService {
  getSession(userId: string): Promise<ISessionData | null>
  setSession(userId: string, sessionId: string): Promise<void>
  deleteSession(userId: string): Promise<void>

  getHistory(userId: string): Promise<ModelMessage[]>
  appendHistory(userId: string, messages: ModelMessage[]): Promise<void>
  clearHistory(userId: string): Promise<void>

  getPendingLogin(userId: string): Promise<string | null>
  setPendingLogin(userId: string, loginId: string): Promise<void>
  deletePendingLogin(userId: string): Promise<void>

  checkRateLimit(userId: string): Promise<boolean>

  ping(): Promise<void>
  quit(): Promise<void>
}

/**
 * Redis-backed state store implementing `IRedisService` for Telegram gateway sessions and throttling.
 *
 * @pattern Repository
 * @layer Service
 */
export class RedisService implements IRedisService {
  private readonly client: Redis

  private readonly handleClientError = (err: Error): void => {
    this.log.error("Redis", "Connection error", err)
  }

  /**
   * Initializes a lazy-connecting `ioredis` client using `env.REDIS_URL`.
   *
   * @param log - Structured logger for Redis connection error reporting.
   */
  constructor(private readonly log: ILogger = logger) {
    this.client = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    })

    this.client.on("error", this.handleClientError)
  }

  /**
   * Reads a user's active MCP session, pruning and returning `null` if locally expired.
   *
   * @param userId - Telegram numeric user ID serialized as a string.
   * @returns Active session payload, or `null` when missing or expired.
   */
  async getSession(userId: string): Promise<ISessionData | null> {
    const raw = await this.client.get(KEYS.session(userId))
    if (!raw) return null

    const data = JSON.parse(raw) as ISessionData

    // Double-check expiry locally (belt-and-suspenders with Redis TTL)
    if (data.expiresAt < Date.now()) {
      await this.deleteSession(userId)
      return null
    }

    return data
  }

  /**
   * Persists a Telegram user's MCP session identifier with an 8-hour TTL.
   *
   * @param userId - Telegram user identifier.
   * @param sessionId - Authenticated MCP session ID.
   */
  async setSession(userId: string, sessionId: string): Promise<void> {
    const expiresAt = Date.now() + TTL.SESSION * 1000
    const payload: ISessionData = { sessionId, expiresAt }
    await this.client.set(KEYS.session(userId), JSON.stringify(payload), "EX", TTL.SESSION)
  }

  /**
   * Removes the stored MCP session for a Telegram user on logout or unauthorized error.
   *
   * @param userId - Telegram user identifier.
   */
  async deleteSession(userId: string): Promise<void> {
    await this.client.del(KEYS.session(userId))
  }

  /**
   * Retrieves the bounded conversation message history for a Telegram user.
   *
   * @param userId - Telegram user identifier.
   * @returns Chronological `ModelMessage` array, or an empty array when no history exists.
   */
  async getHistory(userId: string): Promise<ModelMessage[]> {
    const raw = await this.client.get(KEYS.history(userId))
    if (!raw) return []
    return JSON.parse(raw) as ModelMessage[]
  }

  /**
   * Appends new turn messages to a user's history, trimming to the latest `MAX_HISTORY_MESSAGES` items.
   *
   * @param userId - Telegram user identifier.
   * @param messages - New user, assistant, and tool messages produced by the latest turn.
   */
  async appendHistory(userId: string, messages: ModelMessage[]): Promise<void> {
    const existing = await this.getHistory(userId)
    const combined = [...existing, ...messages]

    // Keep only the last N messages to avoid unbounded growth
    const trimmed = combined.slice(-MAX_HISTORY_MESSAGES)

    await this.client.set(KEYS.history(userId), JSON.stringify(trimmed), "EX", TTL.HISTORY)
  }

  /**
   * Deletes all stored conversation history for a Telegram user.
   *
   * @param userId - Telegram user identifier.
   */
  async clearHistory(userId: string): Promise<void> {
    await this.client.del(KEYS.history(userId))
  }

  /**
   * Looks up an in-progress browser login flow ID for a user to prevent duplicate login prompts.
   *
   * @param userId - Telegram user identifier.
   * @returns Pending `loginId`, or `null` if no login flow is active.
   */
  async getPendingLogin(userId: string): Promise<string | null> {
    return this.client.get(KEYS.pendingLogin(userId))
  }

  /**
   * Marks a browser login flow as in-progress with a 5-minute TTL matching the MCP login window.
   *
   * @param userId - Telegram user identifier.
   * @param loginId - Pending login identifier returned by the MCP server.
   */
  async setPendingLogin(userId: string, loginId: string): Promise<void> {
    await this.client.set(KEYS.pendingLogin(userId), loginId, "EX", TTL.PENDING_LOGIN)
  }

  /**
   * Clears the pending browser login marker once login succeeds, fails, or times out.
   *
   * @param userId - Telegram user identifier.
   */
  async deletePendingLogin(userId: string): Promise<void> {
    await this.client.del(KEYS.pendingLogin(userId))
  }

  /**
   * Atomically increments a 1-second counter to enforce a single message per second per user.
   *
   * @param userId - Telegram user identifier.
   * @returns `true` when the request is within the rate limit; `false` when throttled.
   */
  async checkRateLimit(userId: string): Promise<boolean> {
    const key = KEYS.rateLimit(userId)
    const count = await this.client.incr(key)
    if (count === 1) {
      await this.client.expire(key, TTL.RATE_LIMIT)
    }
    return count <= 1
  }

  /** Verifies Redis server reachability during startup health checks. */
  async ping(): Promise<void> {
    await this.client.ping()
  }

  /** Gracefully closes the underlying Redis connection during process shutdown. */
  async quit(): Promise<void> {
    await this.client.quit()
  }
}

/** Default shared Redis service instance. */
export const redisService: IRedisService = new RedisService()
