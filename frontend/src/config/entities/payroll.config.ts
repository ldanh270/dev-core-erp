export const PAYROLL_STATUS = {
  DRAFT: "DRAFT",
  PENDING_APPROVAL: "PENDING_APPROVAL",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  PAID: "PAID",
} as const
export type PayrollStatus = (typeof PAYROLL_STATUS)[keyof typeof PAYROLL_STATUS]

/**
 * Names the query parameter that opens a payroll or payslip detail from an alert.
 * @type {"payrollId"}
 */
export const PAYROLL_DETAIL_SEARCH_PARAM = "payrollId"

export const PAYROLL_STATUS_LABELS: Record<PayrollStatus, string> = {
  DRAFT: "Bản nháp",
  PENDING_APPROVAL: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Từ chối",
  PAID: "Đã thanh toán",
}

// Maps to shadcn Badge variant
export const PAYROLL_STATUS_BADGE: Record<
  PayrollStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  DRAFT: "secondary",
  PENDING_APPROVAL: "default",
  APPROVED: "outline", // will override with success token via className
  REJECTED: "destructive",
  PAID: "outline",
}

export const PAYSLIP_RECEIPT_STATUS = {
  NOT_RECEIVED: "NOT_RECEIVED",
  RECEIVED: "RECEIVED",
} as const
export type PayslipReceiptStatus =
  (typeof PAYSLIP_RECEIPT_STATUS)[keyof typeof PAYSLIP_RECEIPT_STATUS]

export const PAYSLIP_RECEIPT_STATUS_LABELS: Record<PayslipReceiptStatus, string> = {
  [PAYSLIP_RECEIPT_STATUS.NOT_RECEIVED]: "Chưa nhận",
  [PAYSLIP_RECEIPT_STATUS.RECEIVED]: "Đã nhận",
}

export const SALARY_COMPONENT_TYPES = ["ADDITION", "DEDUCTION"] as const

export const COMPONENT_TYPE = { ADDITION: "ADDITION", DEDUCTION: "DEDUCTION" } as const
export type ComponentType = (typeof COMPONENT_TYPE)[keyof typeof COMPONENT_TYPE]

export const COMPONENT_TYPE_LABELS: Record<ComponentType, string> = {
  ADDITION: "Cộng vào",
  DEDUCTION: "Khấu trừ",
}

export const SALARY_COMPONENT_VALUE_TYPES = ["CURRENCY", "NUMBER", "PERCENTAGE"] as const

export const COMPONENT_VALUE_TYPE = {
  CURRENCY: "CURRENCY",
  NUMBER: "NUMBER",
  PERCENTAGE: "PERCENTAGE",
} as const
export type ComponentValueType = (typeof COMPONENT_VALUE_TYPE)[keyof typeof COMPONENT_VALUE_TYPE]

export const COMPONENT_VALUE_TYPE_LABELS: Record<ComponentValueType, string> = {
  CURRENCY: "Tiền tệ",
  NUMBER: "Số",
  PERCENTAGE: "Phần trăm",
}

export const FORMULA_VALIDATION_STATUS = {
  IDLE: "IDLE",
  VALIDATING: "VALIDATING",
  VALID: "VALID",
  INVALID: "INVALID",
} as const
export type FormulaValidationStatus =
  (typeof FORMULA_VALIDATION_STATUS)[keyof typeof FORMULA_VALIDATION_STATUS]

export const FORM_VIEW_MODE = {
  LIST: "LIST",
  CREATE: "CREATE",
  EDIT: "EDIT",
  VIEW: "VIEW",
} as const
export type FormViewMode = (typeof FORM_VIEW_MODE)[keyof typeof FORM_VIEW_MODE]

export const PAYROLL_SETTINGS_FIELDS = [
  "triggerDay",
  "triggerHour",
  "triggerMinute",
  "approvalDay",
  "approvalHour",
  "approvalMinute",
] as const

export const PAYROLL_QUERY_KEYS = {
  SETTINGS: ["payroll-settings"] as const,
  EMPLOYEE_SALARY_CONFIG: ["employee-salary-config"] as const,
  PAYSLIP_TEMPLATES: ["payslip-templates"] as const,
  MY_PAYSLIPS: ["my-payslips"] as const,
  PAYROLLS: ["payrolls"] as const,
  PAYROLL_DETAILS: ["payrollDetails"] as const,
  PAYSLIPS_HISTORY: ["payslips-history"] as const,
  PAYSLIP: ["payslip"] as const,
  SALARY_COMPONENTS: ["salary-components"] as const,
  SALARY_VARIABLES: ["salary-variables"] as const,
} as const
