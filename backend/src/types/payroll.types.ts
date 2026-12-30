import type {
  IExcelFunctionMetadata,
  IFormulaValidationResult,
} from "@/services/formula-engine.service.ts"

import type {
  AdvanceDeductionStatus,
  ComponentSource,
  ComponentType,
  ComponentValueType,
  EmployeeSalaryConfig,
  EmployeeType,
  Payroll,
  PayrollAdjustment,
  PayrollAdjustmentTarget,
  PayrollApplyTarget,
  PayrollAuditAction,
  PayrollAuditLog,
  PayrollItem,
  PayrollScopeType,
  PayrollStatus,
  Payslip,
  PayslipDetail,
  PayslipTemplate,
  Prisma,
  SalaryAdvance,
  SalaryAdvanceBatch,
  SalaryAdvanceBatchTarget,
  SalaryAdvanceDeduction,
  SalaryAdvanceSource,
  SalaryAdvanceStatus,
  SalaryComponent,
  WorkScheduleType,
} from "@prisma/client"

// ── Shared Apply Scope ───────────────────────────────────────────────────────

/** Structured target ID arrays constraining a payroll run, adjustment, or advance batch scope. */
export interface IPayrollScopeTargetsDTO {
  positionIds?: string[]
  employeeTypes?: EmployeeType[]
  workScheduleTypes?: WorkScheduleType[]
  employeeIds?: string[]
}

export interface IPayrollScopeInputDTO {
  scopeType: PayrollScopeType
  targets?: IPayrollScopeTargetsDTO
}

// ── SalaryComponent (Unified SYSTEM / CONSTANT / FORMULA) ────────────────────

export interface ISalaryComponentFilter {
  type?: ComponentType
  source?: ComponentSource
  isActive?: boolean
}

export interface ICreateSalaryComponentDTO {
  code?: string
  name: string
  type: ComponentType
  source?: Exclude<ComponentSource, "SYSTEM">
  valueType?: ComponentValueType
  formula: string
  isTaxable?: boolean
  description?: string
}

export interface IUpdateSalaryComponentDTO extends Partial<ICreateSalaryComponentDTO> {
  isActive?: boolean
}

export interface IFormulaCatalogResponse {
  functions: readonly IExcelFunctionMetadata[]
  components: Array<{
    id: string
    code: string
    name: string
    type: ComponentType
    source: ComponentSource
    valueType: ComponentValueType
    formula: string
    isTaxable: boolean
    description: string | null
  }>
}

export interface ISalaryComponentRepository {
  findAll(filter: ISalaryComponentFilter): Promise<SalaryComponent[]>
  findById(id: string): Promise<SalaryComponent | null>
  findByCode(code: string): Promise<SalaryComponent | null>
  findActiveAll(): Promise<SalaryComponent[]>
  create(
    data: ICreateSalaryComponentDTO & { code: string; createdById: string },
  ): Promise<SalaryComponent>
  update(id: string, data: IUpdateSalaryComponentDTO): Promise<SalaryComponent>
  softDelete(id: string): Promise<void>
  countUsages(componentId: string): Promise<{
    templateUsages: number
    payrollItemUsages: number
    payslipUsages: number
  }>
}

export interface ISalaryComponentService {
  listComponents(filter: ISalaryComponentFilter): Promise<SalaryComponent[]>
  createComponent(data: ICreateSalaryComponentDTO, createdById: string): Promise<SalaryComponent>
  updateComponent(id: string, data: IUpdateSalaryComponentDTO): Promise<SalaryComponent>
  deleteComponent(id: string): Promise<void>
  validateFormula(formula: string, code?: string): Promise<IFormulaValidationResult>
  getFormulaCatalog(): Promise<IFormulaCatalogResponse>
}

// ── PayslipTemplate ──────────────────────────────────────────────────────────

export type PayslipTemplateWithComponents = PayslipTemplate & {
  createdBy: {
    fullName: string
  }
  components: Array<{
    componentId: string
    displayName: string | null
    overrideFormula: string | null
    sortOrder: number
    component: SalaryComponent
  }>
}

export interface ICreatePayslipTemplateDTO {
  name: string
  description?: string
  defaultForType?: EmployeeType | null
  defaultForSchedule?: WorkScheduleType | null
  isDefault?: boolean
  components: Array<{
    componentId: string
    displayName?: string | null
    overrideFormula?: string | null
    sortOrder?: number
  }>
}

export interface IUpdatePayslipTemplateDTO extends Partial<ICreatePayslipTemplateDTO> {
  isActive?: boolean
}

