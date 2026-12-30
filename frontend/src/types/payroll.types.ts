import type {
  ComponentSource,
  ComponentType,
  ComponentValueType,
  PayrollScopeType,
  PayrollStatus,
  SalaryAdvanceSource,
  SalaryAdvanceStatus,
} from "@/config/entities/payroll.config"

/** Scope target ID selections constraining payroll generation, adjustments, or advance batches. */
export interface IPayrollScopeTargets {
  positionIds?: string[]
  employeeTypes?: string[]
  workScheduleTypes?: string[]
  employeeIds?: string[]
}

export interface IPayrollScopePayload {
  scopeType: PayrollScopeType
  targets?: IPayrollScopeTargets
}

export interface IPayroll {
  id: string
  name: string
  periodMonth: number
  periodYear: number
  scopeType: PayrollScopeType
  status: PayrollStatus
  employeeCount: number
  totalAdditions: number
  totalDeductions: number
  totalNet: number
  totalAdvanceDeducted: number
  totalTakeHome: number
  totalAmount: number
  approvedById?: string | null
  approvedAt?: string | null
  paidAt?: string | null
  rejectReason?: string | null
  createdAt: string
  updatedAt: string
}

export interface IPayrollItem {
  id: string
  payrollId: string
  source: "COMPONENT" | "ADJUSTMENT"
  componentId?: string | null
  adjustmentId?: string | null
  code: string
  name: string
  type: ComponentType
  valueType: ComponentValueType
  isTaxable: boolean
  formulaSnapshot: string
  overrideFormula?: string | null
  sortOrder: number
}

export interface IPayslipDetail {
  id?: string
  payrollItemId?: string
  componentId?: string | null
  adjustmentId?: string | null
  code?: string
  name: string
  type: ComponentType
  isTaxable?: boolean
  formulaUsed?: string
  overrideFormula?: string | null
  value: number
}

export interface ISalaryAdvanceDeductionItem {
  id: string
  advanceId: string
  payslipId: string
  amount: number
  status: "RESERVED" | "CONFIRMED" | "RELEASED"
  advance?: {
    id: string
    reason: string
    source: SalaryAdvanceSource
    amount: number
    remainingAmount: number
    status: SalaryAdvanceStatus
  }
}

export type PayslipReceiptStatus = "NOT_RECEIVED" | "RECEIVED"

export interface IPayslipDailyWorkLog {
  date: string
  dayOfMonth: number
  employeeShiftId?: string | null
  shiftName?: string | null
  status: string
  workMinutes: number
  workHours: number
  overtimeMinutes: number
  lateMinutes: number
  earlyLeaveMinutes: number
  checkInAt?: string | null
  checkOutAt?: string | null
  note?: string | null
}

export interface IPartTimeProjectBreakdownItem {
  projectId: string
  projectName: string
  regularHours: number
  overtimeHours: number
  hourlyRate: number
  regularAmount: number
  overtimeAmount: number
  totalAmount: number
}

export interface IPayslip {
  id: string
  payrollId: string
  employeeId: string
  periodMonth?: number
  periodYear?: number
  payroll?: {
    periodMonth: number
    periodYear: number
    status?: PayrollStatus
  }
  status?: PayrollStatus
  receiptStatus?: PayslipReceiptStatus
  isPreview?: boolean
  canFeedback?: boolean
  totalAdditions: number
  totalTaxableIncome?: number
  totalDeductions: number
  netSalary: number
  totalAdvanceDeducted?: number
  takeHomePay?: number
  workingDays: number
  absentDays: number
  overtimeMinutes: number
  systemContextSnapshot?: Record<string, number> | null
  partTimeBreakdown?: IPartTimeProjectBreakdownItem[] | null
  details: IPayslipDetail[]
  advanceDeductions?: ISalaryAdvanceDeductionItem[]
  salaryConfig?: {
    id: string
    baseSalary: number
    template?: { id: string; name: string }
  }
  dailyWorkLogs?: IPayslipDailyWorkLog[]
  createdAt: string
  updatedAt: string
}

export interface IPayslipFeedbackPayload {
  date: string
  reason: string
  checkInAt?: string | null
  checkOutAt?: string | null
}

export interface IPayslipWithEmployee extends IPayslip {
  employee?: {
    id: string
    fullName: string
    employeeCode?: string | null
    email: string
    position?: string | null
    employeeType?: string
    workScheduleType?: string
  }
}

export interface IPayrollWithPayslips extends IPayroll {
  items: IPayrollItem[]
  payslips: IPayslipWithEmployee[]
}

export interface IPayrollAuditLog {
  id: string
  payrollId: string
  payslipId?: string | null
  action: string
  targetCode?: string | null
  oldFormula?: string | null
  newFormula?: string | null
  oldValue?: number | null
  newValue?: number | null
  reason: string
  metadata?: Record<string, unknown> | null
  actedBy: { id: string; fullName: string; email: string }
  createdAt: string
}

