import dotenv from "dotenv"
import { fileURLToPath } from "node:url"
import { z } from "zod"

import { logger } from "../utils/logger.js"

// Load the shared monorepo root `.env` first, then fall back to package/cwd-relative candidates.
dotenv.config({
  path: [
    fileURLToPath(new URL("../../../.env", import.meta.url)),
    fileURLToPath(new URL("../../.env", import.meta.url)),
    ".env",
    "../.env",
  ],
  quiet: true,
})

const DEFAULT_GATEWAY_PORT = 3002

// Schema
const EnvSchema = z.object({
  // Telegram
  TELEGRAM_BOT_TOKEN: z.string().min(1, "TELEGRAM_BOT_TOKEN is required"),

  // 9Router / LLM
  NINE_ROUTER_BASE_URL: z.string().url("NINE_ROUTER_BASE_URL must be a valid URL"),
  NINE_ROUTER_API_KEY: z.string().min(1, "NINE_ROUTER_API_KEY is required"),
  NINE_ROUTER_MODEL: z.string().default("openai/gpt-4o-mini"),

  // MCP Server
  MCP_SSE_URL: z.string().url("MCP_SSE_URL must be a valid URL"),
  MCP_MESSAGE_URL: z.string().url("MCP_MESSAGE_URL must be a valid URL"),

  // Redis
  REDIS_URL: z.string().min(1, "REDIS_URL is required"),

  // App
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  GATEWAY_PORT: z.coerce.number().int().positive().optional(),
  PORT: z.coerce.number().int().positive().optional(),
  AGENT_TIMEOUT_MS: z.coerce.number().int().positive().default(60_000),
})

// Parse & fail-fast
const parsed = EnvSchema.safeParse(process.env)

if (!parsed.success) {
  logger.error("Env", "Invalid environment variables", undefined, {
    fieldErrors: parsed.error.flatten().fieldErrors,
  })
  process.exit(1)
}

const { GATEWAY_PORT, PORT, ...restEnv } = parsed.data

/** Validated runtime environment configuration for the Agent Gateway service. */
export const env = {
  ...restEnv,
  PORT: GATEWAY_PORT ?? PORT ?? DEFAULT_GATEWAY_PORT,
}

/** Inferred configuration contract derived from the validated gateway environment. */
export type Env = typeof env
