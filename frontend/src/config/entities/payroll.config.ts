import { i18n } from "@/i18n"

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
  get DRAFT(): string {
    return i18n.t("payroll:managementPayslips.status.draft")
  },
  get PENDING_APPROVAL(): string {
    return i18n.t("payroll:managementPayslips.status.pendingApproval")
  },
  get APPROVED(): string {
    return i18n.t("payroll:managementPayslips.status.approved")
  },
  get REJECTED(): string {
    return i18n.t("payroll:managementPayslips.status.rejected")
  },
  get PAID(): string {
    return i18n.t("payroll:managementPayslips.status.paid")
  },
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

/** Resolves the localized display label for a payroll status without dynamic object indexing. */
export function getPayrollStatusLabel(status: string): string {
  switch (status) {
    case PAYROLL_STATUS.DRAFT:
      return PAYROLL_STATUS_LABELS.DRAFT
    case PAYROLL_STATUS.PENDING_APPROVAL:
      return PAYROLL_STATUS_LABELS.PENDING_APPROVAL
    case PAYROLL_STATUS.APPROVED:
      return PAYROLL_STATUS_LABELS.APPROVED
    case PAYROLL_STATUS.REJECTED:
      return PAYROLL_STATUS_LABELS.REJECTED
    case PAYROLL_STATUS.PAID:
      return PAYROLL_STATUS_LABELS.PAID
    default:
      return status
  }
}

/** Resolves the badge variant for a payroll status without dynamic object indexing. */
export function getPayrollStatusBadge(
  status: PayrollStatus,
): "default" | "secondary" | "outline" | "destructive" {
  switch (status) {
    case PAYROLL_STATUS.DRAFT:
      return PAYROLL_STATUS_BADGE.DRAFT
    case PAYROLL_STATUS.PENDING_APPROVAL:
      return PAYROLL_STATUS_BADGE.PENDING_APPROVAL
    case PAYROLL_STATUS.APPROVED:
      return PAYROLL_STATUS_BADGE.APPROVED
    case PAYROLL_STATUS.REJECTED:
      return PAYROLL_STATUS_BADGE.REJECTED
    case PAYROLL_STATUS.PAID:
      return PAYROLL_STATUS_BADGE.PAID
  }
}

export const PAYSLIP_RECEIPT_STATUS = {
  NOT_RECEIVED: "NOT_RECEIVED",
  RECEIVED: "RECEIVED",
} as const
export type PayslipReceiptStatus =
  (typeof PAYSLIP_RECEIPT_STATUS)[keyof typeof PAYSLIP_RECEIPT_STATUS]

export const PAYSLIP_RECEIPT_STATUS_LABELS: Record<PayslipReceiptStatus, string> = {
  get [PAYSLIP_RECEIPT_STATUS.NOT_RECEIVED](): string {
    return i18n.t("payroll:managementPayslips.receiptStatus.notReceived")
  },
  get [PAYSLIP_RECEIPT_STATUS.RECEIVED](): string {
    return i18n.t("payroll:managementPayslips.receiptStatus.received")
  },
}

/** Resolves the localized display label for a payslip receipt status without dynamic object indexing. */
export function getPayslipReceiptStatusLabel(status?: PayslipReceiptStatus | null): string {
  switch (status) {
    case PAYSLIP_RECEIPT_STATUS.RECEIVED:
      return PAYSLIP_RECEIPT_STATUS_LABELS.RECEIVED
    case PAYSLIP_RECEIPT_STATUS.NOT_RECEIVED:
    default:
      return PAYSLIP_RECEIPT_STATUS_LABELS.NOT_RECEIVED
  }
}

export const SALARY_COMPONENT_TYPES = ["ADDITION", "DEDUCTION"] as const

export const COMPONENT_TYPE = { ADDITION: "ADDITION", DEDUCTION: "DEDUCTION" } as const
export type ComponentType = (typeof COMPONENT_TYPE)[keyof typeof COMPONENT_TYPE]

export const COMPONENT_TYPE_LABELS: Record<ComponentType, string> = {
  get ADDITION(): string {
    return i18n.t("payroll:managementPayslips.componentType.addition")
  },
  get DEDUCTION(): string {
    return i18n.t("payroll:managementPayslips.componentType.deduction")
  },
}

export const SALARY_COMPONENT_VALUE_TYPES = ["CURRENCY", "NUMBER", "PERCENTAGE"] as const

export const COMPONENT_VALUE_TYPE = {
  CURRENCY: "CURRENCY",
  NUMBER: "NUMBER",
  PERCENTAGE: "PERCENTAGE",
} as const
export type ComponentValueType = (typeof COMPONENT_VALUE_TYPE)[keyof typeof COMPONENT_VALUE_TYPE]

export const COMPONENT_VALUE_TYPE_LABELS: Record<ComponentValueType, string> = {
  get CURRENCY(): string {
    return i18n.t("payroll:managementPayslips.componentValueType.currency")
  },
  get NUMBER(): string {
    return i18n.t("payroll:managementPayslips.componentValueType.number")
  },
  get PERCENTAGE(): string {
    return i18n.t("payroll:managementPayslips.componentValueType.percentage")
  },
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
