import { prisma } from "@/libs/database.ts"
import { assertSeedSchemaReady } from "@/scripts/seed-schema-preflight.util.ts"

import { readdirSync } from "node:fs"

jest.mock("node:fs", () => ({ readdirSync: jest.fn() }))
jest.mock("@/libs/database.ts", () => ({ prisma: { $queryRawUnsafe: jest.fn() } }))

const readDirectory = jest.mocked(readdirSync)
const query = jest.mocked(prisma.$queryRawUnsafe)

beforeEach(() => {
  jest.clearAllMocks()
  readDirectory.mockReturnValue(["20261110080448_optimize", "20261110200000_hardening"] as never)
})

it("blocks a fresh seed when a local migration has not been applied", async () => {
  query.mockResolvedValueOnce([
    { migration_name: "20261110080448_optimize", finished_at: new Date(), rolled_back_at: null },
  ])
  await expect(assertSeedSchemaReady()).rejects.toThrow(/20261110200000_hardening/)
  expect(query).toHaveBeenCalledTimes(1)
})

it("blocks a fresh seed when the migration history cannot be read", async () => {
  query.mockRejectedValueOnce(new Error("database unavailable"))
  await expect(assertSeedSchemaReady()).rejects.toThrow(/Cannot read migration history/)
})

it("blocks a fresh seed when a migration previously failed", async () => {
  query.mockResolvedValueOnce([
    { migration_name: "20261110080448_optimize", finished_at: new Date(), rolled_back_at: null },
    { migration_name: "20261110200000_hardening", finished_at: null, rolled_back_at: null },
  ])
  await expect(assertSeedSchemaReady()).rejects.toThrow(/Unfinished migrations/)
})

it("blocks schema drift even when migration history is current", async () => {
  query
    .mockResolvedValueOnce([
      { migration_name: "20261110080448_optimize", finished_at: new Date(), rolled_back_at: null },
      { migration_name: "20261110200000_hardening", finished_at: new Date(), rolled_back_at: null },
    ])
    .mockRejectedValueOnce(new Error("column deletedAt does not exist"))
  await expect(assertSeedSchemaReady()).rejects.toThrow(/deletedAt/)
})

it("allows a fresh seed when migrations and required column exist", async () => {
  query
    .mockResolvedValueOnce([
      { migration_name: "20261110080448_optimize", finished_at: new Date(), rolled_back_at: null },
      { migration_name: "20261110200000_hardening", finished_at: new Date(), rolled_back_at: null },
    ])
    .mockResolvedValueOnce([])
  await expect(assertSeedSchemaReady()).resolves.toBeUndefined()
})
