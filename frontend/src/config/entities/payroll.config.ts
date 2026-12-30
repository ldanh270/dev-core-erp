import { i18n } from "@/i18n"

export const PAYROLL_STATUS = {
  DRAFT: "DRAFT",
  PENDING_APPROVAL: "PENDING_APPROVAL",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  PAID: "PAID",
} as const
export type PayrollStatus = (typeof PAYROLL_STATUS)[keyof typeof PAYROLL_STATUS]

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

export const PAYROLL_STATUS_BADGE: Record<
  PayrollStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  DRAFT: "secondary",
  PENDING_APPROVAL: "default",
  APPROVED: "outline",
  REJECTED: "destructive",
  PAID: "outline",
}

/** Resolves the localized display label for a payroll status enum value via i18n. */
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

/** Maps a payroll status enum value to its semantic badge/pill visual variant. */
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

/** Resolves the localized display label for a payslip receipt status enum value via i18n. */
export function getPayslipReceiptStatusLabel(status?: PayslipReceiptStatus | null): string {
  switch (status) {
    case PAYSLIP_RECEIPT_STATUS.RECEIVED:
      return PAYSLIP_RECEIPT_STATUS_LABELS.RECEIVED
    case PAYSLIP_RECEIPT_STATUS.NOT_RECEIVED:
    default:
      return PAYSLIP_RECEIPT_STATUS_LABELS.NOT_RECEIVED
  }
}

export const COMPONENT_TYPE = {
  ADDITION: "ADDITION",
  DEDUCTION: "DEDUCTION",
  INFO: "INFO",
} as const
export type ComponentType = (typeof COMPONENT_TYPE)[keyof typeof COMPONENT_TYPE]
export const SALARY_COMPONENT_TYPES = [
  COMPONENT_TYPE.ADDITION,
  COMPONENT_TYPE.DEDUCTION,
  COMPONENT_TYPE.INFO,
] as const

export const COMPONENT_SOURCE = {
  SYSTEM: "SYSTEM",
  CONSTANT: "CONSTANT",
  FORMULA: "FORMULA",
} as const
export type ComponentSource = (typeof COMPONENT_SOURCE)[keyof typeof COMPONENT_SOURCE]
export const SALARY_COMPONENT_SOURCES = [
  COMPONENT_SOURCE.SYSTEM,
  COMPONENT_SOURCE.CONSTANT,
  COMPONENT_SOURCE.FORMULA,
] as const

export const COMPONENT_SOURCE_LABELS: Record<ComponentSource, string> = {
  SYSTEM: "Hệ thống (Mặc định)",
  CONSTANT: "Hằng số",
  FORMULA: "Công thức Excel",
}

