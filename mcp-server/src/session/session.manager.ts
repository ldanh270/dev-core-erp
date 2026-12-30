import { v4 as uuidv4 } from "uuid"

import type { IAuthInfo, ISessionData } from "../types/session.types.js"

/**
 * In-memory registry of authenticated MCP sessions with automatic 8-hour TTL expiration.
 *
 * @layer Infrastructure
 */
export class SessionManager {
  private readonly sessions = new Map<string, ISessionData>()

  // Default session time-to-live (8 hours, matching the refresh token)
  private readonly DEFAULT_TTL = 8 * 60 * 60 * 1000

  /** Schedules an hourly cleanup sweep to evict expired session entries. */
  constructor() {
    setInterval(() => this.cleanup(), 60 * 60 * 1000)
  }

  /**
   * Stores authenticated user credentials and issues a new opaque MCP session identifier.
   *
   * @param authInfo - JWT, role, employee ID, and optional session cookies from DevCore ERP.
   * @returns Newly generated `session-*` identifier.
   */
  public create(authInfo: IAuthInfo): string {
    const sessionId = `session-${uuidv4()}`
    const expiresAt = Date.now() + this.DEFAULT_TTL

    this.sessions.set(sessionId, {
      ...authInfo,
      expiresAt,
    })

    return sessionId
  }

  /**
   * Looks up a session by ID, evicting and returning `undefined` if its TTL has elapsed.
   *
   * @param sessionId - Opaque `session-*` identifier passed by an MCP tool caller.
   * @returns Active `ISessionData`, or `undefined` when missing or expired.
   */
  public get(sessionId: string): ISessionData | undefined {
    const session = this.sessions.get(sessionId)

    // Check if the session has expired
    if (session && session.expiresAt < Date.now()) {
      this.delete(sessionId)
      return undefined
    }

    return session
  }

  /**
   * Immediately revokes a session from the in-memory store (e.g. on logout).
   *
   * @param sessionId - Session identifier to remove.
   */
  public delete(sessionId: string): void {
    this.sessions.delete(sessionId)
  }

  /** Removes all sessions whose `expiresAt` timestamp has passed. */
  private cleanup(): void {
    const now = Date.now()
    for (const [id, session] of this.sessions.entries()) {
      if (session.expiresAt < now) {
        this.sessions.delete(id)
      }
    }
  }
}

/** Shared in-memory session manager instance for the MCP server process. */
export const sessionManager = new SessionManager()
