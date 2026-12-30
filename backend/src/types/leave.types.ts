import type { ILeaveAdjustmentType, ILeaveSession } from "@/configs/entities/leave.config.ts"

import type { EmployeeType, Prisma, WorkScheduleType } from "@prisma/client"

/** Serialized organizational leave policy settings including quota and carry-over formulas. */
export interface ILeavePolicySettingsDTO {
  id: string
  annualQuotaDays: number
  quotaFormula: string
  carryOverEnabled: boolean
  maxCarryOverDays: number | null
  carryOverFormula: string
  carryOverExpiryMonth: number | null
  eligibleEmployeeTypes: EmployeeType[]
  allowBackdatedLeave: boolean
  maxBackdateDays: number
  cutoffMinutesBeforeShift: number
  updatedById: string | null
  updatedAt: string | null
}

export interface IUpdateLeavePolicyDTO {
  annualQuotaDays: number
  quotaFormula: string
  carryOverEnabled: boolean
  maxCarryOverDays?: number | null
  carryOverFormula: string
  carryOverExpiryMonth?: number | null
  eligibleEmployeeTypes: EmployeeType[]
  allowBackdatedLeave: boolean
  maxBackdateDays: number
  cutoffMinutesBeforeShift: number
}

export interface IPreviewLeaveFormulaDTO {
  kind: "QUOTA" | "CARRY_OVER"
  formula: string
  annualQuotaDays?: number
  maxCarryOverDays?: number | null
  hireDate?: string
  year?: number
  prevRemaining?: number
  employeeType?: EmployeeType
  eligibleEmployeeTypes?: EmployeeType[]
}

export interface IPreviewLeaveFormulaResultDTO {
  valid: boolean
  previewValue?: number
  context: Record<string, number>
  error?: string
}

export interface ILeaveBalanceAdjustmentDTO {
  id: string
  employeeId: string
  year: number
  days: number
  type: ILeaveAdjustmentType
  reason: string
  payrollYear: number | null
  payrollMonth: number | null
  createdById: string
  createdByName: string
  createdAt: string
}

export interface ICreateLeaveAdjustmentDTO {
  year: number
  days: number
  type: ILeaveAdjustmentType
  reason: string
  payrollYear?: number | null
  payrollMonth?: number | null
}

export interface ILeaveBalanceSummaryDTO {
  employeeId: string
  year: number
  baseQuotaDays: number
  carryOverDays: number
  adjustmentDays: number
  totalDays: number
  usedDays: number
  pendingDays: number
  remainingDays: number
  isEligible: boolean
  adjustments: ILeaveBalanceAdjustmentDTO[]
}

export interface IEmployeeLeaveBalanceRowDTO {
  employeeId: string
  employeeCode: string | null
  fullName: string
  email: string
  employeeType: EmployeeType
  startDate: string | null
  year: number
  baseQuotaDays: number
  carryOverDays: number
  adjustmentDays: number
  totalDays: number
  usedDays: number
  pendingDays: number
  remainingDays: number
  isEligible: boolean
}

export interface IListLeaveBalancesQueryDTO {
  year: number
  page?: number
  pageSize?: number
  search?: string
  allowedEmployeeIds?: string[]
}