export interface IPayslipTemplateRepository {
  findAll(filter: { isActive?: boolean }): Promise<PayslipTemplateWithComponents[]>
  findById(id: string): Promise<PayslipTemplateWithComponents | null>
  findDefaultForEmployee(filter: {
    employeeType?: EmployeeType
    workScheduleType?: WorkScheduleType
  }): Promise<PayslipTemplateWithComponents | null>
  create(data: ICreatePayslipTemplateDTO, createdById: string): Promise<PayslipTemplate>
  update(id: string, data: IUpdatePayslipTemplateDTO): Promise<PayslipTemplate>
  softDelete(id: string): Promise<void>
}

export interface IPayslipTemplateService {
  listTemplates(filter: { isActive?: boolean }): Promise<PayslipTemplateWithComponents[]>
  getDefaultTemplate(filter: {
    employeeType?: EmployeeType
    workScheduleType?: WorkScheduleType
  }): Promise<PayslipTemplateWithComponents | null>
  createTemplate(
    data: ICreatePayslipTemplateDTO,
    createdById: string,
  ): Promise<PayslipTemplateWithComponents>
  updateTemplate(
    id: string,
    data: IUpdatePayslipTemplateDTO,
  ): Promise<PayslipTemplateWithComponents>
  deleteTemplate(id: string): Promise<void>
}

// ── EmployeeSalaryConfig ─────────────────────────────────────────────────────

export type EmployeeSalaryConfigWithTemplate = EmployeeSalaryConfig & {
  template: PayslipTemplateWithComponents
}

export interface ICreateSalaryConfigDTO {
  templateId: string
  baseSalary: number
  effectiveFrom: Date
  note?: string
}

export interface IBulkAssignSalaryTemplateDTO {
  employeeIds: string[]
  templateId: string
  defaultBaseSalary: number
  effectiveFrom: Date
  note?: string
}

export interface IEmployeeSalaryConfigRepository {
  findActiveByEmployee(
    employeeId: string,
    atDate: Date,
  ): Promise<EmployeeSalaryConfigWithTemplate | null>
  findActiveByEmployees?(
    employeeIds: string[],
    atDate: Date,
  ): Promise<Map<string, EmployeeSalaryConfigWithTemplate>>
  findAllByEmployee(employeeId: string): Promise<EmployeeSalaryConfig[]>
  create(
    data: ICreateSalaryConfigDTO & { employeeId: string; createdById: string },
  ): Promise<EmployeeSalaryConfig>
  closeCurrentConfig(employeeId: string, effectiveTo: Date): Promise<void>
}

export interface IEmployeeSalaryConfigService {
  getActiveConfig(employeeId: string, atDate?: Date): Promise<EmployeeSalaryConfig>
  getConfigHistory(employeeId: string): Promise<EmployeeSalaryConfig[]>
  assignConfig(
    employeeId: string,
    data: ICreateSalaryConfigDTO,
    createdById: string,
  ): Promise<EmployeeSalaryConfig>
  bulkAssignTemplate(
    data: IBulkAssignSalaryTemplateDTO,
    createdById: string,
  ): Promise<{ assignedCount: number }>
}

// ── Payroll Header, Items (Union Columns), Payslips & Audit ──────────────────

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

export type PayslipWithDetails = Payslip & {
  details: PayslipDetail[]
  advanceDeductions?: Array<
    SalaryAdvanceDeduction & {
      advance?: Pick<
        SalaryAdvance,
        "id" | "reason" | "source" | "amount" | "remainingAmount" | "status"
      >
    }
  >
  salaryConfig?: {
    id: string
    baseSalary: Prisma.Decimal
    template?: { id: string; name: string }
  }
  employee?: {
    id: string
    fullName: string
    employeeCode: string | null
    email: string
    position: string | null
    employeeType: EmployeeType
    workScheduleType: WorkScheduleType
  }
}

export type PayrollMatrixResponse = Payroll & {
  applyTargets: PayrollApplyTarget[]
  items: PayrollItem[]
  payslips: Array<PayslipWithDetails & { dailyWorkLogs: IPayslipDailyWorkLog[] }>
}

export type PayrollWithPayslips = PayrollMatrixResponse

export type IMyPayslipSummary = Payslip & {
  details?: PayslipDetail[]
  advanceDeductions?: Array<SalaryAdvanceDeduction>
  periodMonth?: number
  periodYear?: number
  status?: PayrollStatus
  receiptStatus?: IPayslipReceiptStatus
  isPreview?: boolean
  canFeedback?: boolean
  dailyWorkLogs?: IPayslipDailyWorkLog[]
}

export type IPayslipReceiptStatus = "NOT_RECEIVED" | "RECEIVED"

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

export interface IPayslipFeedbackDTO {
  payslipId: string
  date: string
  reason: string
  checkInAt?: string | null
  checkOutAt?: string | null
}

export interface IPreviewEligibleEmployeesInputDTO extends IPayrollScopeInputDTO {
  month: number
  year: number
}

