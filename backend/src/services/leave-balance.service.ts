import {
  type ILeaveSession,
  LEAVE_ADJUSTMENT_TYPE,
  LEAVE_CARRY_OVER_FORMULA_VARS,
  LEAVE_POLICY_DEFAULTS,
  LEAVE_POLICY_SETTINGS_ID,
  LEAVE_QUOTA_FORMULA_VARS,
  LEAVE_SESSION,
} from "@/configs/entities/leave.config.ts"
import { LEAVE_MESSAGES } from "@/configs/messages/leave.message.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import type {
  ICreateLeaveAdjustmentDTO,
  IEmployeeLeaveBalanceRowDTO,
  ILeaveBalanceAdjustmentDTO,
  ILeaveBalanceRepository,
  ILeaveBalanceService,
  ILeaveBalanceSummaryDTO,
  ILeaveDayCalculationResult,
  ILeaveEmployeeSnapshot,
  ILeavePolicySettingsDTO,
  ILeaveScheduledShiftItem,
  ILeaveYearAllocation,
  IPreviewLeaveFormulaDTO,
  IPreviewLeaveFormulaResultDTO,
  IUpdateLeavePolicyDTO,
} from "@/types/leave.types.ts"
import { AppError } from "@/utils/error.util.ts"
import { evaluateFormula, validateFormula } from "@/utils/formula-engine.util.ts"

function roundDays(value: number): number {
  return Math.round(Math.max(0, value) * 100) / 100
}

