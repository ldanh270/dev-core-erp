import dotenv from "dotenv"

/**
 * Loads the shared monorepo root `.env` across tsx/Bun ESM, Jest CommonJS,
 * Prisma scripts, and standalone containers without dynamic path construction.
 */
dotenv.config({
  path: [".env", "../.env", "../../.env", "../../../.env", "../../../../.env"],
  quiet: true,
})
