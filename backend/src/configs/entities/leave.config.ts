import type { EmployeeType } from "@prisma/client"

/** Singleton primary key for company-wide leave policy settings. */
export const LEAVE_POLICY_SETTINGS_ID = "GLOBAL" as const

/** Session granularity for a leave request. */
export const LEAVE_SESSION = {
  FULL_DAY: "FULL_DAY",
  MORNING: "MORNING",
  AFTERNOON: "AFTERNOON",
  CUSTOM: "CUSTOM",
} as const

export const LEAVE_SESSION_VALUES = [
  LEAVE_SESSION.FULL_DAY,
  LEAVE_SESSION.MORNING,
  LEAVE_SESSION.AFTERNOON,
  LEAVE_SESSION.CUSTOM,
] as const

export type ILeaveSession = (typeof LEAVE_SESSION_VALUES)[number]

/** Pagination bounds for HR/Manager company leave balance queries. */
export const LEAVE_BALANCE_PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 50,
  MAX_PAGE_SIZE: 200,
} as const

/** Audit ledger classification for manual HR/Admin leave balance adjustments. */
export const LEAVE_ADJUSTMENT_TYPE = {
  OPENING_BALANCE: "OPENING_BALANCE",
  BONUS: "BONUS",
  COMP_OFF: "COMP_OFF",
  CORRECTION: "CORRECTION",
  ENCASHMENT: "ENCASHMENT",
} as const

export const LEAVE_ADJUSTMENT_TYPE_VALUES = [
  LEAVE_ADJUSTMENT_TYPE.OPENING_BALANCE,
  LEAVE_ADJUSTMENT_TYPE.BONUS,
  LEAVE_ADJUSTMENT_TYPE.COMP_OFF,
  LEAVE_ADJUSTMENT_TYPE.CORRECTION,
  LEAVE_ADJUSTMENT_TYPE.ENCASHMENT,
] as const

export type ILeaveAdjustmentType = (typeof LEAVE_ADJUSTMENT_TYPE_VALUES)[number]

/** Default Vietnamese labor law-aligned leave policy values. */
export const LEAVE_POLICY_DEFAULTS = {
  ANNUAL_QUOTA_DAYS: 12,
  QUOTA_FORMULA:
    "IF(hireDay <= 15, annualBase * (12 - hireMonth + 1) / 12, annualBase * (12 - hireMonth) / 12) + FLOOR(seniorityYears / 5)",
  CARRY_OVER_ENABLED: true,
  MAX_CARRY_OVER_DAYS: 5,
  CARRY_OVER_FORMULA: "MIN(prevRemaining, maxCarryOver)",
  CARRY_OVER_EXPIRY_MONTH: null as number | null,
  ELIGIBLE_EMPLOYEE_TYPES: ["FULL_TIME"] as EmployeeType[],
  ALLOW_BACKDATED_LEAVE: true,
  MAX_BACKDATE_DAYS: 3,
  CUTOFF_MINUTES_BEFORE_SHIFT: 0,
} as const

/** Whitelisted variable names supported in `quotaFormula`. */
export const LEAVE_QUOTA_FORMULA_VARS = [
  "annualBase",
  "hireMonth",
  "hireDay",
  "workedMonthsInYear",
  "seniorityYears",
  "isEligibleType",
] as const

/** Whitelisted variable names supported in `carryOverFormula`. */
export const LEAVE_CARRY_OVER_FORMULA_VARS = [
  "prevRemaining",
  "maxCarryOver",
  "annualBase",
  "seniorityYears",
] as const
