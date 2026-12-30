import {
  type ILeaveSession,
  LEAVE_ADJUSTMENT_TYPE,
  LEAVE_BALANCE_PAGINATION,
  LEAVE_CARRY_OVER_FORMULA_VARS,
  LEAVE_POLICY_DEFAULTS,
  LEAVE_POLICY_SETTINGS_ID,
  LEAVE_QUOTA_FORMULA_VARS,
  LEAVE_SESSION,
} from "@/configs/entities/leave.config.ts"
import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { LEAVE_MESSAGES } from "@/configs/messages/leave.message.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { subordinateResolver } from "@/services/subordinate-resolver.service.ts"
import type { IAuthorizationService } from "@/types/employee.types.ts"
import type {
  ICreateLeaveAdjustmentDTO,
  IEmployeeLeaveBalanceRowDTO,
  ILeaveBalanceAdjustmentDTO,
  ILeaveBalanceRepository,
  ILeaveBalanceRow,
  ILeaveBalanceService,
  ILeaveBalanceSummaryDTO,
  ILeaveDayCalculationResult,
  ILeaveEmployeeSnapshot,
  ILeavePolicySettingsDTO,
  ILeaveScheduledShiftItem,
  ILeaveYearAllocation,
  IListLeaveBalancesQueryDTO,
  IPaginatedLeaveBalancesResultDTO,
  IPreviewLeaveFormulaDTO,
  IPreviewLeaveFormulaResultDTO,
  IUpdateLeavePolicyDTO,
} from "@/types/leave.types.ts"
import { AppError } from "@/utils/error.util.ts"
import { evaluateFormula, validateFormula } from "@/utils/formula-engine.util.ts"
import { DEFAULT_VIRTUAL_SHIFT, computeShiftLeaveWindow } from "@/utils/leave-shift-window.util.ts"
import { PERMISSION_SCOPE, resolvePermissionScope } from "@/utils/scope-resolver.util.ts"
import { getVnDateParts } from "@/utils/vn-time.util.ts"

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
 * Computes completed anniversary years as of `asOfMonthDay` (defaults to `{ month: 1, day: 1 }` of `year`,
 * or `{ month: 12, day: 31 }` / current date when passed by caller) so mid/late-year hires do not receive
 * premature seniority bonuses a full year early.
 */