export interface IPreviewEligibleEmployeesResult {
  eligibleEmployees: Array<{
    id: string
    fullName: string
    employeeCode: string | null
    email: string
    position: string | null
    employeeType: EmployeeType
    workScheduleType: WorkScheduleType
    templateName: string
    baseSalary: number
  }>
  excludedAlreadyPayrolled: Array<{
    id: string
    fullName: string
    employeeCode: string | null
    existingPayrollId: string
    existingPayrollName: string
  }>
  excludedMissingSalaryConfig: Array<{
    id: string
    fullName: string
    employeeCode: string | null
  }>
}

export interface IGeneratePayrollInputDTO extends IPayrollScopeInputDTO {
  month: number
  year: number
  name?: string
}

export interface IUpdateColumnFormulaDTO {
  formula: string | null
  reason: string
}

export interface IUpdateCellFormulaDTO {
  formula: string | null
  reason: string
}

export interface IRecalculatePayrollDTO {
  employeeIds?: string[]
  resetOverrides?: boolean
  reason: string
}

export type PayrollAuditLogWithActor = PayrollAuditLog & {
  actedBy: {
    id: string
    fullName: string
    email: string
  }
}

export interface IUpdatePayrollStatusDTO {
  status: PayrollStatus
  approvedById?: string
  approvedAt?: Date
  paidAt?: Date
  rejectReason?: string | null
}

export interface IPayrollRepository {
  findByPeriod(month: number, year: number, name: string): Promise<Payroll | null>
  findById(id: string): Promise<Payroll | null>
  findAll(filter: { status?: PayrollStatus; year?: number; month?: number }): Promise<Payroll[]>
  updateStatus(id: string, data: IUpdatePayrollStatusDTO): Promise<Payroll>
}

export interface IPayslipRepository {
  findByPayroll(payrollId: string): Promise<PayslipWithDetails[]>
  findByEmployee(employeeId: string): Promise<Payslip[]>
  findOne(payrollId: string, employeeId: string): Promise<PayslipWithDetails | null>
}

export interface IPayrollService {
  previewEligibleEmployees(
    input: IPreviewEligibleEmployeesInputDTO,
  ): Promise<IPreviewEligibleEmployeesResult>
  generatePayroll(
    input: IGeneratePayrollInputDTO | number,
    year?: number,
    name?: string,
    actorId?: string,
  ): Promise<Payroll>
  getPayroll(month: number, year: number, name?: string): Promise<Payroll>
  getPayrollById(id: string): Promise<PayrollMatrixResponse>
  listPayrolls(filter: {
    status?: PayrollStatus
    year?: number
    month?: number
  }): Promise<Payroll[]>
  updateColumnFormula(
    payrollId: string,
    itemId: string,
    dto: IUpdateColumnFormulaDTO,
    actorId: string,
  ): Promise<PayrollMatrixResponse>
  updateCellFormula(
    payrollId: string,
    payslipId: string,
    detailId: string,
    dto: IUpdateCellFormulaDTO,
    actorId: string,
  ): Promise<PayrollMatrixResponse>
  recalculatePayroll(
    payrollId: string,
    dto: IRecalculatePayrollDTO,
    actorId: string,
  ): Promise<PayrollMatrixResponse>
  getAuditLogs(payrollId: string): Promise<PayrollAuditLogWithActor[]>
  submitPayroll(payrollId: string, actorId: string): Promise<Payroll>
  approvePayroll(payrollId: string, approverId: string): Promise<Payroll>
  rejectPayroll(payrollId: string, approverId: string, reason: string): Promise<Payroll>
  reopenPayroll(payrollId: string, actorId: string): Promise<Payroll>
  markPayrollPaid(payrollId: string, actorId: string): Promise<Payroll>
  deletePayroll(payrollId: string, actorId: string): Promise<void>
  getPayslip(payrollId: string, employeeId: string): Promise<PayslipWithDetails>
  getMyPayslips(employeeId: string): Promise<IMyPayslipSummary[]>
  submitMyPayslipFeedback(employeeId: string, data: IPayslipFeedbackDTO): Promise<unknown>
}

// ── Payroll Adjustments (Apply — Bonus / Penalty) ────────────────────────────

export type PayrollAdjustmentWithTargets = PayrollAdjustment & {
  targets: PayrollAdjustmentTarget[]
  createdBy?: { id: string; fullName: string }
}

export interface ICreatePayrollAdjustmentDTO extends IPayrollScopeInputDTO {
  code?: string
  name: string
  periodMonth: number
  periodYear: number
  type: "ADDITION" | "DEDUCTION"
  isTaxable?: boolean
  formula: string
  reason: string
}

export interface IUpdatePayrollAdjustmentDTO extends Partial<ICreatePayrollAdjustmentDTO> {
  isActive?: boolean
}

