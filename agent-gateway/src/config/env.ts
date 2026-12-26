import dotenv from "dotenv"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { z } from "zod"

const MAX_ENV_SEARCH_DEPTH = 4

function resolveEnvFilePath(startDir: string): string | undefined {
  let currentDir = startDir
  for (let depth = 0; depth <= MAX_ENV_SEARCH_DEPTH; depth += 1) {
    const candidate = path.join(currentDir, ".env")
    if (fs.existsSync(candidate)) {
      return candidate
    }
    const parentDir = path.dirname(currentDir)
    if (parentDir === currentDir) break
    currentDir = parentDir
  }
  return undefined
}

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const envPath = resolveEnvFilePath(currentDir) ?? resolveEnvFilePath(process.cwd())
if (envPath) {
  dotenv.config({ path: envPath })
}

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
  console.error("❌ Invalid environment variables:")
  console.error(parsed.error.flatten().fieldErrors)
  process.exit(1)
}

const { GATEWAY_PORT, PORT, ...restEnv } = parsed.data

export const env = {
  ...restEnv,
  PORT: GATEWAY_PORT ?? PORT ?? 3002,
}

export type Env = typeof env