export function buildLeaveQuotaContext(
  employee: Pick<ILeaveEmployeeSnapshot, "startDate" | "employeeType">,
  year: number,
  policy: Pick<ILeavePolicySettingsDTO, "annualQuotaDays" | "eligibleEmployeeTypes">,
  asOfMonthDay: { month: number; day: number } = { month: 1, day: 1 },
): Record<string, number> {
  const isEligibleType = policy.eligibleEmployeeTypes.includes(employee.employeeType) ? 1 : 0
  const startDate = employee.startDate

  let hireMonth = 1
  let hireDay = 1
  let workedMonthsInYear = 12
  let seniorityYears = 0

  if (startDate) {
    const startYear = startDate.getUTCFullYear()
    const startMonth = startDate.getUTCMonth() + 1
    const startDay = startDate.getUTCDate()

    if (startYear > year) {
      hireMonth = 13
      hireDay = 1
      workedMonthsInYear = 0
      seniorityYears = 0
    } else if (startYear === year) {
      hireMonth = startMonth
      hireDay = startDay
      workedMonthsInYear = hireDay <= 15 ? 12 - hireMonth + 1 : 12 - hireMonth
      seniorityYears = 0
    } else {
      hireMonth = 1
      hireDay = 1
      workedMonthsInYear = 12
      const hasReachedAnniversary =
        asOfMonthDay.month > startMonth ||
        (asOfMonthDay.month === startMonth && asOfMonthDay.day >= startDay)
      seniorityYears = Math.max(0, year - startYear - (hasReachedAnniversary ? 0 : 1))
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
 * FIFO carry-over expiration, partial-shift/holiday-aware day splitting, and audit-safe adjustments.
 *
 * @layer Service
 */
export class LeaveBalanceService implements ILeaveBalanceService {
  constructor(
    private readonly repo: ILeaveBalanceRepository,
    private readonly authService?: Pick<IAuthorizationService, "getAuthorizationContext">,
  ) {}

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
    const targetYear = input.year ?? getVnDateParts().year
    const annualQuotaDays = input.annualQuotaDays ?? policy.annualQuotaDays
    const maxCarryOverDays =
      input.maxCarryOverDays !== undefined ? input.maxCarryOverDays : policy.maxCarryOverDays
    const eligibleEmployeeTypes = input.eligibleEmployeeTypes ?? policy.eligibleEmployeeTypes
    const employeeType = input.employeeType ?? eligibleEmployeeTypes[0] ?? "FULL_TIME"
    const hireDate = input.hireDate
      ? new Date(input.hireDate)
      : new Date(Date.UTC(targetYear, 0, 1))

    if (input.kind === "QUOTA") {
      const context = buildLeaveQuotaContext(
        { startDate: hireDate, employeeType },
        targetYear,
        { annualQuotaDays, eligibleEmployeeTypes },
        { month: 12, day: 31 },
      )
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

    const seniorityContext = buildLeaveQuotaContext(
      { startDate: hireDate, employeeType },
      targetYear,
      { annualQuotaDays, eligibleEmployeeTypes },
      { month: 12, day: 31 },
    )
    const context = buildLeaveCarryOverContext(
      input.prevRemaining ?? 0,
      seniorityContext.seniorityYears,
      { annualQuotaDays, maxCarryOverDays },
    )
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

  private resolveSeniorityReferenceDate(year: number): { month: number; day: number } {
    const vnNow = getVnDateParts()
    if (year < vnNow.year) return { month: 12, day: 31 }
    if (year === vnNow.year) return { month: vnNow.month, day: vnNow.day }
    return { month: 1, day: 1 }
  }

  private computeBaseQuotaDays(
    employee: ILeaveEmployeeSnapshot,
    year: number,
    policy: ILeavePolicySettingsDTO,
  ): { baseQuotaDays: number; isEligible: boolean; seniorityYears: number } {
    const context = buildLeaveQuotaContext(
      employee,
      year,
      policy,
      this.resolveSeniorityReferenceDate(year),
    )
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

  private isCarryOverExpiredForYear(year: number, policy: ILeavePolicySettingsDTO): boolean {
    if (policy.carryOverExpiryMonth === null) return false
    const vnNow = getVnDateParts()
    return vnNow.year > year || (vnNow.year === year && vnNow.month > policy.carryOverExpiryMonth)
  }

  private computeEffectiveCarryOverFromPrev(params: {
    prevBalance: ILeaveBalanceRow | null
    isEligible: boolean
    seniorityYears: number
    policy: ILeavePolicySettingsDTO
    isExpired: boolean
    usedDaysBeforeExpiry: number
  }): number {
    const { prevBalance, isEligible, seniorityYears, policy, isExpired, usedDaysBeforeExpiry } =
      params
    if (!isEligible || !policy.carryOverEnabled || !prevBalance) return 0

    const prevRemaining = Math.max(0, prevBalance.totalDays - prevBalance.usedDays)
    if (prevRemaining <= 0) return 0

    const context = buildLeaveCarryOverContext(prevRemaining, seniorityYears, policy)
    const rawCarryOver = roundDays(evaluateFormula(policy.carryOverFormula, context))
    if (!isExpired) return rawCarryOver

    // FIFO expiration: carry-over days already consumed on or before the expiry month remain credited.
    return roundDays(Math.min(rawCarryOver, Math.max(0, usedDaysBeforeExpiry)))
  }

  /**
   * Ensures a prior-year balance snapshot exists when an employee was already employed in `prevYear`
   * so carry-over is not lost simply because the employee never opened the leave screen in `prevYear`.
   */
  private async ensurePriorYearBalanceIfEmployed(
    employee: ILeaveEmployeeSnapshot,
    prevYear: number,
    policy: ILeavePolicySettingsDTO,
  ): Promise<ILeaveBalanceRow | null> {
    const existingPrev = await this.repo.findBalance(employee.id, prevYear)
    if (existingPrev) return existingPrev

    if (!employee.startDate || employee.startDate.getUTCFullYear() > prevYear) {
      return null
    }

    const { baseQuotaDays } = this.computeBaseQuotaDays(employee, prevYear, policy)
    if (baseQuotaDays <= 0) return null

    return this.repo.upsertBalance({
      employeeId: employee.id,
      year: prevYear,
      baseQuotaDays,
      carryOverDays: 0,
      adjustmentDays: 0,
      totalDays: baseQuotaDays,
      usedDays: 0,
    })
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
    const vnNow = getVnDateParts()
    const existing = await this.repo.findBalance(employeeId, year)
    const isEligible = policy.eligibleEmployeeTypes.includes(employee.employeeType)

    // Historical years preserve their persisted snapshot instead of being overwritten by future policy edits.
    if (year < vnNow.year && existing) {
      const [pendingDays, adjustments] = await Promise.all([
        this.repo.getPendingAllocatedDays(employeeId, year),
        this.repo.listAdjustments(employeeId, year),
      ])
      const safeTotal = roundDays(Math.max(existing.totalDays, existing.usedDays))
      const remainingDays = roundDays(Math.max(0, safeTotal - existing.usedDays - pendingDays))

      return {
        employeeId,
        year,
        baseQuotaDays: existing.baseQuotaDays,
        carryOverDays: existing.carryOverDays,
        adjustmentDays: existing.adjustmentDays,
        totalDays: safeTotal,
        usedDays: existing.usedDays,
        pendingDays: roundDays(pendingDays),
        remainingDays,
        isEligible,
        adjustments,
      }
    }

    const { baseQuotaDays, seniorityYears } = this.computeBaseQuotaDays(employee, year, policy)
    const isExpired = this.isCarryOverExpiredForYear(year, policy)
    const [prevBalance, usedBeforeExpiry] = await Promise.all([
      isEligible && policy.carryOverEnabled
        ? this.ensurePriorYearBalanceIfEmployed(employee, year - 1, policy)
        : Promise.resolve(null),
      isExpired && policy.carryOverExpiryMonth && this.repo.getUsedAllocatedDaysBeforeMonth
        ? this.repo.getUsedAllocatedDaysBeforeMonth(employeeId, year, policy.carryOverExpiryMonth)
        : Promise.resolve(0),
    ])

    const carryOverDays = this.computeEffectiveCarryOverFromPrev({
      prevBalance,
      isEligible,
      seniorityYears,
      policy,
      isExpired,
      usedDaysBeforeExpiry: usedBeforeExpiry,
    })

    const adjustmentDays = existing?.adjustmentDays ?? 0
    const usedDays = existing?.usedDays ?? 0
    // Clamp totalDays >= usedDays to satisfy EmployeeLeaveBalance_days_bounds_check under policy/type changes.
    const totalDays = roundDays(Math.max(usedDays, baseQuotaDays + carryOverDays + adjustmentDays))

    const persisted = await this.repo.upsertBalance({
      employeeId,
      year,
      baseQuotaDays,
      carryOverDays,
      adjustmentDays,
      totalDays,
      usedDays,
    })

    const [pendingDays, adjustments] = await Promise.all([
      this.repo.getPendingAllocatedDays(employeeId, year),
      this.repo.listAdjustments(employeeId, year),
    ])

    const remainingDays = roundDays(
      Math.max(0, persisted.totalDays - persisted.usedDays - pendingDays),
    )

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

  /**
   * Lists workforce leave balances constrained to the caller's RBAC scope (`ALL` vs `SUBORDINATES`).
   *
   * @param callerId - CUID of the authenticated user requesting the balance table.
   * @param query - Year, pagination, and search filters.
   * @returns Paginated employee leave balance rows within the caller's permitted scope.
   */
  async listCompanyBalancesForCaller(
    callerId: string,
    query: Omit<IListLeaveBalancesQueryDTO, "allowedEmployeeIds">,
  ): Promise<IPaginatedLeaveBalancesResultDTO> {
    let allowedEmployeeIds: string[] | undefined
    if (this.authService) {
      const authContext = await this.authService.getAuthorizationContext(callerId)
      const scope = resolvePermissionScope(authContext, PERMISSION_CODE.LEAVE_BALANCE_READ)
      if (scope === PERMISSION_SCOPE.SUBORDINATES) {
        allowedEmployeeIds = await subordinateResolver.getSubordinateIds(callerId)
      }
    }

    return this.listCompanyBalancesPaginated({
      ...query,
      allowedEmployeeIds,
    })
  }

  /**
   * Retrieves a target employee's leave balance after asserting caller visibility scope.
   *
   * @param callerId - CUID of the authenticated caller.
   * @param employeeId - CUID of the employee whose balance is requested.
   * @param year - Calendar year for the balance summary.
   * @returns Employee leave balance summary with adjustments.
   * @throws {AppError} With `403 Forbidden` when caller lacks `ALL` scope and target is not a subordinate or self.
   */
  async getEmployeeBalanceForCaller(
    callerId: string,
    employeeId: string,
    year: number,
  ): Promise<ILeaveBalanceSummaryDTO> {
    if (this.authService && employeeId !== callerId) {
      const authContext = await this.authService.getAuthorizationContext(callerId)
      const scope = resolvePermissionScope(authContext, PERMISSION_CODE.LEAVE_BALANCE_READ)

      if (scope !== PERMISSION_SCOPE.ALL) {
        const isManaged =
          scope === PERMISSION_SCOPE.SUBORDINATES &&
          (await subordinateResolver.isSubordinate(callerId, employeeId))
        if (!isManaged) {
          throw new AppError(
            LEAVE_MESSAGES.ERRORS.SUBORDINATE_FORBIDDEN,
            HttpStatusCode.FORBIDDEN,
            ErrorLayer.SERVICE,
            "FORBIDDEN",
          )
        }
      }
    }

    return this.getEmployeeBalance(employeeId, year)
  }

  async listCompanyBalances(
    year: number,
    options?: Omit<IListLeaveBalancesQueryDTO, "year">,
  ): Promise<IEmployeeLeaveBalanceRowDTO[]> {
    const result = await this.listCompanyBalancesPaginated({
      year,
      ...options,
      page: options?.page ?? 1,
      pageSize: options?.pageSize ?? LEAVE_BALANCE_PAGINATION.MAX_PAGE_SIZE,
    })
    return result.data
  }

  async listCompanyBalancesPaginated(
    query: IListLeaveBalancesQueryDTO,
  ): Promise<IPaginatedLeaveBalancesResultDTO> {
    const { year, search, allowedEmployeeIds } = query
    const page = Math.max(1, query.page ?? LEAVE_BALANCE_PAGINATION.DEFAULT_PAGE)
    const pageSize = Math.min(
      LEAVE_BALANCE_PAGINATION.MAX_PAGE_SIZE,
      Math.max(1, query.pageSize ?? LEAVE_BALANCE_PAGINATION.DEFAULT_PAGE_SIZE),
    )

    if (allowedEmployeeIds && allowedEmployeeIds.length === 0) {
      return {
        data: [],
        meta: { page, pageSize, total: 0, totalPages: 0 },
      }
    }

    const policy = await this.getEffectivePolicy()
    const isExpired = this.isCarryOverExpiredForYear(year, policy)
    const vnNow = getVnDateParts()

    const [employees, balances, prevBalances, pendingMap, usedBeforeExpiryMap] = await Promise.all([
      this.repo.listActiveEmployeesForLeave({ employeeIds: allowedEmployeeIds, search }),
      this.repo.findBalancesByYear(year),
      this.repo.findBalancesByYear(year - 1),
      this.repo.getPendingAllocatedDaysByYear(year),
      isExpired && policy.carryOverExpiryMonth && this.repo.getUsedAllocatedDaysBeforeMonthByYear
        ? this.repo.getUsedAllocatedDaysBeforeMonthByYear(year, policy.carryOverExpiryMonth)
        : Promise.resolve(new Map<string, number>()),
    ])

    const balanceMap = new Map(balances.map((b) => [b.employeeId, b]))
    const prevBalanceMap = new Map(prevBalances.map((b) => [b.employeeId, b]))

    const total = employees.length
    const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize)
    const sliceStart = (page - 1) * pageSize
    const pagedEmployees = employees.slice(sliceStart, sliceStart + pageSize)

    const rows = pagedEmployees.map((emp) => {
      const existing = balanceMap.get(emp.id)
      const isEligible = policy.eligibleEmployeeTypes.includes(emp.employeeType)
      const pendingDays = roundDays(pendingMap.get(emp.id) ?? 0)

      if (year < vnNow.year && existing) {
        const safeTotal = roundDays(Math.max(existing.totalDays, existing.usedDays))
        return {
          employeeId: emp.id,
          employeeCode: emp.employeeCode ?? null,
          fullName: emp.fullName,
          email: emp.email,
          employeeType: emp.employeeType,
          startDate: emp.startDate ? emp.startDate.toISOString().slice(0, 10) : null,
          year,
          baseQuotaDays: existing.baseQuotaDays,
          carryOverDays: existing.carryOverDays,
          adjustmentDays: existing.adjustmentDays,
          totalDays: safeTotal,
          usedDays: existing.usedDays,
          pendingDays,
          remainingDays: roundDays(Math.max(0, safeTotal - existing.usedDays - pendingDays)),
          isEligible,
        }
      }

      const { baseQuotaDays, seniorityYears } = this.computeBaseQuotaDays(emp, year, policy)
      let prevBal = prevBalanceMap.get(emp.id) ?? null
      if (!prevBal && emp.startDate && emp.startDate.getUTCFullYear() <= year - 1) {
        const prevQuota = this.computeBaseQuotaDays(emp, year - 1, policy).baseQuotaDays
        if (prevQuota > 0) {
          prevBal = {
            id: "virtual-prev",
            employeeId: emp.id,
            year: year - 1,
            baseQuotaDays: prevQuota,
            carryOverDays: 0,
            adjustmentDays: 0,
            totalDays: prevQuota,
            usedDays: 0,
          }
        }
      }

      const carryOverDays = this.computeEffectiveCarryOverFromPrev({
        prevBalance: prevBal,
        isEligible,
        seniorityYears,
        policy,
        isExpired,
        usedDaysBeforeExpiry: usedBeforeExpiryMap.get(emp.id) ?? 0,
      })

      const adjustmentDays = existing?.adjustmentDays ?? 0
      const usedDays = existing?.usedDays ?? 0
      const totalDays = roundDays(
        Math.max(usedDays, baseQuotaDays + carryOverDays + adjustmentDays),
      )
      const remainingDays = roundDays(Math.max(0, totalDays - usedDays - pendingDays))

      return {
        employeeId: emp.id,
        employeeCode: emp.employeeCode ?? null,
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

    return {
      data: rows,
      meta: {
        page,
        pageSize,
        total,
        totalPages,
      },
    }
  }

  async createAdjustment(
    employeeId: string,
    input: ICreateLeaveAdjustmentDTO,
    createdById: string,
  ): Promise<ILeaveBalanceAdjustmentDTO> {
    if (employeeId === createdById) {
      throw new AppError(
        LEAVE_MESSAGES.ERRORS.SELF_ADJUSTMENT_FORBIDDEN,
        HttpStatusCode.FORBIDDEN,
        ErrorLayer.SERVICE,
        "SELF_ADJUSTMENT_FORBIDDEN",
      )
    }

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

    if (isEncashment && this.authService) {
      const actorAuth = await this.authService.getAuthorizationContext(createdById)
      if (!actorAuth.permissions.has(PERMISSION_CODE.PAYROLL_UPDATE)) {
        throw new AppError(
          LEAVE_MESSAGES.ERRORS.ENCASHMENT_PERMISSION_REQUIRED,
          HttpStatusCode.FORBIDDEN,
          ErrorLayer.SERVICE,
          "FORBIDDEN",
        )
      }
    }

    const employee = await this.repo.findEmployeeForLeave(employeeId)
    if (!employee) {
      throw new AppError(
        LEAVE_MESSAGES.ERRORS.EMPLOYEE_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "NOT_FOUND",
      )
    }

    if (isEncashment) {
      if (employee.workScheduleType === "PART_TIME" || employee.employeeType === "PART_TIME") {
        throw new AppError(
          LEAVE_MESSAGES.ERRORS.ENCASHMENT_PART_TIME_FORBIDDEN,
          HttpStatusCode.BAD_REQUEST,
          ErrorLayer.SERVICE,
          "ENCASHMENT_PART_TIME_FORBIDDEN",
        )
      }

      const { payrollYear, payrollMonth } = input
      if (!payrollYear || !payrollMonth) {
        throw new AppError(
          LEAVE_MESSAGES.ERRORS.ENCASHMENT_PERIOD_REQUIRED,
          HttpStatusCode.BAD_REQUEST,
          ErrorLayer.SERVICE,
          "VALIDATION_ERROR",
        )
      }

      const periodStart = new Date(Date.UTC(payrollYear, payrollMonth - 1, 1))
      const periodEnd = new Date(Date.UTC(payrollYear, payrollMonth, 0))
      const lockedPayroll = await this.repo.hasLockedPayrollOverlap(periodStart, periodEnd)
      if (lockedPayroll) {
        throw new AppError(
          LEAVE_MESSAGES.ERRORS.PAYROLL_PERIOD_LOCKED(lockedPayroll.month, lockedPayroll.year),
          HttpStatusCode.CONFLICT,
          ErrorLayer.SERVICE,
          "PAYROLL_PERIOD_LOCKED",
        )
      }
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
        const remaining = roundDays(Math.max(0, locked.totalDays - locked.usedDays - pendingDays))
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
   * falling back per unscheduled weekday rather than skipping ungenerated schedule days,
   * and splitting cross-year requests accurately across annual balances.
   */
  async calculateLeaveAllocations(
    employeeId: string,
    startDate: Date,
    endDate: Date,
    session: ILeaveSession,
    customWindow?: { startMinute?: number | null; endMinute?: number | null },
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

    if (!isSingleDay && session !== LEAVE_SESSION.FULL_DAY) {
      throw new AppError(
        LEAVE_MESSAGES.ERRORS.MULTI_DAY_PARTIAL_FORBIDDEN,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "MULTI_DAY_PARTIAL_FORBIDDEN",
      )
    }

    if (session === LEAVE_SESSION.CUSTOM) {
      const startMin = customWindow?.startMinute
      const endMin = customWindow?.endMinute
      if (
        startMin == null ||
        endMin == null ||
        !Number.isInteger(startMin) ||
        !Number.isInteger(endMin) ||
        startMin < 0 ||
        endMin > 1440 ||
        endMin <= startMin
      ) {
        throw new AppError(
          LEAVE_MESSAGES.ERRORS.CUSTOM_WINDOW_INVALID,
          HttpStatusCode.BAD_REQUEST,
          ErrorLayer.SERVICE,
          "CUSTOM_WINDOW_INVALID",
        )
      }
    }

    const [shifts, holidayKeys] = await Promise.all([
      this.repo.getEmployeeShiftsInRange(employeeId, startUtc, endUtc),
      this.repo.getApplicableHolidayDateKeys(employeeId, employee.positionId, startUtc, endUtc),
    ])

    const shiftsByDate = new Map<string, typeof shifts>()
    for (const s of shifts) {
      const key = toUtcDateKey(s.assignedDate)
      const list = shiftsByDate.get(key) ?? []
      list.push(s)
      shiftsByDate.set(key, list)
    }

    const byYear = new Map<number, number>()
    const matchedShifts: ILeaveScheduledShiftItem[] = []

    const cursor = new Date(startUtc)
    while (cursor <= endUtc) {
      const dateKey = toUtcDateKey(cursor)
      const year = cursor.getUTCFullYear()

      if (!holidayKeys.has(dateKey)) {
        const dayShifts = shiftsByDate.get(dateKey)
        if (dayShifts && dayShifts.length > 0) {
          for (const s of dayShifts) {
            const workDayValue = Number(s.shift.workDayValue)
            const windowResult = computeShiftLeaveWindow(
              {
                startTime: s.shift.startTime,
                endTime: s.shift.endTime,
                breakStartTime: s.shift.breakStartTime,
                breakEndTime: s.shift.breakEndTime,
                workDayValue,
              },
              session,
              customWindow,
            )
            if (windowResult.deductedDays > 0) {
              byYear.set(year, roundDays((byYear.get(year) ?? 0) + windowResult.deductedDays))
              matchedShifts.push({
                employeeShiftId: s.id,
                shiftId: s.shiftId,
                dateKey,
                year,
                startTime: s.shift.startTime,
                endTime: s.shift.endTime,
                workDayValue,
                deductedDays: windowResult.deductedDays,
                isHalfDay: !windowResult.isFullShiftLeave,
                leaveStartMinute: windowResult.leaveStartMinute,
                leaveEndMinute: windowResult.leaveEndMinute,
              })
            }
          }
        } else {
          // Per-day fallback when shifts have not been materialized for this date yet (Mon–Fri).
          const dow = cursor.getUTCDay()
          if (dow !== 0 && dow !== 6) {
            const windowResult = computeShiftLeaveWindow(
              DEFAULT_VIRTUAL_SHIFT,
              session,
              customWindow,
            )
            if (windowResult.deductedDays > 0) {
              byYear.set(year, roundDays((byYear.get(year) ?? 0) + windowResult.deductedDays))
            }
          }
        }
      }

      cursor.setUTCDate(cursor.getUTCDate() + 1)
    }

    const allocations: ILeaveYearAllocation[] = [...byYear.entries()]
      .sort(([a], [b]) => a - b)
      .map(([year, days]) => ({ year, days: roundDays(days) }))

    const totalDays = roundDays(allocations.reduce((sum, item) => sum + item.days, 0))
    return { totalDays, allocations, matchedShifts }
  }
}
