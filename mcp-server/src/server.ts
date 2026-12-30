import "./config/env.js"

import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import express from "express"
import rateLimit from "express-rate-limit"
import path from "path"
import { fileURLToPath } from "url"

import { loginStore } from "./auth/login-store.js"
import { mcpServer, registerTools } from "./mcp.js"
import { authService } from "./services/auth.service.js"
import { sessionManager } from "./session/session.manager.js"
import type { ILoginResponse } from "./types/devcore-api.types.js"
import { logger } from "./utils/logger.js"
import { extractErrorMessage } from "./utils/tool-response.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DEFAULT_MCP_PORT = 3001
const AUTH_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000
const AUTH_RATE_LIMIT_MAX_REQUESTS = 100

/**
 * Extracts a bearer token from DevCore login responses that may use either `token` or `accessToken`
 * at the nested `data` level or top level.
 *
 * @param response - Login response body returned by `AuthService.login`.
 * @returns Bearer JWT string when present, or `undefined` for cookie-only authentication.
 */
const extractAccessToken = (response: ILoginResponse): string | undefined =>
  response.data?.token ?? response.data?.accessToken ?? response.token ?? response.accessToken

// Register all tools before starting the server
registerTools()

/**
 * Mounts rate-limited browser login page and credential submission routes on the `/mcp` router.
 *
 * @param router - Express router mounted under `/mcp`.
 */
const mountAuthRoutes = (router: express.Router): void => {
  // Narrow across the @types/express-serve-static-core v4/v5 mismatch bundled by express-rate-limit.
  const authLimiter = rateLimit({
    windowMs: AUTH_RATE_LIMIT_WINDOW_MS,
    max: AUTH_RATE_LIMIT_MAX_REQUESTS,
  }) as unknown as express.RequestHandler

  // Serve the browser login page
  router.get("/auth/login", authLimiter, (req: express.Request, res: express.Response) => {
    const loginId = typeof req.query.id === "string" ? req.query.id : ""
    if (!loginId || !loginStore.get(loginId)) {
      res.status(400).send("Invalid or expired login ID. Please try again from the AI assistant.")
      return
    }
    res.sendFile(path.join(__dirname, "auth", "login-page.html"))
  })

  // Handle login form submission and exchange credentials for an MCP session
  router.post(
    "/auth/submit",
    authLimiter,
    express.json(),
    async (req: express.Request, res: express.Response) => {
      const body = (req.body ?? {}) as Record<string, unknown>
      const loginId = typeof body.loginId === "string" ? body.loginId : ""
      const username = typeof body.username === "string" ? body.username : ""
      const password = typeof body.password === "string" ? body.password : ""

      if (!loginId || !username || !password) {
        res.status(400).json({ error: "Missing required fields" })
        return
      }

      const loginReq = loginStore.get(loginId)
      if (!loginReq) {
        res.status(400).json({ error: "Login request expired or invalid. Please try again." })
        return
      }

      try {
        const { data, cookies } = await authService.login({ username, password })
        logger.debug("DevCore API login response received", {
          status: data.status,
          employeeId: data.data?.employee?.id,
        })

        const token = extractAccessToken(data)

        if (!token && (!cookies || cookies.length === 0)) {
          logger.error("Token and cookies are missing in the DevCore API response")
        }

        const sessionId = sessionManager.create({
          jwt: token ?? "",
          role: data.data?.employee?.role || "unknown",
          employeeId: data.data?.employee?.id || "unknown",
          cookies,
        })

        loginStore.setCompleted(loginId, sessionId)

        res.json({ success: true })
      } catch (error: unknown) {
        const message = extractErrorMessage(error)
        logger.error("Login failed", { username, error: message })
        loginStore.setFailed(loginId, message)
        res.status(401).json({ error: "Invalid credentials or server error" })
      }
    },
  )
}

/**
 * Starts the HTTP/SSE MCP server exposing `/health`, `/mcp/sse`, `/mcp/message`, and `/mcp/auth/*`.
 */
const startSSEServer = (): void => {
  const app = express()
  const port = process.env.MCP_PORT || process.env.PORT || DEFAULT_MCP_PORT

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "devcore-mcp" })
  })

  // Build a sub-router exposing all HTTP routes under /mcp for reverse proxies and ngrok.
  const apiRouter = express.Router()

  let transport: SSEServerTransport | null = null

  apiRouter.get("/sse", async (req, res) => {
    const clientIp = req.headers["x-forwarded-for"] ?? req.socket.remoteAddress ?? "unknown"
    logger.info("SSE connection request", { clientIp })

    // Close the existing transport before creating a new one because McpServer is a singleton.
    if (transport) {
      logger.warn("Previous SSE transport still active; closing before reconnecting")
      const oldTransport = transport
      transport = null
      await oldTransport.close()
    }

    const activeTransport = new SSEServerTransport("/mcp/message", res)
    try {
      transport = activeTransport
      await mcpServer.server.connect(activeTransport)
      logger.success("SSE transport connected successfully")
    } catch (err: unknown) {
      if (transport === activeTransport) {
        transport = null
      }
      logger.error("Failed to connect SSE transport", err)
      return
    }

    // Clean up on disconnect without clobbering a newer transport that already replaced this one.
    req.on("close", () => {
      if (transport === activeTransport) {
        logger.info("SSE client disconnected; cleaning up transport")
        transport = null
        void activeTransport.close()
      }
    })
  })

  apiRouter.post("/message", async (req, res) => {
    if (!transport) {
      logger.warn("POST /message received without an active SSE transport")
      res.status(400).json({ error: "SSE connection not established" })
      return
    }
    logger.debug("POST /message received")
    await transport.handlePostMessage(req, res)
  })

  mountAuthRoutes(apiRouter)

  app.use("/mcp", apiRouter)

  app.listen(port, () => {
    logger.info("DevCore ERP MCP Server running", {
      port,
      sseEndpoint: `http://localhost:${port}/mcp/sse`,
      messageEndpoint: `http://localhost:${port}/mcp/message`,
    })
  })
}

/**
 * Starts the MCP server over STDIO JSON-RPC while serving browser authentication routes over HTTP.
 */
const startStdioServer = async (): Promise<void> => {
  const app = express()
  const port = process.env.MCP_PORT || process.env.PORT || DEFAULT_MCP_PORT

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "devcore-mcp" })
  })

  const apiRouter = express.Router()
  mountAuthRoutes(apiRouter)
  app.use("/mcp", apiRouter)

  app.listen(port, () => {
    logger.info("Browser auth routes running in STDIO mode", {
      port,
      loginEndpoint: `http://localhost:${port}/mcp/auth/login`,
    })
  })

  const transport = new StdioServerTransport()
  await mcpServer.server.connect(transport)
  // Structured logger writes exclusively to stderr so STDIO JSON-RPC on stdout stays clean.
  logger.info("DevCore ERP MCP Server running in STDIO mode")
}

// Check if running in STDIO mode
if (process.argv.includes("--stdio")) {
  startStdioServer().catch((err: unknown) => logger.error("STDIO server crashed", err))
} else {
  startSSEServer()
}
