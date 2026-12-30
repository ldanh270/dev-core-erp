export const COMPONENT_TYPE = {
  ADDITION: "ADDITION",
  DEDUCTION: "DEDUCTION",
  INFO: "INFO",
} as const

export const SALARY_COMPONENT_TYPES = [
  COMPONENT_TYPE.ADDITION,
  COMPONENT_TYPE.DEDUCTION,
  COMPONENT_TYPE.INFO,
] as const
export type SalaryComponentType = (typeof SALARY_COMPONENT_TYPES)[number]

export const COMPONENT_SOURCE = {
  SYSTEM: "SYSTEM",
  CONSTANT: "CONSTANT",
  FORMULA: "FORMULA",
} as const

export const SALARY_COMPONENT_SOURCES = [
  COMPONENT_SOURCE.SYSTEM,
  COMPONENT_SOURCE.CONSTANT,
  COMPONENT_SOURCE.FORMULA,
] as const
export type SalaryComponentSource = (typeof SALARY_COMPONENT_SOURCES)[number]

export const COMPONENT_VALUE_TYPE = {
  CURRENCY: "CURRENCY",
  NUMBER: "NUMBER",
  PERCENTAGE: "PERCENTAGE",
} as const

export const SALARY_COMPONENT_VALUE_TYPES = [
  COMPONENT_VALUE_TYPE.CURRENCY,
  COMPONENT_VALUE_TYPE.NUMBER,
  COMPONENT_VALUE_TYPE.PERCENTAGE,
] as const
export type SalaryComponentValueType = (typeof SALARY_COMPONENT_VALUE_TYPES)[number]

export const PAYROLL_SCOPE_TYPE = {
  ALL: "ALL",
  POSITION: "POSITION",
  EMPLOYEE_TYPE: "EMPLOYEE_TYPE",
  WORK_SCHEDULE_TYPE: "WORK_SCHEDULE_TYPE",
  EMPLOYEES: "EMPLOYEES",
} as const

export const PAYROLL_SCOPE_TYPES = [
  PAYROLL_SCOPE_TYPE.ALL,
  PAYROLL_SCOPE_TYPE.POSITION,
  PAYROLL_SCOPE_TYPE.EMPLOYEE_TYPE,
  PAYROLL_SCOPE_TYPE.WORK_SCHEDULE_TYPE,
  PAYROLL_SCOPE_TYPE.EMPLOYEES,
] as const
export type PayrollScopeTypeValue = (typeof PAYROLL_SCOPE_TYPES)[number]

export const PAYROLL_ITEM_SOURCE = {
  COMPONENT: "COMPONENT",
  ADJUSTMENT: "ADJUSTMENT",
} as const

export const PAYROLL_ITEM_SOURCES = [
  PAYROLL_ITEM_SOURCE.COMPONENT,
  PAYROLL_ITEM_SOURCE.ADJUSTMENT,
] as const
export type PayrollItemSourceValue = (typeof PAYROLL_ITEM_SOURCES)[number]

export const PAYROLL_AUDIT_ACTION = {
  GENERATED: "GENERATED",
  RECALCULATED: "RECALCULATED",
  COLUMN_FORMULA_UPDATED: "COLUMN_FORMULA_UPDATED",
  CELL_FORMULA_UPDATED: "CELL_FORMULA_UPDATED",
  ADJUSTMENT_SYNCED: "ADJUSTMENT_SYNCED",
  ADJUSTMENT_REMOVED: "ADJUSTMENT_REMOVED",
  ADVANCE_SYNCED: "ADVANCE_SYNCED",
  STATUS_CHANGED: "STATUS_CHANGED",
} as const

export const PAYROLL_AUDIT_ACTIONS = Object.values(PAYROLL_AUDIT_ACTION)
export type PayrollAuditActionValue = (typeof PAYROLL_AUDIT_ACTIONS)[number]

export const SALARY_ADVANCE_SOURCE = {
  PERSONAL_REQUEST: "PERSONAL_REQUEST",
  COMPANY_BATCH: "COMPANY_BATCH",
} as const

export const SALARY_ADVANCE_SOURCES = [
  SALARY_ADVANCE_SOURCE.PERSONAL_REQUEST,
  SALARY_ADVANCE_SOURCE.COMPANY_BATCH,
] as const
export type SalaryAdvanceSourceValue = (typeof SALARY_ADVANCE_SOURCES)[number]

