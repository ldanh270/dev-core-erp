import "@/configs/system/env.ts"

import { z } from "zod"

/** HTTP server listening port from environment with local fallback. */
export const PORT = process.env.BACKEND_PORT || process.env.PORT || 5000
/** Active Node runtime environment string. */
export const ENV_ENVIRONMENT = process.env.NODE_ENV

/** Canonical deployment environment identifiers. */
export const ENVIRONMENT = {
  DEVELOPMENT: "development",
  PRODUCTION: "production",
  TEST: "test",
} as const

/** General API rate-limit window and request ceilings by environment. */
export const RATE_LIMIT = {
  WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  MAX_LIMIT_PROD: 1000,
  MAX_LIMIT_DEV: 100000,
} as const

/** Stricter brute-force protection limits for public authentication endpoints. */
export const AUTH_RATE_LIMIT = {
  WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  MAX_ATTEMPTS_PROD: 20,
  MAX_ATTEMPTS_DEV: 200,
} as const

/** Startup environment schema validating required infrastructure configuration. */
const startupEnvSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  ACCESS_TOKEN_SECRET: z.string().min(1, "ACCESS_TOKEN_SECRET is required"),
  REFRESH_TOKEN_SECRET: z.string().min(1, "REFRESH_TOKEN_SECRET is required"),
  PORT: z.string().regex(/^\d+$/, "PORT must be a valid port number").optional(),
  BACKEND_PORT: z.string().regex(/^\d+$/, "BACKEND_PORT must be a valid port number").optional(),
})

/**
 * Validates critical runtime environment variables at server startup so misconfigured
 * deployments fail fast with clear diagnostics instead of crashing mid-request.
 *
 * @throws {Error} When required environment variables (`DATABASE_URL`, `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`) are missing or invalid.
 */
export function validateStartupEnv(): void {
  const result = startupEnvSchema.safeParse(process.env)
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ")
    throw new Error(`Invalid startup environment configuration: ${details}`)
  }
}