export interface IPaginatedLeaveBalancesResultDTO {
  data: IEmployeeLeaveBalanceRowDTO[]
  meta: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

export interface ILeaveEmployeeSnapshot {
  id: string
  employeeCode?: string | null
  fullName: string
  email: string
  employeeType: EmployeeType
  workScheduleType?: WorkScheduleType
  positionId: string | null
  startDate: Date | null
}

export interface ILeaveYearAllocation {
  year: number
  days: number
}

export interface ILeaveScheduledShiftItem {
  employeeShiftId: string
  shiftId: string
  dateKey: string
  year: number
  startTime: number
  endTime: number
  workDayValue: number
  deductedDays: number
  isHalfDay: boolean
  leaveStartMinute?: number
  leaveEndMinute?: number
}

export interface ILeaveDayCalculationResult {
  totalDays: number
  allocations: ILeaveYearAllocation[]
  matchedShifts: ILeaveScheduledShiftItem[]
}

export interface ILeaveBalanceRow {
  id: string
  employeeId: string
  year: number
  baseQuotaDays: number
  carryOverDays: number
  adjustmentDays: number
  totalDays: number
  usedDays: number
}

export type LeaveDbClient = Prisma.TransactionClient

export interface ILeaveBalanceRepository {
  getPolicy(): Promise<ILeavePolicySettingsDTO | null>
  upsertPolicy(data: IUpdateLeavePolicyDTO, updatedById: string): Promise<ILeavePolicySettingsDTO>
  findEmployeeForLeave(employeeId: string): Promise<ILeaveEmployeeSnapshot | null>
  listActiveEmployeesForLeave(options?: {
    employeeIds?: string[]
    search?: string
  }): Promise<ILeaveEmployeeSnapshot[]>
  findBalance(
    employeeId: string,
    year: number,
    tx?: LeaveDbClient,
  ): Promise<ILeaveBalanceRow | null>
  findBalancesByYear(year: number): Promise<ILeaveBalanceRow[]>
  lockBalanceForUpdate(
    employeeId: string,
    year: number,
    tx: LeaveDbClient,
  ): Promise<ILeaveBalanceRow | null>
  upsertBalance(
    data: {
      employeeId: string
      year: number
      baseQuotaDays: number
      carryOverDays: number
      adjustmentDays?: number
      totalDays: number
      usedDays?: number
    },
    tx?: LeaveDbClient,
  ): Promise<ILeaveBalanceRow>
  incrementUsedDays(
    employeeId: string,
    year: number,
    deltaDays: number,
    tx: LeaveDbClient,
  ): Promise<ILeaveBalanceRow>
  getPendingAllocatedDays(employeeId: string, year: number, tx?: LeaveDbClient): Promise<number>
  getPendingAllocatedDaysByYear(year: number): Promise<Map<string, number>>
  getUsedAllocatedDaysBeforeMonth?(
    employeeId: string,
    year: number,
    cutoffMonth: number,
  ): Promise<number>
  getUsedAllocatedDaysBeforeMonthByYear?(
    year: number,
    cutoffMonth: number,
  ): Promise<Map<string, number>>
  listAdjustments(employeeId: string, year: number): Promise<ILeaveBalanceAdjustmentDTO[]>
  createAdjustment(
    data: {
      employeeId: string
      year: number
      days: number
      type: ILeaveAdjustmentType
      reason: string
      payrollYear: number | null
      payrollMonth: number | null
      createdById: string
    },
    tx: LeaveDbClient,
  ): Promise<ILeaveBalanceAdjustmentDTO>
  getEncashedDaysByEmployeeIds(
    employeeIds: string[],
    year: number,
    month: number,
  ): Promise<Map<string, number>>
  getEmployeeShiftsInRange(
    employeeId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<
    Array<{
      id: string
      shiftId: string
      assignedDate: Date
      shift: {
        startTime: number
        endTime: number
        breakStartTime?: number | null
        breakEndTime?: number | null
        workDayValue: Prisma.Decimal
      }
    }>
  >
  getApplicableHolidayDateKeys(
    employeeId: string,
    positionId: string | null,
    startDate: Date,
    endDate: Date,
  ): Promise<Set<string>>
  hasWorkedAttendanceInRange(employeeId: string, startDate: Date, endDate: Date): Promise<boolean>
  hasLockedPayrollOverlap(
    startDate: Date,
    endDate: Date,
  ): Promise<{ month: number; year: number } | null>
  runInTransaction<T>(fn: (tx: LeaveDbClient) => Promise<T>): Promise<T>
}

export interface ILeaveBalanceService {
  getEffectivePolicy(): Promise<ILeavePolicySettingsDTO>
  updatePolicy(data: IUpdateLeavePolicyDTO, updatedById: string): Promise<ILeavePolicySettingsDTO>
  previewFormula(input: IPreviewLeaveFormulaDTO): Promise<IPreviewLeaveFormulaResultDTO>
  getEmployeeBalance(employeeId: string, year: number): Promise<ILeaveBalanceSummaryDTO>
  getEmployeeBalanceForCaller?(
    callerId: string,
    employeeId: string,
    year: number,
  ): Promise<ILeaveBalanceSummaryDTO>
  listCompanyBalances(
    year: number,
    options?: Omit<IListLeaveBalancesQueryDTO, "year">,
  ): Promise<IEmployeeLeaveBalanceRowDTO[]>
  listCompanyBalancesPaginated?(
    query: IListLeaveBalancesQueryDTO,
  ): Promise<IPaginatedLeaveBalancesResultDTO>
  listCompanyBalancesForCaller?(
    callerId: string,
    query: Omit<IListLeaveBalancesQueryDTO, "allowedEmployeeIds">,
  ): Promise<IPaginatedLeaveBalancesResultDTO>
  createAdjustment(
    employeeId: string,
    input: ICreateLeaveAdjustmentDTO,
    createdById: string,
  ): Promise<ILeaveBalanceAdjustmentDTO>
  calculateLeaveAllocations(
    employeeId: string,
    startDate: Date,
    endDate: Date,
    session: ILeaveSession,
    customWindow?: { startMinute?: number | null; endMinute?: number | null },
  ): Promise<ILeaveDayCalculationResult>
}