export const SALARY_ADVANCE_STATUS = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  DISBURSED: "DISBURSED",
  PARTIALLY_DEDUCTED: "PARTIALLY_DEDUCTED",
  FULLY_DEDUCTED: "FULLY_DEDUCTED",
  REJECTED: "REJECTED",
  CANCELLED: "CANCELLED",
} as const

export const SALARY_ADVANCE_STATUSES = [
  SALARY_ADVANCE_STATUS.PENDING,
  SALARY_ADVANCE_STATUS.APPROVED,
  SALARY_ADVANCE_STATUS.DISBURSED,
  SALARY_ADVANCE_STATUS.PARTIALLY_DEDUCTED,
  SALARY_ADVANCE_STATUS.FULLY_DEDUCTED,
  SALARY_ADVANCE_STATUS.REJECTED,
  SALARY_ADVANCE_STATUS.CANCELLED,
] as const
export type SalaryAdvanceStatusValue = (typeof SALARY_ADVANCE_STATUSES)[number]

export const ADVANCE_DEDUCTION_STATUS = {
  RESERVED: "RESERVED",
  CONFIRMED: "CONFIRMED",
  RELEASED: "RELEASED",
} as const

export const ADVANCE_DEDUCTION_STATUSES = [
  ADVANCE_DEDUCTION_STATUS.RESERVED,
  ADVANCE_DEDUCTION_STATUS.CONFIRMED,
  ADVANCE_DEDUCTION_STATUS.RELEASED,
] as const
export type AdvanceDeductionStatusValue = (typeof ADVANCE_DEDUCTION_STATUSES)[number]

export const PAYROLL_STATUS = {
  DRAFT: "DRAFT",
  PENDING_APPROVAL: "PENDING_APPROVAL",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  PAID: "PAID",
} as const

export const PAYROLL_STATUSES = [
  PAYROLL_STATUS.DRAFT,
  PAYROLL_STATUS.PENDING_APPROVAL,
  PAYROLL_STATUS.APPROVED,
  PAYROLL_STATUS.REJECTED,
  PAYROLL_STATUS.PAID,
] as const
export type PayrollStatusType = (typeof PAYROLL_STATUSES)[number]

/** Statuses in which a payroll is considered locked for formula edits and adjustment sync. */
export const LOCKED_PAYROLL_STATUSES: readonly PayrollStatusType[] = [
  PAYROLL_STATUS.PENDING_APPROVAL,
  PAYROLL_STATUS.APPROVED,
  PAYROLL_STATUS.PAID,
] as const

/** Statuses in which a payroll can be edited or auto-synced. */
export const EDITABLE_PAYROLL_STATUSES: readonly PayrollStatusType[] = [
  PAYROLL_STATUS.DRAFT,
  PAYROLL_STATUS.REJECTED,
] as const

/** Canonical codes for system-fed runtime components (injected per employee & period). */
export const SYSTEM_COMPONENT_CODE = {
  BASE_SALARY: "baseSalary",
  ACTUAL_WORKING_DAYS: "actualWorkingDays",
  ABSENT_DAYS: "absentDays",
  PAID_LEAVE_DAYS: "paidLeaveDays",
  UNPAID_LEAVE_DAYS: "unpaidLeaveDays",
  ENCASHED_LEAVE_DAYS: "encashedLeaveDays",
  OVERTIME_MINUTES: "overtimeMinutes",
  LATE_MINUTES: "lateMinutes",
  EARLY_LEAVE_MINUTES: "earlyLeaveMinutes",
  HOLIDAY_DAYS: "holidayDays",
  TOTAL_WORK_MINUTES: "totalWorkMinutes",
  TOTAL_WORK_HOURS: "totalWorkHours",
  PART_TIME_REGULAR_PAY: "partTimeRegularPay",
  PART_TIME_OVERTIME_PAY: "partTimeOvertimePay",
  PART_TIME_TOTAL_HOURS: "partTimeTotalHours",
  PART_TIME_OVERTIME_HOURS: "partTimeOvertimeHours",
  TOTAL_ADDITIONS: "totalAdditions",
  TOTAL_TAXABLE_INCOME: "totalTaxableIncome",
  TOTAL_NON_TAXABLE_INCOME: "totalNonTaxableIncome",
} as const

export const SYSTEM_COMPONENT_CODES = Object.values(SYSTEM_COMPONENT_CODE)
export type SystemComponentCode = (typeof SYSTEM_COMPONENT_CODES)[number]