export interface IPreviewEligibleEmployeesResult {
  eligibleEmployees: Array<{
    id: string
    fullName: string
    employeeCode?: string | null
    email: string
    position?: string | null
    employeeType: string
    workScheduleType: string
    templateName: string
    baseSalary: number
  }>
  excludedAlreadyPayrolled: Array<{
    id: string
    fullName: string
    employeeCode?: string | null
    existingPayrollId: string
    existingPayrollName: string
  }>
  excludedMissingSalaryConfig: Array<{
    id: string
    fullName: string
    employeeCode?: string | null
  }>
}

export interface ISalaryComponent {
  id: string
  code: string
  name: string
  type: ComponentType
  source: ComponentSource
  valueType: ComponentValueType
  formula: string
  isTaxable: boolean
  isSystem: boolean
  description?: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface IExcelFunctionMetadata {
  name: string
  category: "LOGICAL" | "MATH" | "STATISTICAL" | "CONDITIONAL"
  syntax: string
  descriptionVi: string
  descriptionEn: string
  example: string
}

export interface IFormulaCatalog {
  functions: IExcelFunctionMetadata[]
  components: Array<{
    id: string
    code: string
    name: string
    type: ComponentType
    source: ComponentSource
    valueType: ComponentValueType
    formula: string
    isTaxable: boolean
    description?: string | null
  }>
}

export interface IFormulaValidationResult {
  valid: boolean
  previewValue?: number
  dependencies?: string[]
  errorCode?: string
  error?: string
}

export interface IPayslipTemplateComponent {
  componentId: string
  displayName?: string | null
  overrideFormula: string | null
  sortOrder?: number
  component: ISalaryComponent
}

export interface IPayslipTemplate {
  id: string
  name: string
  description?: string
  defaultForType?: string | null
  defaultForSchedule?: string | null
  isDefault?: boolean
  isActive: boolean
  createdBy?: {
    fullName: string
  }
  components: IPayslipTemplateComponent[]
  createdAt: string
  updatedAt: string
}

export interface IEmployeeSalaryConfig {
  id: string
  employeeId: string
  templateId: string
  baseSalary: number
  effectiveFrom: string
  effectiveTo?: string
  note?: string
  createdAt: string
  updatedAt: string
}

export interface IPayrollSettings {
  id: string
  triggerDay: number
  triggerHour: number
  triggerMinute: number
  approvalDay: number
  approvalHour: number
  approvalMinute: number
  updatedById?: string
  createdAt?: string
  updatedAt?: string
}

export interface IPayrollAdjustment {
  id: string
  code: string
  name: string
  periodMonth: number
  periodYear: number
  type: "ADDITION" | "DEDUCTION"
  isTaxable: boolean
  formula: string
  scopeType: PayrollScopeType
  reason: string
  isActive: boolean
  targets: Array<{
    id: string
    positionId?: string | null
    employeeType?: string | null
    workScheduleType?: string | null
    employeeId?: string | null
  }>
  createdBy?: { id: string; fullName: string }
  createdAt: string
  updatedAt: string
}

export interface IPreviewPayrollAdjustmentResult {
  matchedEmployeeCount: number
  sampleAmount: number
  draftPayrollsToSync: Array<{ id: string; name: string; matchedCount: number }>
  lockedPayrollsBlocking: Array<{ id: string; name: string; status: PayrollStatus }>
}

export interface ISalaryAdvance {
  id: string
  employeeId: string
  source: SalaryAdvanceSource
  batchId?: string | null
  amount: number
  remainingAmount: number
  deductStartMonth: number
  deductStartYear: number
  reason: string
  status: SalaryAdvanceStatus
  rejectReason?: string | null
  approvedAt?: string | null
  disbursedAt?: string | null
  employee?: {
    id: string
    fullName: string
    employeeCode?: string | null
    email: string
    status: string
    position?: string | null
    salaryConfigs?: Array<{ baseSalary: number | string }>
  }
  batch?: { id: string; name: string } | null
  approvedBy?: { id: string; fullName: string } | null
  disbursedBy?: { id: string; fullName: string } | null
  deductions?: Array<{
    id: string
    amount: number
    status: string
    payslip?: {
      id: string
      payroll?: {
        id: string
        name: string
        periodMonth: number
        periodYear: number
        status: PayrollStatus
      }
    }
  }>
  createdAt: string
  updatedAt: string
}

export interface ISalaryAdvanceBatch {
  id: string
  name: string
  deductStartMonth: number
  deductStartYear: number
  scopeType: PayrollScopeType
  formula: string
  reason: string
  createdBy?: { id: string; fullName: string }
  advances?: ISalaryAdvance[]
  createdAt: string
}

export interface IPreviewAdvanceBatchResult {
  matchedEmployees: Array<{
    employeeId: string
    fullName: string
    employeeCode?: string | null
    baseSalary: number
    computedAmount: number
  }>
  totalAmount: number
}
