/** Allowed salary component classifications used in payroll formula validation. */
export const SALARY_COMPONENT_TYPES = ["ADDITION", "DEDUCTION", "INFO"] as const

/** Union type of valid salary component classifications. */
export type SalaryComponentType = (typeof SALARY_COMPONENT_TYPES)[number]

/** Key-value map of salary component classifications. */
export const COMPONENT_TYPE = {
  ADDITION: "ADDITION",
  DEDUCTION: "DEDUCTION",
  INFO: "INFO",
} as const

/** Workflow lifecycle statuses for a monthly payroll run. */
export const PAYROLL_STATUS = {
  DRAFT: "DRAFT",
  PENDING_APPROVAL: "PENDING_APPROVAL",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  PAID: "PAID",
} as const

/** Allowed payroll run statuses for schema validation. */
export const PAYROLL_STATUSES = [
  PAYROLL_STATUS.DRAFT,
  PAYROLL_STATUS.PENDING_APPROVAL,
  PAYROLL_STATUS.APPROVED,
  PAYROLL_STATUS.REJECTED,
  PAYROLL_STATUS.PAID,
] as const

/** Union type of valid payroll run statuses. */
export type PayrollStatusType = (typeof PAYROLL_STATUSES)[number]

/** Built-in context variable identifiers exposed to HyperFormula salary calculations. */
export const FORMULA_CONTEXT_VARS = [
  "baseSalary",
  "mealAllowance",
  "transportAllowance",
  "housingAllowance",
  "phoneAllowance",
  "responsibilityAllowance",
  "seniorityAllowance",
  "standardDays",
  "workingDays",
  "absentDays",
  "overtimeMinutes",
  "lateMinutes",
  "holidayDays",
] as const

/**
 * Formats the default Vietnamese display title for a generated monthly payroll run.
 *
 * @param month - 1-based calendar month (`1` to `12`).
 * @param year - Four-digit calendar year.
 * @returns Localized payroll run label (e.g. `Bảng lương tháng 4/2026`).
 */
export const generateDefaultPayrollName = (month: number, year: number): string => {
  return `Bảng lương tháng ${month}/${year}`
}
