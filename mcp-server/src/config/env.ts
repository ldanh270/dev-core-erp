import dotenv from "dotenv"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const MAX_ENV_SEARCH_DEPTH = 4

/**
 * Walks up from this module directory to locate the shared monorepo root `.env`.
 * Ensures STDIO clients launched from an external cwd still load the repository `.env`.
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

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const envPath = resolveEnvFilePath(currentDir) ?? resolveEnvFilePath(process.cwd())
if (envPath) {
  dotenv.config({ path: envPath, quiet: true })
}