export const COMPONENT_TYPE_LABELS: Record<ComponentType, string> = {
  get ADDITION(): string {
    return i18n.t("payroll:managementPayslips.componentType.addition")
  },
  get DEDUCTION(): string {
    return i18n.t("payroll:managementPayslips.componentType.deduction")
  },
  INFO: "Thông tin / Trung gian",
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

export const PAYROLL_SCOPE_TYPE = {
  ALL: "ALL",
  POSITION: "POSITION",
  EMPLOYEE_TYPE: "EMPLOYEE_TYPE",
  WORK_SCHEDULE_TYPE: "WORK_SCHEDULE_TYPE",
  EMPLOYEES: "EMPLOYEES",
} as const
export type PayrollScopeType = (typeof PAYROLL_SCOPE_TYPE)[keyof typeof PAYROLL_SCOPE_TYPE]

export const PAYROLL_SCOPE_LABELS: Record<PayrollScopeType, string> = {
  ALL: "Toàn công ty",
  POSITION: "Theo vị trí",
  EMPLOYEE_TYPE: "Theo loại nhân viên",
  WORK_SCHEDULE_TYPE: "Theo hình thức làm việc (FT/PT)",
  EMPLOYEES: "Nhân viên chỉ định",
}

/** Ordered scope dimension options for Select dropdowns without dynamic object indexing. */
export const PAYROLL_SCOPE_OPTIONS: ReadonlyArray<{ value: PayrollScopeType; label: string }> = [
  { value: PAYROLL_SCOPE_TYPE.ALL, label: PAYROLL_SCOPE_LABELS.ALL },
  { value: PAYROLL_SCOPE_TYPE.POSITION, label: PAYROLL_SCOPE_LABELS.POSITION },
  { value: PAYROLL_SCOPE_TYPE.EMPLOYEE_TYPE, label: PAYROLL_SCOPE_LABELS.EMPLOYEE_TYPE },
  { value: PAYROLL_SCOPE_TYPE.WORK_SCHEDULE_TYPE, label: PAYROLL_SCOPE_LABELS.WORK_SCHEDULE_TYPE },
  { value: PAYROLL_SCOPE_TYPE.EMPLOYEES, label: PAYROLL_SCOPE_LABELS.EMPLOYEES },
]

/** Safely resolves localized label for a `PayrollScopeType` without dynamic object indexing. */
export function getPayrollScopeLabel(scopeType: string): string {
  switch (scopeType) {
    case PAYROLL_SCOPE_TYPE.ALL:
      return PAYROLL_SCOPE_LABELS.ALL
    case PAYROLL_SCOPE_TYPE.POSITION:
      return PAYROLL_SCOPE_LABELS.POSITION
    case PAYROLL_SCOPE_TYPE.EMPLOYEE_TYPE:
      return PAYROLL_SCOPE_LABELS.EMPLOYEE_TYPE
    case PAYROLL_SCOPE_TYPE.WORK_SCHEDULE_TYPE:
      return PAYROLL_SCOPE_LABELS.WORK_SCHEDULE_TYPE
    case PAYROLL_SCOPE_TYPE.EMPLOYEES:
      return PAYROLL_SCOPE_LABELS.EMPLOYEES
    default:
      return scopeType
  }
}

/** Audited lifecycle and formula mutation actions recorded in `PayrollAuditLog`. */
export const PAYROLL_AUDIT_ACTION = {
  GENERATED: "GENERATED",
  RECALCULATED: "RECALCULATED",
  COLUMN_FORMULA_UPDATED: "COLUMN_FORMULA_UPDATED",
  CELL_FORMULA_UPDATED: "CELL_FORMULA_UPDATED",
  ADJUSTMENT_SYNCED: "ADJUSTMENT_SYNCED",
  ADJUSTMENT_REMOVED: "ADJUSTMENT_REMOVED",
  STATUS_CHANGED: "STATUS_CHANGED",
} as const
export type PayrollAuditAction = (typeof PAYROLL_AUDIT_ACTION)[keyof typeof PAYROLL_AUDIT_ACTION]

/** Deduction reservation lifecycle for post-Net salary advance offsets. */
export const ADVANCE_DEDUCTION_STATUS = {
  RESERVED: "RESERVED",
  CONFIRMED: "CONFIRMED",
  RELEASED: "RELEASED",
} as const
export type AdvanceDeductionStatus =
  (typeof ADVANCE_DEDUCTION_STATUS)[keyof typeof ADVANCE_DEDUCTION_STATUS]

export const SALARY_ADVANCE_STATUS = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  DISBURSED: "DISBURSED",
  PARTIALLY_DEDUCTED: "PARTIALLY_DEDUCTED",
  FULLY_DEDUCTED: "FULLY_DEDUCTED",
  REJECTED: "REJECTED",
  CANCELLED: "CANCELLED",
} as const
export type SalaryAdvanceStatus = (typeof SALARY_ADVANCE_STATUS)[keyof typeof SALARY_ADVANCE_STATUS]

export const SALARY_ADVANCE_STATUS_LABELS: Record<SalaryAdvanceStatus, string> = {
  PENDING: "Chờ duyệt",
  APPROVED: "Đã duyệt (Chờ giải ngân)",
  DISBURSED: "Đã giải ngân",
  PARTIALLY_DEDUCTED: "Đã trừ 1 phần (Còn nợ)",
  FULLY_DEDUCTED: "Đã tất toán",
  REJECTED: "Từ chối",
  CANCELLED: "Đã hủy",
}

export const SALARY_ADVANCE_SOURCE = {
  PERSONAL_REQUEST: "PERSONAL_REQUEST",
  COMPANY_BATCH: "COMPANY_BATCH",
} as const
export type SalaryAdvanceSource = (typeof SALARY_ADVANCE_SOURCE)[keyof typeof SALARY_ADVANCE_SOURCE]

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
  PAYROLL_AUDIT_LOGS: ["payroll-audit-logs"] as const,
  PAYSLIPS_HISTORY: ["payslips-history"] as const,
  PAYSLIP: ["payslip"] as const,
  SALARY_COMPONENTS: ["salary-components"] as const,
  FORMULA_CATALOG: ["payroll-formula-catalog"] as const,
  PAYROLL_ADJUSTMENTS: ["payroll-adjustments"] as const,
  SALARY_ADVANCES: ["salary-advances"] as const,
  MY_SALARY_ADVANCES: ["my-salary-advances"] as const,
  SALARY_ADVANCE_BATCHES: ["salary-advance-batches"] as const,
  TERMINATED_ADVANCE_DEBT: ["terminated-advance-debt"] as const,
  SCOPE_ACTIVE_EMPLOYEES: ["payroll-scope-active-employees"] as const,
} as const
