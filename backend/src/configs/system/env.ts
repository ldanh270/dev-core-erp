import dotenv from "dotenv"
import fs from "node:fs"
import path from "node:path"

const MAX_ENV_SEARCH_DEPTH = 4

/**
 * Walks up from the working directory to locate the shared monorepo root `.env`.
 * Works across tsx/Bun ESM, Jest CommonJS, Prisma scripts, and standalone containers.
 */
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

const envPath = resolveEnvFilePath(process.cwd())
if (envPath) {
  dotenv.config({ path: envPath })
}
