import dotenv from "dotenv"
import { fileURLToPath } from "node:url"

/**
 * Loads the shared monorepo root `.env` relative to this module so STDIO clients
 * launched from an external cwd still resolve repository environment variables.
 */
dotenv.config({
  path: [
    fileURLToPath(new URL("../../../.env", import.meta.url)),
    fileURLToPath(new URL("../../.env", import.meta.url)),
    ".env",
    "../.env",
  ],
  quiet: true,
})
