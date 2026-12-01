import { prisma } from "@/libs/database.ts"

import { readdirSync } from "node:fs"
import { resolve } from "node:path"

interface IMigrationRecord {
  migration_name: string
  finished_at: Date | null
  rolled_back_at: Date | null
}

/** Check the same database used by the seed before any destructive clear. */
export async function assertSeedSchemaReady(): Promise<void> {
  const migrations = readdirSync(resolve(process.cwd(), "prisma/migrations")).filter((name) =>
    /^\d/.test(name),
  )
  if (migrations.length === 0)
    throw new Error("No local migrations found; database was not cleared.")

  let history: IMigrationRecord[]
  try {
    history = await prisma.$queryRawUnsafe<IMigrationRecord[]>(
      'SELECT migration_name, finished_at, rolled_back_at FROM "_prisma_migrations"',
    )
  } catch (error) {
    throw new Error("Cannot read migration history; database was not cleared.", { cause: error })
  }

  const failed = history.filter((row) => !row.finished_at && !row.rolled_back_at)
  if (failed.length) {
    throw new Error(
      `Unfinished migrations: ${failed.map((row) => row.migration_name).join(", ")}. Database was not cleared.`,
    )
  }
  const applied = new Set(
    history
      .filter((row) => row.finished_at && !row.rolled_back_at)
      .map((row) => row.migration_name),
  )
  const pending = migrations.filter((name) => !applied.has(name))
  if (pending.length) {
    throw new Error(
      `Pending migrations: ${pending.join(", ")}. Apply migrations to the seed database before retrying. Database was not cleared.`,
    )
  }

  try {
    await prisma.$queryRawUnsafe('SELECT "deletedAt" FROM "EmployeeContract" LIMIT 0')
  } catch (error) {
    throw new Error(
      "Cannot read EmployeeContract.deletedAt; database schema may have drifted. Database was not cleared.",
      { cause: error },
    )
  }
}
