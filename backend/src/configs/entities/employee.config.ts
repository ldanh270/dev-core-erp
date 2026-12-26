/** Application role names stored in AppRole.name. */
export const APP_ROLE = {
  ADMIN: "admin",
} as const

/** Prefix and zero-padding configuration for sequential employee codes (e.g. Emp0001). */
export const EMPLOYEE_CODE_CONFIG = {
  PREFIX: "Emp",
  PAD_LENGTH: 4,
  REGEX: /^[A-Za-z0-9_-]{3,32}$/,
} as const

/** Maximum traversal depth when detecting direct-manager hierarchy cycles. */
export const MAX_MANAGER_HIERARCHY_DEPTH = 15 as const

export const EMPLOYEE_STATUS = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
  ON_LEAVE: "ON_LEAVE",
  TERMINATED: "TERMINATED",
} as const

export const EMPLOYEE_TYPES = ["FULL_TIME", "PART_TIME", "CONTRACTOR", "INTERN"] as const
export type IEmployeeType = (typeof EMPLOYEE_TYPES)[number]

export const WORK_SCHEDULE_TYPES = ["FULL_TIME", "PART_TIME"] as const
export type IWorkScheduleType = (typeof WORK_SCHEDULE_TYPES)[number]

/** Employment category options shown in HR forms (excludes legacy part_time). */
export const EMPLOYMENT_CATEGORY_TYPES = ["FULL_TIME", "CONTRACTOR", "INTERN"] as const
export type IEmploymentCategoryType = (typeof EMPLOYMENT_CATEGORY_TYPES)[number]

/**
 * Contract type keys — values must match Prisma EmployeeType exactly.
 * PART_TIME (legacy): kept for DB enum; use workScheduleType for schedule logic.
 */
export const EMPLOYEE_TYPE = {
  FULL_TIME: "FULL_TIME",
  PART_TIME: "PART_TIME",
  CONTRACTOR: "CONTRACTOR",
  INTERN: "INTERN",
} as const

export const WORK_SCHEDULE_TYPE = {
  FULL_TIME: "FULL_TIME",
  PART_TIME: "PART_TIME",
} as const

/** Stable position codes used for cross-module employee lookup. */
export const EMPLOYEE_POSITION_CODE = {
  TESTER: "tester",
} as const

/** Schedule hours drive attendance/payroll branching — independent of employment category (employeeType). */

export const EMPLOYEE_STATUSES = [
  EMPLOYEE_STATUS.ACTIVE,
  EMPLOYEE_STATUS.INACTIVE,
  EMPLOYEE_STATUS.ON_LEAVE,
  EMPLOYEE_STATUS.TERMINATED,
] as const
export type IEmployeeStatus = (typeof EMPLOYEE_STATUSES)[number]

export const GM_SCOPES = ["all", "department", "region"] as const
