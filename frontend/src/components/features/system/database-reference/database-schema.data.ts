import schemaSummaryRaw from "@/data/schema-summary.json"

import type { IDbSchemaData, IDbSchemaSummary, ITableDef } from "./database-reference.types"

const schemaSummary: IDbSchemaSummary = schemaSummaryRaw
const tableFiles = import.meta.glob<ITableDef>("@/data/tables/*.json", {
  eager: true,
  import: "default",
})

/** Full list of Prisma table definitions extracted at build time. */
export const DATABASE_ALL_TABLES: ITableDef[] = Object.values(tableFiles)

/** Normalized database schema bundle combining metadata, modules, tables, and enums. */
export const DATABASE_SCHEMA_DATA: IDbSchemaData = {
  metadata: schemaSummary.metadata,
  modules: schemaSummary.modules,
  tables: Object.fromEntries(DATABASE_ALL_TABLES.map((table) => [table.name, table])),
  enums: schemaSummary.enums,
}

/** Page size selector options including the full table catalog view. */
export const DATABASE_PAGE_SIZE_OPTIONS = [10, 20, 50, 100, 210]
