import { v4 as uuidv4 } from "uuid"

/** Lifecycle status of an interactive browser-based MCP login request. */
export type LoginStatus = "pending" | "completed" | "failed"

/** In-memory state record tracked while a user completes browser authentication. */
export interface ILoginRequest {
  id: string
  status: LoginStatus
  sessionId?: string
  error?: string
  expiresAt: number
}

/**
 * Ephemeral in-memory store coordinating browser login handoffs between `login_start`,
 * `POST /mcp/auth/submit`, and `login_status` polling.
 *
 * @layer Infrastructure
 */
class LoginStore {
  private readonly requests = new Map<string, ILoginRequest>()
  private readonly TTL = 5 * 60 * 1000 // 5 minutes

  /** Starts a periodic sweep every 60 seconds to evict expired login handoff records. */
  constructor() {
    setInterval(() => this.cleanup(), 60 * 1000)
  }

  /**
   * Allocates a new pending login request valid for 5 minutes.
   *
   * @returns Unique `login-*` identifier to embed in the browser authentication URL.
   */
  public create(): string {
    const id = `login-${uuidv4()}`
    this.requests.set(id, {
      id,
      status: "pending",
      expiresAt: Date.now() + this.TTL,
    })
    return id
  }

  /**
   * Retrieves an active login request, deleting and returning `undefined` if expired.
   *
   * @param id - Login flow identifier created by `create`.
   * @returns Active `ILoginRequest`, or `undefined` when missing or expired.
   */
  public get(id: string): ILoginRequest | undefined {
    const req = this.requests.get(id)
    if (req && req.expiresAt < Date.now()) {
      this.requests.delete(id)
      return undefined
    }
    return req
  }

  /**
   * Transitions an active login request to `completed` and attaches the issued MCP session ID.
   *
   * @param id - Pending login flow identifier.
   * @param sessionId - Session identifier created by `SessionManager.create`.
   */
  public setCompleted(id: string, sessionId: string): void {
    const req = this.get(id)
    if (req) {
      req.status = "completed"
      req.sessionId = sessionId
      this.requests.set(id, req)
    }
  }

  /**
   * Transitions an active login request to `failed` with a safe failure reason for polling clients.
   *
   * @param id - Pending login flow identifier.
   * @param error - Failure description returned to `login_status` callers.
   */
  public setFailed(id: string, error: string): void {
    const req = this.get(id)
    if (req) {
      req.status = "failed"
      req.error = error
      this.requests.set(id, req)
    }
  }

  /** Evicts all login requests whose `expiresAt` timestamp is in the past. */
  private cleanup(): void {
    const now = Date.now()
    for (const [id, req] of this.requests.entries()) {
      if (req.expiresAt < now) {
        this.requests.delete(id)
      }
    }
  }
}

/** Shared in-memory login handoff store for the MCP server process. */
export const loginStore = new LoginStore()
