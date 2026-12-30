import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js"

import { env } from "../config/env.js"

// Types

/** Raw tool definition as returned by MCP SDK */
export interface IMcpToolDefinition {
  name: string
  description?: string
  inputSchema: {
    type: "object"
    properties?: Record<string, unknown>
    required?: string[]
  }
}

/** @deprecated Use `IMcpToolDefinition`. */
export type McpToolDefinition = IMcpToolDefinition

/** Result of a login_start tool call */
export interface ILoginStartResult {
  loginId: string
  loginUrl: string
}

/** Result of a login_status tool call */
export interface ILoginStatusResult {
  status: "pending" | "completed" | "failed"
  sessionId?: string
  error?: string
}

/** Generic tool call result */
export type ToolCallResult<T = unknown> =
  | { success: true; data: T }
  | { success: false; error: string; code: "UNAUTHORIZED" | "VALIDATION_ERROR" | "UNKNOWN" }

/** Contract for communicating with the DevCore ERP MCP server over SSE. */
export interface IMcpService {
  /** Returns available MCP tool definitions, serving from an in-memory TTL cache when warm. */
  getTools(): Promise<IMcpToolDefinition[]>

  /** Executes an MCP tool and automatically injects `sessionId` unless the tool is session-exempt. */
  callTool(
    name: string,
    args: Record<string, unknown>,
    sessionId: string,
  ): Promise<ToolCallResult>

  /** Initiates a browser-based login session and returns the polling ID and redirect URL. */
  startLogin(): Promise<ToolCallResult<ILoginStartResult>>

  /** Polls a pending browser login flow for completion, failure, or remaining pending state. */
  pollLoginStatus(loginId: string): Promise<ToolCallResult<ILoginStatusResult>>
}

// Tools that do NOT require a sessionId (auth flow tools)
const SESSION_EXEMPT_TOOLS = new Set(["login_start", "login_status"])

// Tool cache TTL in milliseconds
const TOOLS_CACHE_TTL_MS = 5 * 60 * 1000 // 5 minutes

/**
 * Opens an ephemeral SSE MCP client connection, runs the supplied operation, and always closes it.
 *
 * Avoids holding long-lived per-user SSE sockets open across idle Telegram conversations.
 *
 * @param operation - Callback receiving the connected MCP SDK client.
 * @returns Resolved output of `operation`.
 */
const withMcpClient = async <T>(
  operation: (client: Client) => Promise<T>,
): Promise<T> => {
  const transport = new SSEClientTransport(new URL(env.MCP_SSE_URL))
  const client = new Client(
    { name: "devcore-agent-gateway", version: "1.0.0" },
    { capabilities: {} },
  )

  try {
    await client.connect(transport)
    return await operation(client)
  } finally {
    await client.close()
  }
}

/**
 * SSE-backed MCP client adapter implementing `IMcpService` with cached tool discovery and error classification.
 *
 * @pattern Adapter
 * @layer Service
 */
export class McpService implements IMcpService {
  private cachedTools: IMcpToolDefinition[] | null = null
  private toolsCachedAt = 0

  /**
   * Lists MCP tools exposed by the server, refreshing the cache once `TOOLS_CACHE_TTL_MS` elapses.
   *
   * @returns Array of MCP tool definitions with JSON Schema input contracts.
   */
  async getTools(): Promise<IMcpToolDefinition[]> {
    const now = Date.now()
    if (this.cachedTools && now - this.toolsCachedAt < TOOLS_CACHE_TTL_MS) {
      return this.cachedTools
    }

    const result = await withMcpClient(async (client) => {
      const { tools } = await client.listTools()
      return tools
    })

    this.cachedTools = result as IMcpToolDefinition[]
    this.toolsCachedAt = Date.now()
    return this.cachedTools
  }

  /**
   * Invokes a named MCP tool over a fresh SSE session, parsing JSON text payloads and normalizing failures.
   *
   * @param name - Registered MCP tool name.
   * @param args - Tool arguments excluding `sessionId` for authenticated tools.
   * @param sessionId - Active MCP session identifier injected automatically when required.
   * @returns Discriminated success payload or classified error result.
   */
  async callTool(
    name: string,
    args: Record<string, unknown>,
    sessionId: string,
  ): Promise<ToolCallResult> {
    // Auto-inject sessionId for tools that require it
    const finalArgs =
      SESSION_EXEMPT_TOOLS.has(name) ? args : { ...args, sessionId }

    try {
      const result = await withMcpClient(async (client) => {
        return client.callTool({ name, arguments: finalArgs })
      })

      // MCP SDK returns { content: [...] }
      const content = (result as { content: Array<{ type: string; text?: string }> }).content
      const textContent = content.find((c) => c.type === "text")

      if (!textContent?.text) {
        return { success: true, data: result }
      }

      // Parse the JSON response from MCP tool
      const parsed = JSON.parse(textContent.text) as Record<string, unknown>
      return { success: true, data: parsed }
    } catch (err: unknown) {
      return this.classifyError(err)
    }
  }

  /**
   * Triggers `login_start` on the MCP server to obtain a browser authentication URL and polling token.
   *
   * @returns Login flow metadata on success, or an error result if the payload is malformed.
   */
  async startLogin(): Promise<ToolCallResult<ILoginStartResult>> {
    const result = await this.callTool("login_start", {}, "")
    if (!result.success) return result

    const data = result.data as Record<string, unknown>
    const innerData = (data?.data ?? data) as Record<string, unknown>

    if (!innerData.loginId || !innerData.loginUrl) {
      return { success: false, error: "MCP did not return loginId/loginUrl", code: "UNKNOWN" }
    }

    return {
      success: true,
      data: {
        loginId: innerData.loginId as string,
        loginUrl: innerData.loginUrl as string,
      },
    }
  }

  /**
   * Queries `login_status` for an in-flight browser authentication flow.
   *
   * @param loginId - Identifier returned by `startLogin`.
   * @returns Current login state (`pending`, `completed`, or `failed`) with optional `sessionId`.
   */
  async pollLoginStatus(loginId: string): Promise<ToolCallResult<ILoginStatusResult>> {
    const result = await this.callTool("login_status", { loginId }, "")
    if (!result.success) return result

    const data = result.data as Record<string, unknown>
    const innerData = (data?.data ?? data) as Record<string, unknown>

    return {
      success: true,
      data: {
        status: (innerData.status ?? "pending") as ILoginStatusResult["status"],
        ...(innerData.sessionId !== undefined && { sessionId: innerData.sessionId as string }),
        ...(innerData.error !== undefined && { error: innerData.error as string }),
      },
    }
  }

  /**
   * Maps raw MCP transport or tool exceptions into stable gateway error codes for caller branching.
   *
   * @param err - Caught unknown exception from the MCP SDK call.
   * @returns Failed `ToolCallResult` tagged as `UNAUTHORIZED`, `VALIDATION_ERROR`, or `UNKNOWN`.
   */
  private classifyError(err: unknown): ToolCallResult {
    const message = err instanceof Error ? err.message : String(err)
    const lower = message.toLowerCase()

    if (lower.includes("unauthorized") || lower.includes("invalid or expired session")) {
      return { success: false, error: message, code: "UNAUTHORIZED" }
    }

    if (lower.includes("validation") || lower.includes("bad request")) {
      return { success: false, error: message, code: "VALIDATION_ERROR" }
    }

    return { success: false, error: message, code: "UNKNOWN" }
  }
}

/** Default shared MCP client service instance. */
export const mcpService: IMcpService = new McpService()
