/** Canonical RBAC role identifiers mirrored from the DevCore ERP backend. */
export const ROLE = {
  ADMIN: "admin",
  HR_MANAGER: "hr_manager",
  GENERAL_MANAGER: "general_manager",
  TEAM_LEADER: "team_leader",
  EMPLOYEE: "employee",
} as const

/** Lifecycle statuses for an employee record across directory and HR workflows. */
export const EMPLOYEE_STATUS = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
  ON_LEAVE: "ON_LEAVE",
  TERMINATED: "TERMINATED",
} as const

/** Allowed employment contract classification codes. */
export const EMPLOYEE_TYPES = ["FULL_TIME", "PART_TIME", "CONTRACTOR", "INTERN"] as const

/** Union type of valid employment contract classifications. */
export type IEmployeeType = (typeof EMPLOYEE_TYPES)[number]

/** Allowed employee lifecycle statuses for Zod schema validation. */
export const EMPLOYEE_STATUSES = [
  EMPLOYEE_STATUS.ACTIVE,
  EMPLOYEE_STATUS.INACTIVE,
  EMPLOYEE_STATUS.ON_LEAVE,
  EMPLOYEE_STATUS.TERMINATED,
] as const

/** Union type of valid employee lifecycle statuses. */
export type IEmployeeStatus = (typeof EMPLOYEE_STATUSES)[number]

/** Ordered tuple of all assignable employee role codes. */
export const EMPLOYEE_ROLES = [
  ROLE.EMPLOYEE,
  ROLE.TEAM_LEADER,
  ROLE.HR_MANAGER,
  ROLE.GENERAL_MANAGER,
  ROLE.ADMIN,
] as const

/** Allowed visibility scopes for General Manager access rules. */
export const GM_SCOPES = ["all", "department", "region"] as const

/** Union type of valid General Manager visibility scopes. */
export type IGMScope = (typeof GM_SCOPES)[number]
