import { CONNECTION_STRING, DB_POOL_CONFIG } from "@/configs/system/db.config.ts"
import { ENVIRONMENT, ENV_ENVIRONMENT } from "@/configs/system/server.config.ts"
import { logger } from "@/utils/logger.util.ts"

import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "@prisma/client"
import { Pool } from "pg"

const globalForPrisma = global as unknown as { prisma: PrismaClient; pgPool?: Pool }

/**
 * Creates and configures a new PrismaClient instance.
 * @returns A new PrismaClient instance configured with a PostgreSQL adapter.
 */
function createPrismaClient() {
  const isProduction = ENV_ENVIRONMENT === ENVIRONMENT.PRODUCTION
  let cleanConnectionString = CONNECTION_STRING
  let hasSSL = isProduction

  if (CONNECTION_STRING) {
    try {
      const url = new URL(CONNECTION_STRING)
      const sslMode = url.searchParams.get("sslmode")
      if (sslMode === "require" || sslMode === "prefer" || sslMode === "allow") {
        hasSSL = true
        url.searchParams.delete("sslmode")
        cleanConnectionString = url.toString()
      }
    } catch (e) {
      hasSSL =
        CONNECTION_STRING.includes("sslmode=require") ||
        CONNECTION_STRING.includes("sslmode=prefer")
      if (hasSSL) {
        cleanConnectionString = CONNECTION_STRING.replace(/[?&]sslmode=[^&]*/g, "")
      }
    }
  }

  const pool = new Pool({
    connectionString: cleanConnectionString,
    max: DB_POOL_CONFIG.MAX,
    idleTimeoutMillis: DB_POOL_CONFIG.IDLE_TIMEOUT_MS,
    connectionTimeoutMillis: DB_POOL_CONFIG.CONNECTION_TIMEOUT_MS,
    statement_timeout: DB_POOL_CONFIG.STATEMENT_TIMEOUT_MS,
    ssl: hasSSL ? { rejectUnauthorized: false } : undefined,
  })
  globalForPrisma.pgPool = pool
  const adapter = new PrismaPg(pool)
  return new PrismaClient({ adapter })
}

if (globalForPrisma.prisma && !("weeklyScheduleSettings" in globalForPrisma.prisma)) {
  globalForPrisma.prisma = undefined as unknown as PrismaClient
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (ENV_ENVIRONMENT !== ENVIRONMENT.PRODUCTION) {
  globalForPrisma.prisma = prisma
}

/**
 * Establishes a connection to the PostgreSQL database using Prisma.
 * Exits the process with non-zero code if initial connectivity fails.
 */
export const connectDB = async (): Promise<void> => {
  try {
    await prisma.$connect()
    logger.info("Connected to PostgreSQL database via Prisma")
  } catch (error) {
    logger.error("Failed to connect to PostgreSQL database", error)
    process.exit(1)
  }
}

/**
 * Verifies live PostgreSQL connectivity for readiness probes (`/ready`).
 *
 * @returns `true` when `SELECT 1` succeeds; `false` when the database is unreachable.
 */
export const checkDatabaseHealth = async (): Promise<boolean> => {
  try {
    await prisma.$queryRaw`SELECT 1`
    return true
  } catch {
    return false
  }
}

/**
 * Cleanly disconnects Prisma and drains the underlying `pg` connection pool during graceful shutdown.
 */
export const disconnectDB = async (): Promise<void> => {
  await prisma.$disconnect()
  if (globalForPrisma.pgPool) {
    await globalForPrisma.pgPool.end()
  }
}
