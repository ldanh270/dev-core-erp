import express from "express"

import { createBot } from "./bot/index.js"
import { env } from "./config/env.js"
import { LlmService } from "./services/llm.service.js"
import { McpService, type IMcpService } from "./services/mcp.service.js"
import { RedisService } from "./services/redis.service.js"
import { logger } from "./utils/logger.js"

const MCP_CONNECTION_MAX_ATTEMPTS = 20
const MCP_CONNECTION_RETRY_DELAY_MS = 1_000

/**
 * Retries MCP server tool discovery during startup until the server responds or attempts exhaust.
 *
 * @param mcp - MCP client service used to probe readiness.
 * @throws {Error} Re-throws the final connection error after all retry attempts fail.
 */
const waitForMcpServer = async (mcp: IMcpService): Promise<void> => {
  for (let attempt = 1; attempt <= MCP_CONNECTION_MAX_ATTEMPTS; attempt += 1) {
    try {
      const tools = await mcp.getTools()
      logger.info("App", "MCP Server connected", { toolCount: tools.length })
      return
    } catch (err) {
      if (attempt === MCP_CONNECTION_MAX_ATTEMPTS) {
        throw err
      }

      logger.info("App", "Waiting for MCP Server", {
        attempt,
        maxAttempts: MCP_CONNECTION_MAX_ATTEMPTS,
      })
      await new Promise((resolve) => setTimeout(resolve, MCP_CONNECTION_RETRY_DELAY_MS))
    }
  }
}

/**
 * Composition root for the DevCore ERP Agent Gateway.
 * Wires infrastructure services, verifies connectivity, starts health checks, and launches the bot.
 */
async function main(): Promise<void> {
  logger.info("App", "Starting DevCore ERP Agent Gateway", { env: env.NODE_ENV })

  const redisService = new RedisService(logger)
  const mcpService = new McpService()
  const llmService = new LlmService()

  try {
    await redisService.ping()
    logger.info("App", "Redis connected")
  } catch (err) {
    logger.error("App", "Redis connection failed", err)
    process.exit(1)
  }

  try {
    await waitForMcpServer(mcpService)
  } catch (err) {
    logger.error("App", "MCP Server connection failed", err, {
      hint: "Ensure MCP_SSE_URL is correct and mcp-server is running.",
    })
    process.exit(1)
  }

  const bot = createBot({ redisService, mcpService, llmService, logger })

  const app = express()
  app.get("/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "devcore-agent-gateway",
      timestamp: new Date().toISOString(),
    })
  })
  app.listen(env.PORT, () => {
    logger.info("App", "Health check server running", { port: env.PORT })
  })

  void bot
    .launch(
      {
        allowedUpdates: ["message", "callback_query"],
      },
      () => {
        logger.info("App", "Telegram bot is running (long polling)")
      },
    )
    .catch((err: unknown) => {
      logger.error("App", "Telegram bot failed", err)
      process.exit(1)
    })

  const shutdown = async (signal: string): Promise<void> => {
    logger.info("App", "Shutting down gracefully", { signal })
    bot.stop(signal)
    await redisService.quit()
    process.exit(0)
  }

  process.once("SIGINT", () => void shutdown("SIGINT"))
  process.once("SIGTERM", () => void shutdown("SIGTERM"))
}

main().catch((err) => {
  logger.error("App", "Fatal startup error", err)
  process.exit(1)
})