/** Pass-2 aggregate system codes derived after Pass-1 ADDITION evaluation. */
export const PASS2_AGGREGATE_CODES: ReadonlySet<string> = new Set([
  SYSTEM_COMPONENT_CODE.TOTAL_ADDITIONS,
  SYSTEM_COMPONENT_CODE.TOTAL_TAXABLE_INCOME,
  SYSTEM_COMPONENT_CODE.TOTAL_NON_TAXABLE_INCOME,
])

/** Sample runtime context used for dry-run formula validation and preview. */
export const SAMPLE_SYSTEM_COMPONENT_CONTEXT: Record<SystemComponentCode, number> = {
  [SYSTEM_COMPONENT_CODE.BASE_SALARY]: 15_000_000,
  [SYSTEM_COMPONENT_CODE.ACTUAL_WORKING_DAYS]: 22,
  [SYSTEM_COMPONENT_CODE.ABSENT_DAYS]: 0,
  [SYSTEM_COMPONENT_CODE.PAID_LEAVE_DAYS]: 0,
  [SYSTEM_COMPONENT_CODE.UNPAID_LEAVE_DAYS]: 0,
  [SYSTEM_COMPONENT_CODE.ENCASHED_LEAVE_DAYS]: 0,
  [SYSTEM_COMPONENT_CODE.OVERTIME_MINUTES]: 120,
  [SYSTEM_COMPONENT_CODE.LATE_MINUTES]: 0,
  [SYSTEM_COMPONENT_CODE.EARLY_LEAVE_MINUTES]: 0,
  [SYSTEM_COMPONENT_CODE.HOLIDAY_DAYS]: 0,
  [SYSTEM_COMPONENT_CODE.TOTAL_WORK_MINUTES]: 10_560,
  [SYSTEM_COMPONENT_CODE.TOTAL_WORK_HOURS]: 176,
  [SYSTEM_COMPONENT_CODE.PART_TIME_REGULAR_PAY]: 4_000_000,
  [SYSTEM_COMPONENT_CODE.PART_TIME_OVERTIME_PAY]: 500_000,
  [SYSTEM_COMPONENT_CODE.PART_TIME_TOTAL_HOURS]: 80,
  [SYSTEM_COMPONENT_CODE.PART_TIME_OVERTIME_HOURS]: 8,
  [SYSTEM_COMPONENT_CODE.TOTAL_ADDITIONS]: 16_200_000,
  [SYSTEM_COMPONENT_CODE.TOTAL_TAXABLE_INCOME]: 15_000_000,
  [SYSTEM_COMPONENT_CODE.TOTAL_NON_TAXABLE_INCOME]: 1_200_000,
}

/** Component code used for default part-time project pay component. */
export const PART_TIME_PROJECT_PAY_COMPONENT = {
  CODE: "partTimeProjectSalary",
  NAME: "Lương dự án bán thời gian",
  FORMULA:
    "ROUND(partTimeRegularPay * partTimeWorkingDayMultiplier + partTimeOvertimePay * partTimeOvertimeMultiplier, 0)",
  DESCRIPTION: "Tiền công dự án bán thời gian tính theo giờ thường và giờ tăng ca đã duyệt.",
} as const

/** Permissions required by the payroll approval endpoints. */
export const PAYROLL_APPROVAL_PERMISSIONS = {
  READ: "payroll.read",
  APPROVE: "payroll.approve",
} as const

/** Payroll inbox copy and links to the matching employee and approver screens. */
export const PAYROLL_NOTIFICATION = {
  PAYROLL_ID_PARAM: "payrollId",
  APPROVAL: {
    PATH: "/payroll/list",
    TITLE: "Có kỳ lương cần duyệt",
    message: (period: string) => `Kỳ lương ${period} đã được tạo và đang chờ duyệt.`,
  },
  PAYSLIP: {
    PATH: "/payroll/my-payslips",
    TITLE: "Phiếu lương đã có",
    message: (period: string) => `Bạn có thể kiểm tra phiếu lương kỳ ${period}.`,
  },
} as const

export const FORMULA_IDENTIFIER_REGEX = /^[a-zA-Z_][a-zA-Z0-9_]*$/

/** Helper generating default payroll period display title. */
export const generateDefaultPayrollName = (month: number, year: number): string => {
  return `Bảng lương tháng ${month}/${year}`
}
