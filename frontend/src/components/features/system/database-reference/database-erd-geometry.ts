import type { IColumnDef, ITableDef } from "./database-reference.types"

/**
 * 2D coordinate in the ERD graph space.
 */
export interface IErdPoint {
  x: number
  y: number
}

/**
 * Positioned ERD table node.
 */
export interface IErdNode {
  table: ITableDef
  position: IErdPoint
}

/**
 * Orthogonal edge connecting a foreign-key column row to its target primary-key column row.
 */
export interface IErdEdge {
  id: string
  sourceTable: string
  targetTable: string
  from: IErdPoint
  to: IErdPoint
  path: string
  highlighted: boolean
  dimmed: boolean
  crossModule: boolean
}

/**
 * Complete computed ERD layout including nodes, orthogonal edges, and bounding dimensions.
 */
export interface IErdLayout {
  nodes: IErdNode[]
  edges: IErdEdge[]
  width: number
  height: number
}

/**
 * Precomputed topological grid layout cached independently of manual node drag overrides.
 */
export interface IBaseErdLayout {
  visibleTables: ITableDef[]
  tableByName: Map<string, ITableDef>
  basePositions: Map<string, IErdPoint>
  heights: Map<string, number>
  baseWidth: number
  baseHeight: number
}

export const ERD_NODE_WIDTH = 280
export const MIN_NODE_HEIGHT = 84
export const DEFAULT_EDGE_ANCHOR_Y = 56
export const FIRST_FIELD_ANCHOR_Y = 56
export const FIELD_ANCHOR_STEP_Y = 24

const NODE_BASE_CHROME_HEIGHT = 52
const NODE_LINKED_ROW_HEIGHT = 24

/**
 * Returns all primary/foreign key and referenced target columns without truncation.
 *
 * @param table - Table definition to extract key columns from.
 * @returns Array of columns with relationship significance.
 */
export function getLinkedColumns(table: ITableDef): IColumnDef[] {
  const incomingTargets = new Set(table.incomingRelations.map((rel) => rel.targetColumn))
  return table.columns.filter(
    (column) => column.isPk || column.isFk || incomingTargets.has(column.name),
  )
}

/**
 * Identifies core/parent tables (referenced by other tables or standalone roots) vs FK child tables.
 *
 * @param table - Table definition to check.
 * @returns True if table is primary or standalone root.
 */
export function isPrimaryErdTable(table: ITableDef): boolean {
  return table.incomingRelations.length > 0 || !table.columns.some((col) => col.isFk)
}

/**
 * Computes exact node height from the full count of displayed linked columns.
 *
 * @param table - Table definition to calculate node card height for.
 * @returns Rendered height in pixels.
 */
export function getNodeHeight(table: ITableDef): number {
  const linkedCount = Math.max(1, getLinkedColumns(table).length)
  return Math.max(MIN_NODE_HEIGHT, NODE_BASE_CHROME_HEIGHT + linkedCount * NODE_LINKED_ROW_HEIGHT)
}