export interface IPreviewPayrollAdjustmentResult {
  matchedEmployeeCount: number
  sampleAmount: number
  draftPayrollsToSync: Array<{ id: string; name: string; matchedCount: number }>
  lockedPayrollsBlocking: Array<{ id: string; name: string; status: PayrollStatus }>
}

export interface IPayrollAdjustmentService {
  listAdjustments(filter: {
    month?: number
    year?: number
    type?: ComponentType
    search?: string
  }): Promise<PayrollAdjustmentWithTargets[]>
  previewAdjustment(dto: ICreatePayrollAdjustmentDTO): Promise<IPreviewPayrollAdjustmentResult>
  createAdjustment(
    dto: ICreatePayrollAdjustmentDTO,
    actorId: string,
  ): Promise<{ adjustment: PayrollAdjustmentWithTargets; syncedPayrollIds: string[] }>
  updateAdjustment(
    id: string,
    dto: IUpdatePayrollAdjustmentDTO,
    actorId: string,
  ): Promise<{ adjustment: PayrollAdjustmentWithTargets; syncedPayrollIds: string[] }>
  deleteAdjustment(id: string, actorId: string): Promise<{ syncedPayrollIds: string[] }>
}

// ── Salary Advances (Personal Request + Company Batch + Auto-Offset) ─────────

export type SalaryAdvanceWithDetails = SalaryAdvance & {
  employee?: {
    id: string
    fullName: string
    employeeCode: string | null
    email: string
    status: string
    position: string | null
    salaryConfigs?: Array<{ baseSalary: Prisma.Decimal | number }>
  }
  batch?: { id: string; name: string } | null
  approvedBy?: { id: string; fullName: string } | null
  disbursedBy?: { id: string; fullName: string } | null
  deductions?: Array<
    SalaryAdvanceDeduction & {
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
    }
  >
}

export type SalaryAdvanceBatchWithDetails = SalaryAdvanceBatch & {
  targets: SalaryAdvanceBatchTarget[]
  createdBy?: { id: string; fullName: string }
  advances?: SalaryAdvanceWithDetails[]
}

export interface ICreatePersonalAdvanceDTO {
  amount: number
  deductStartMonth: number
  deductStartYear: number
  reason: string
}

export interface ICreateAdvanceBatchDTO extends IPayrollScopeInputDTO {
  name: string
  deductStartMonth: number
  deductStartYear: number
  formula: string
  reason: string
  autoApproveAndDisburse?: boolean
}

export interface IPreviewAdvanceBatchResult {
  matchedEmployees: Array<{
    employeeId: string
    fullName: string
    employeeCode: string | null
    baseSalary: number
    computedAmount: number
  }>
  totalAmount: number
}

export interface IListSalaryAdvancesFilter {
  status?: SalaryAdvanceStatus
  source?: SalaryAdvanceSource
  employeeId?: string
  month?: number
  year?: number
  hasRemainingDebt?: boolean
}

export interface ISalaryAdvanceService {
  listMyAdvances(employeeId: string): Promise<SalaryAdvanceWithDetails[]>
  requestPersonalAdvance(
    employeeId: string,
    dto: ICreatePersonalAdvanceDTO,
  ): Promise<SalaryAdvanceWithDetails>
  cancelPersonalAdvance(id: string, employeeId: string): Promise<SalaryAdvanceWithDetails>
  listAdvances(filter: IListSalaryAdvancesFilter): Promise<SalaryAdvanceWithDetails[]>
  listAdvanceBatches(): Promise<SalaryAdvanceBatchWithDetails[]>
  previewAdvanceBatch(dto: ICreateAdvanceBatchDTO): Promise<IPreviewAdvanceBatchResult>
  createAdvanceBatch(
    dto: ICreateAdvanceBatchDTO,
    actorId: string,
  ): Promise<{ batch: SalaryAdvanceBatchWithDetails; syncedPayrollIds: string[] }>
  approveAdvance(id: string, actorId: string): Promise<SalaryAdvanceWithDetails>
  rejectAdvance(id: string, actorId: string, reason: string): Promise<SalaryAdvanceWithDetails>
  disburseAdvance(
    id: string,
    actorId: string,
  ): Promise<{ advance: SalaryAdvanceWithDetails; syncedPayrollIds: string[] }>
  disburseBatch(
    batchId: string,
    actorId: string,
  ): Promise<{ disbursedCount: number; syncedPayrollIds: string[] }>
  settleOutsidePayroll(
    id: string,
    actorId: string,
    reason: string,
  ): Promise<SalaryAdvanceWithDetails>
  listTerminatedWithDebt(): Promise<SalaryAdvanceWithDetails[]>
}

export type { AdvanceDeductionStatus }