function toUtcDateKey(date: Date): string {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  const day = String(date.getUTCDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

/**
 * Pure helper computing formula variables for an employee's annual leave entitlement.
 */
export function buildLeaveQuotaContext(
  employee: Pick<ILeaveEmployeeSnapshot, "startDate" | "employeeType">,
  year: number,
  policy: Pick<ILeavePolicySettingsDTO, "annualQuotaDays" | "eligibleEmployeeTypes">,
): Record<string, number> {
  const isEligibleType = policy.eligibleEmployeeTypes.includes(employee.employeeType) ? 1 : 0
  const startDate = employee.startDate

  let hireMonth = 1
  let hireDay = 1
  let workedMonthsInYear = 12
  let seniorityYears = 0

  if (startDate) {
    const startYear = startDate.getUTCFullYear()
    if (startYear > year) {
      hireMonth = 13
      hireDay = 1
      workedMonthsInYear = 0
      seniorityYears = 0
    } else if (startYear === year) {
      hireMonth = startDate.getUTCMonth() + 1
      hireDay = startDate.getUTCDate()
      workedMonthsInYear = hireDay <= 15 ? 12 - hireMonth + 1 : 12 - hireMonth
      seniorityYears = 0
    } else {
      hireMonth = 1
      hireDay = 1
      workedMonthsInYear = 12
      seniorityYears = year - startYear
    }
  }

  return {
    annualBase: policy.annualQuotaDays,
    hireMonth,
    hireDay,
    workedMonthsInYear,
    seniorityYears,
    isEligibleType,
  }
}

/**
 * Pure helper computing formula variables for carry-over leave calculation.
 */
export function buildLeaveCarryOverContext(
  prevRemaining: number,
  seniorityYears: number,
  policy: Pick<ILeavePolicySettingsDTO, "annualQuotaDays" | "maxCarryOverDays">,
): Record<string, number> {
  return {
    prevRemaining: Math.max(0, prevRemaining),
    maxCarryOver: policy.maxCarryOverDays ?? Math.max(0, prevRemaining),
    annualBase: policy.annualQuotaDays,
    seniorityYears: Math.max(0, seniorityYears),
  }
}

/**
 * Service encapsulating formula-driven leave policy configuration, balance calculation,
 * shift-weighted/holiday-aware day splitting, and audit-safe adjustment/encashment ledger.
 */
export class LeaveBalanceService implements ILeaveBalanceService {
  constructor(private readonly repo: ILeaveBalanceRepository) {}

  async getEffectivePolicy(): Promise<ILeavePolicySettingsDTO> {
    const existing = await this.repo.getPolicy()
    if (existing) return existing

    return {
      id: LEAVE_POLICY_SETTINGS_ID,
      annualQuotaDays: LEAVE_POLICY_DEFAULTS.ANNUAL_QUOTA_DAYS,
      quotaFormula: LEAVE_POLICY_DEFAULTS.QUOTA_FORMULA,
      carryOverEnabled: LEAVE_POLICY_DEFAULTS.CARRY_OVER_ENABLED,
      maxCarryOverDays: LEAVE_POLICY_DEFAULTS.MAX_CARRY_OVER_DAYS,
      carryOverFormula: LEAVE_POLICY_DEFAULTS.CARRY_OVER_FORMULA,
      carryOverExpiryMonth: LEAVE_POLICY_DEFAULTS.CARRY_OVER_EXPIRY_MONTH,
      eligibleEmployeeTypes: [...LEAVE_POLICY_DEFAULTS.ELIGIBLE_EMPLOYEE_TYPES],
      allowBackdatedLeave: LEAVE_POLICY_DEFAULTS.ALLOW_BACKDATED_LEAVE,
      maxBackdateDays: LEAVE_POLICY_DEFAULTS.MAX_BACKDATE_DAYS,
      cutoffMinutesBeforeShift: LEAVE_POLICY_DEFAULTS.CUTOFF_MINUTES_BEFORE_SHIFT,
      updatedById: null,
      updatedAt: null,
    }
  }

  async updatePolicy(
    data: IUpdateLeavePolicyDTO,
    updatedById: string,
  ): Promise<ILeavePolicySettingsDTO> {
    const quotaSampleContext = buildLeaveQuotaContext(
      { startDate: new Date(Date.UTC(2026, 0, 1)), employeeType: data.eligibleEmployeeTypes[0] },
      2026,
      data,
    )
    const quotaCheck = validateFormula(data.quotaFormula, quotaSampleContext, {
      allowedVariables: LEAVE_QUOTA_FORMULA_VARS,
    })
    if (!quotaCheck.valid) {
      throw new AppError(
        LEAVE_MESSAGES.ERRORS.INVALID_QUOTA_FORMULA(quotaCheck.error ?? "Invalid syntax"),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "INVALID_FORMULA",
      )
    }

    const carrySampleContext = buildLeaveCarryOverContext(3, 2, {
      annualQuotaDays: data.annualQuotaDays,
      maxCarryOverDays: data.maxCarryOverDays ?? null,
    })
    const carryCheck = validateFormula(data.carryOverFormula, carrySampleContext, {
      allowedVariables: LEAVE_CARRY_OVER_FORMULA_VARS,
    })
    if (!carryCheck.valid) {
      throw new AppError(
        LEAVE_MESSAGES.ERRORS.INVALID_CARRY_OVER_FORMULA(carryCheck.error ?? "Invalid syntax"),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "INVALID_FORMULA",
      )
    }

    return this.repo.upsertPolicy(data, updatedById)
  }

  async previewFormula(input: IPreviewLeaveFormulaDTO): Promise<IPreviewLeaveFormulaResultDTO> {
    const policy = await this.getEffectivePolicy()
    const targetYear = input.year ?? new Date().getUTCFullYear()
    const annualQuotaDays = input.annualQuotaDays ?? policy.annualQuotaDays
    const maxCarryOverDays =
      input.maxCarryOverDays !== undefined ? input.maxCarryOverDays : policy.maxCarryOverDays
    const eligibleEmployeeTypes = input.eligibleEmployeeTypes ?? policy.eligibleEmployeeTypes
    const employeeType = input.employeeType ?? eligibleEmployeeTypes[0] ?? "FULL_TIME"
    const hireDate = input.hireDate
      ? new Date(input.hireDate)
      : new Date(Date.UTC(targetYear, 0, 1))

    if (input.kind === "QUOTA") {
      const context = buildLeaveQuotaContext({ startDate: hireDate, employeeType }, targetYear, {
        annualQuotaDays,
        eligibleEmployeeTypes,
      })
      const result = validateFormula(input.formula, context, {
        allowedVariables: LEAVE_QUOTA_FORMULA_VARS,
      })
      return {
        valid: result.valid,
        previewValue:
          result.previewValue !== undefined
            ? roundDays(result.previewValue * context.isEligibleType)
            : undefined,
        context,
        error: result.error,
      }
    }

    const seniorityYears = Math.max(0, targetYear - hireDate.getUTCFullYear())
    const context = buildLeaveCarryOverContext(input.prevRemaining ?? 0, seniorityYears, {
      annualQuotaDays,
      maxCarryOverDays,
    })
    const result = validateFormula(input.formula, context, {
      allowedVariables: LEAVE_CARRY_OVER_FORMULA_VARS,
    })
    return {
      valid: result.valid,
      previewValue: result.previewValue !== undefined ? roundDays(result.previewValue) : undefined,
      context,
      error: result.error,
    }
  }

  private computeBaseQuotaDays(
    employee: ILeaveEmployeeSnapshot,
    year: number,
    policy: ILeavePolicySettingsDTO,
  ): { baseQuotaDays: number; isEligible: boolean; seniorityYears: number } {
    const context = buildLeaveQuotaContext(employee, year, policy)
    if (!context.isEligibleType) {
      return { baseQuotaDays: 0, isEligible: false, seniorityYears: context.seniorityYears }
    }
    const evaluated = evaluateFormula(policy.quotaFormula, context)
    return {
      baseQuotaDays: roundDays(evaluated),
      isEligible: true,
      seniorityYears: context.seniorityYears,
    }
  }

  private async computeCarryOverDays(
    employee: ILeaveEmployeeSnapshot,
    year: number,
    policy: ILeavePolicySettingsDTO,
    seniorityYears: number,
  ): Promise<number> {
    if (!policy.carryOverEnabled) return 0
    if (policy.carryOverExpiryMonth) {
      const now = new Date()
      if (now.getUTCFullYear() === year && now.getUTCMonth() + 1 > policy.carryOverExpiryMonth) {
        return 0
      }
    }
    const prevBalance = await this.repo.findBalance(employee.id, year - 1)
    if (!prevBalance) return 0
    const prevRemaining = Math.max(0, prevBalance.totalDays - prevBalance.usedDays)
    if (prevRemaining <= 0) return 0

    const context = buildLeaveCarryOverContext(prevRemaining, seniorityYears, policy)
    return roundDays(evaluateFormula(policy.carryOverFormula, context))
  }

  async getEmployeeBalance(employeeId: string, year: number): Promise<ILeaveBalanceSummaryDTO> {
    const employee = await this.repo.findEmployeeForLeave(employeeId)
    if (!employee) {
      throw new AppError(
        LEAVE_MESSAGES.ERRORS.EMPLOYEE_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "NOT_FOUND",
      )
    }

    const policy = await this.getEffectivePolicy()
    const { baseQuotaDays, isEligible, seniorityYears } = this.computeBaseQuotaDays(
      employee,
      year,
      policy,
    )
    const carryOverDays = isEligible
      ? await this.computeCarryOverDays(employee, year, policy, seniorityYears)
      : 0

    const existing = await this.repo.findBalance(employeeId, year)
    const adjustmentDays = existing?.adjustmentDays ?? 0
    const totalDays = roundDays(baseQuotaDays + carryOverDays + adjustmentDays)

    const persisted = await this.repo.upsertBalance({
      employeeId,
      year,
      baseQuotaDays,
      carryOverDays,
      adjustmentDays,
      totalDays,
      usedDays: existing?.usedDays ?? 0,
    })

    const [pendingDays, adjustments] = await Promise.all([
      this.repo.getPendingAllocatedDays(employeeId, year),
      this.repo.listAdjustments(employeeId, year),
    ])

    const remainingDays = roundDays(persisted.totalDays - persisted.usedDays - pendingDays)

    return {
      employeeId,
      year,
      baseQuotaDays: persisted.baseQuotaDays,
      carryOverDays: persisted.carryOverDays,
      adjustmentDays: persisted.adjustmentDays,
      totalDays: persisted.totalDays,
      usedDays: persisted.usedDays,
      pendingDays: roundDays(pendingDays),
      remainingDays,
      isEligible,
      adjustments,
    }
  }

  async listCompanyBalances(year: number): Promise<IEmployeeLeaveBalanceRowDTO[]> {
    const [policy, employees, balances, prevBalances, pendingMap] = await Promise.all([
      this.getEffectivePolicy(),
      this.repo.listActiveEmployeesForLeave(),
      this.repo.findBalancesByYear(year),
      this.repo.findBalancesByYear(year - 1),
      this.repo.getPendingAllocatedDaysByYear(year),
    ])

    const balanceMap = new Map(balances.map((b) => [b.employeeId, b]))
    const prevBalanceMap = new Map(prevBalances.map((b) => [b.employeeId, b]))
    const now = new Date()
    const isCarryOverExpired =
      policy.carryOverExpiryMonth !== null &&
      now.getUTCFullYear() === year &&
      now.getUTCMonth() + 1 > policy.carryOverExpiryMonth

    return employees.map((emp) => {
      const { baseQuotaDays, isEligible, seniorityYears } = this.computeBaseQuotaDays(
        emp,
        year,
        policy,
      )
      const prevBal = prevBalanceMap.get(emp.id)
      const prevRemaining = prevBal ? Math.max(0, prevBal.totalDays - prevBal.usedDays) : 0
      const carryOverDays =
        isEligible && policy.carryOverEnabled && !isCarryOverExpired && prevRemaining > 0
          ? roundDays(
              evaluateFormula(
                policy.carryOverFormula,
                buildLeaveCarryOverContext(prevRemaining, seniorityYears, policy),
              ),
            )
          : 0

      const existing = balanceMap.get(emp.id)
      const adjustmentDays = existing?.adjustmentDays ?? 0
      const usedDays = existing?.usedDays ?? 0
      const totalDays = roundDays(baseQuotaDays + carryOverDays + adjustmentDays)
      const pendingDays = roundDays(pendingMap.get(emp.id) ?? 0)
      const remainingDays = roundDays(totalDays - usedDays - pendingDays)

      return {
        employeeId: emp.id,
        fullName: emp.fullName,
        email: emp.email,
        employeeType: emp.employeeType,
        startDate: emp.startDate ? emp.startDate.toISOString().slice(0, 10) : null,
        year,
        baseQuotaDays,
        carryOverDays,
        adjustmentDays,
        totalDays,
        usedDays,
        pendingDays,
        remainingDays,
        isEligible,
      }
    })
  }

  async createAdjustment(
    employeeId: string,
    input: ICreateLeaveAdjustmentDTO,
    createdById: string,
  ): Promise<ILeaveBalanceAdjustmentDTO> {
    if (input.days === 0 || !Number.isFinite(input.days)) {
      throw new AppError(
        LEAVE_MESSAGES.ERRORS.INVALID_ADJUSTMENT_DAYS,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "VALIDATION_ERROR",
      )
    }

    const isEncashment = input.type === LEAVE_ADJUSTMENT_TYPE.ENCASHMENT
    if (isEncashment && (!input.payrollYear || !input.payrollMonth)) {
      throw new AppError(
        LEAVE_MESSAGES.ERRORS.ENCASHMENT_PERIOD_REQUIRED,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "VALIDATION_ERROR",
      )
    }

    // Encashment always deducts from the leave balance regardless of input sign.
    const signedDays = isEncashment ? -Math.abs(input.days) : input.days

    // Ensure the balance record exists with latest policy base quota before locking.
    await this.getEmployeeBalance(employeeId, input.year)

    return this.repo.runInTransaction(async (tx) => {
      const locked = await this.repo.lockBalanceForUpdate(employeeId, input.year, tx)
      if (!locked) {
        throw new AppError(
          LEAVE_MESSAGES.ERRORS.EMPLOYEE_NOT_FOUND,
          HttpStatusCode.NOT_FOUND,
          ErrorLayer.SERVICE,
          "NOT_FOUND",
        )
      }

      if (signedDays < 0) {
        const pendingDays = await this.repo.getPendingAllocatedDays(employeeId, input.year, tx)
        const remaining = roundDays(locked.totalDays - locked.usedDays - pendingDays)
        const deductAmount = Math.abs(signedDays)
        if (deductAmount > remaining) {
          throw new AppError(
            LEAVE_MESSAGES.ERRORS.INSUFFICIENT_BALANCE_FOR_ADJUSTMENT(remaining, deductAmount),
            HttpStatusCode.BAD_REQUEST,
            ErrorLayer.SERVICE,
            "INSUFFICIENT_LEAVE_BALANCE",
          )
        }
      }

      return this.repo.createAdjustment(
        {
          employeeId,
          year: input.year,
          days: signedDays,
          type: input.type,
          reason: input.reason.trim(),
          payrollYear: isEncashment ? (input.payrollYear ?? null) : null,
          payrollMonth: isEncashment ? (input.payrollMonth ?? null) : null,
          createdById,
        },
        tx,
      )
    })
  }

  /**
   * Calculates shift-weighted, holiday-excluding leave days across `[startDate, endDate]`,
   * automatically splitting across calendar years for cross-year requests.
   */
  async calculateLeaveAllocations(
    employeeId: string,
    startDate: Date,
    endDate: Date,
    session: ILeaveSession,
  ): Promise<ILeaveDayCalculationResult> {
    const employee = await this.repo.findEmployeeForLeave(employeeId)
    if (!employee) {
      throw new AppError(
        LEAVE_MESSAGES.ERRORS.EMPLOYEE_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "NOT_FOUND",
      )
    }

    const startUtc = new Date(
      Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), startDate.getUTCDate()),
    )
    const endUtc = new Date(
      Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate()),
    )
    const isSingleDay = toUtcDateKey(startUtc) === toUtcDateKey(endUtc)
    const isHalfDay = isSingleDay && session !== LEAVE_SESSION.FULL_DAY

    const [shifts, holidayKeys] = await Promise.all([
      this.repo.getEmployeeShiftsInRange(employeeId, startUtc, endUtc),
      this.repo.getApplicableHolidayDateKeys(employeeId, employee.positionId, startUtc, endUtc),
    ])

    const byYear = new Map<number, number>()
    const matchedShifts: ILeaveScheduledShiftItem[] = []

    if (shifts.length > 0) {
      for (const s of shifts) {
        const dateKey = toUtcDateKey(s.assignedDate)
        if (holidayKeys.has(dateKey)) continue
        const year = s.assignedDate.getUTCFullYear()
        const workDayValue = Number(s.shift.workDayValue)
        const deductedDays = isHalfDay ? roundDays(workDayValue / 2) : roundDays(workDayValue)
        byYear.set(year, roundDays((byYear.get(year) ?? 0) + deductedDays))
        matchedShifts.push({
          employeeShiftId: s.id,
          shiftId: s.shiftId,
          dateKey,
          year,
          startTime: s.shift.startTime,
          endTime: s.shift.endTime,
          workDayValue,
          deductedDays,
          isHalfDay,
        })
      }
    } else {
      // Fallback when shifts have not been generated yet: Mon–Fri excluding holidays.
      const cursor = new Date(startUtc)
      while (cursor <= endUtc) {
        const dow = cursor.getUTCDay()
        const dateKey = toUtcDateKey(cursor)
        if (dow !== 0 && dow !== 6 && !holidayKeys.has(dateKey)) {
          const year = cursor.getUTCFullYear()
          const deductedDays = isHalfDay ? 0.5 : 1
          byYear.set(year, roundDays((byYear.get(year) ?? 0) + deductedDays))
        }
        cursor.setUTCDate(cursor.getUTCDate() + 1)
      }
    }

    const allocations: ILeaveYearAllocation[] = [...byYear.entries()]
      .sort(([a], [b]) => a - b)
      .map(([year, days]) => ({ year, days: roundDays(days) }))

    const totalDays = roundDays(allocations.reduce((sum, item) => sum + item.days, 0))
    return { totalDays, allocations, matchedShifts }
  }
}
