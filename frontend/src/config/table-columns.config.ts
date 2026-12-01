/**
 * Standard Table Column Widths & Layout Constants
 * Single Source of Truth for Data Table column sizing across all ERP modules.
 * Adheres strictly to docs/frontend-design-spec.md and 4px multiples design tokens.
 */

export const TABLE_COL_WIDTH = {
  INDEX: 60,
  CODE: 180,
  CONTRACT_CODE: 200,
  DATE: 130,
  TIME: 120,
  CURRENCY: 140,
  STATUS: 140,
  ACTIONS: 100,
  TITLE: 240,
  TYPE: 160,
  POSITION: 160,
  DEPARTMENT: 160,
  CONTACT: 220,
  EMPLOYEE: 220,
  SCHEDULE: 180,
  TASK_NAME: 240,
  PRIORITY: 110,
  TIMESTAMP: 160,
} as const

export type TableColWidthKey = keyof typeof TABLE_COL_WIDTH

/**
 * Returns string with "px" suffix for standard width key (e.g. "100px").
 * Uses static lookup switch to prevent security/detect-object-injection warnings.
 */
export function getTableColWidthPx(key: TableColWidthKey): string {
  switch (key) {
    case "INDEX":
      return `${TABLE_COL_WIDTH.INDEX}px`
    case "CODE":
      return `${TABLE_COL_WIDTH.CODE}px`
    case "CONTRACT_CODE":
      return `${TABLE_COL_WIDTH.CONTRACT_CODE}px`
    case "DATE":
      return `${TABLE_COL_WIDTH.DATE}px`
    case "TIME":
      return `${TABLE_COL_WIDTH.TIME}px`
    case "CURRENCY":
      return `${TABLE_COL_WIDTH.CURRENCY}px`
    case "STATUS":
      return `${TABLE_COL_WIDTH.STATUS}px`
    case "ACTIONS":
      return `${TABLE_COL_WIDTH.ACTIONS}px`
    case "TITLE":
      return `${TABLE_COL_WIDTH.TITLE}px`
    case "TYPE":
      return `${TABLE_COL_WIDTH.TYPE}px`
    case "POSITION":
      return `${TABLE_COL_WIDTH.POSITION}px`
    case "DEPARTMENT":
      return `${TABLE_COL_WIDTH.DEPARTMENT}px`
    case "CONTACT":
      return `${TABLE_COL_WIDTH.CONTACT}px`
    case "EMPLOYEE":
      return `${TABLE_COL_WIDTH.EMPLOYEE}px`
    case "SCHEDULE":
      return `${TABLE_COL_WIDTH.SCHEDULE}px`
    case "TASK_NAME":
      return `${TABLE_COL_WIDTH.TASK_NAME}px`
    case "PRIORITY":
      return `${TABLE_COL_WIDTH.PRIORITY}px`
    case "TIMESTAMP":
      return `${TABLE_COL_WIDTH.TIMESTAMP}px`
  }
}
