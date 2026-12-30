/** Metadata describing a single physical or virtual Prisma model column. */
export interface IColumnDef {
  name: string
  type: string
  isArray: boolean
  isOptional: boolean
  isPk: boolean
  isUnique: boolean
  defaultValue: string | null
  isFk: boolean
  fkTargetTable: string | null
  fkTargetField: string | null
  isEnum: boolean
  isPrismaVirtual?: boolean
  description: string
  rawAttributes: string
  relationName?: string | null
}

/** Metadata describing a database index or key constraint (Primary, Unique, or Standard). */
export interface ITableIndexDef {
  name: string
  columns: string[]
  isUnique: boolean
  isPrimary: boolean
}

/** Outgoing foreign-key reference from the current table to a referenced target table. */
export interface IOutgoingRelation {
  sourceColumn: string
  targetTable: string
  targetColumn: string
  relationName: string | null
}

/** Incoming foreign-key reference from another table pointing to the current table. */
export interface IIncomingRelation {
  sourceTable: string
  sourceColumn: string
  targetColumn: string
  relationName: string | null
}

/** Complete schema metadata definition for a single Prisma model and its physical SQL table. */
export interface ITableDef {
  name: string
  dbName: string
  module: string
  description: string
  columns: IColumnDef[]
  indexes?: ITableIndexDef[]
  outgoingRelations: IOutgoingRelation[]
  incomingRelations: IIncomingRelation[]
}

/** Grouping metadata for a business subsystem in the interactive schema reference. */
export interface IModuleDef {
  id: string
  name: string
  color: string
  icon: string
  description: string
  tableCount: number
  tables: string[]
}

/** Metadata for a Prisma enum type and its allowed values. */
export interface IEnumDef {
  name: string
  values: string[]
  description: string
}

/** Full runtime schema dictionary combining summary statistics, modules, tables, and enums. */
export interface IDbSchemaData {
  metadata: {
    generatedAt: string
    schemaEngine: string
    sourceFile: string
    totalTables: number
    totalEnums: number
    totalColumns: number
    totalRelations: number
    version: string
  }
  modules: IModuleDef[]
  tables: Record<string, ITableDef>
  enums: Record<string, IEnumDef>
}

/** Compact summary JSON shape generated from `backend/prisma/schema.prisma` for initial catalog loads. */
export interface IDbSchemaSummary {
  metadata: IDbSchemaData["metadata"]
  modules: IModuleDef[]
  tables: {
    name: string
    dbName: string
    module: string
    description: string
    columnCount: number
    indexCount?: number
    outgoingRelationCount: number
    incomingRelationCount: number
  }[]
  enums: Record<string, IEnumDef>
}

/** Semantic Tailwind utility classes applied to badges, borders, and ERD cards per business module. */
export interface IModuleTheme {
  badge: string
  border: string
  bgLight: string
  text: string
  dot: string
}
