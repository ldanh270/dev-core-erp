import { APPLICATION_STATUS, ATTENDANCE_STATUS } from "@/configs/entities/attendance.config.ts"
import { EMPLOYEE_STATUS } from "@/configs/entities/employee.config.ts"
import { LEAVE_ADJUSTMENT_TYPE } from "@/configs/entities/leave.config.ts"
import {
  PART_TIME_PROJECT_PAY_COMPONENT,
  PAYROLL_STATUS,
  SALARY_COMPONENT_TYPES,
  generateDefaultPayrollName,
} from "@/configs/entities/payroll.config.ts"
import { SPENT_TIME_WORK_TIME_TYPE } from "@/configs/entities/project.config.ts"
import { PAYROLL_MESSAGES } from "@/configs/messages/payroll.message"
import { ATTENDANCE_TIME_RULES, WORKING_SHIFT_RULES } from "@/configs/rules/attendance.config.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import type { PayrollNotificationService } from "@/services/payroll-notification.service.ts"
import { IAttendanceRecordDTO, IAttendanceRepository } from "@/types/attendance.types.ts"
import { IEmployeeRepository } from "@/types/employee.types.ts"
import {
  EmployeeSalaryConfigWithTemplate,
  IEmployeeSalaryConfigRepository,
  IMyPayslipSummary,
  IPayrollRepository,
  IPayrollService,
  IPayslipDailyWorkLog,
  IPayslipFeedbackDTO,
  IPayslipRepository,
  PayrollWithPayslips,
  PayslipWithDetails,
} from "@/types/payroll.types.ts"
import { IApprovedSpentTimePayrollRow, ISpentTimeRepository } from "@/types/spent-time.types.ts"
import { getAttendanceDateOnly } from "@/utils/attendance/attendance-time-zone.util.ts"
import { isPartTimeWorkSchedule } from "@/utils/employee/is-part-time-work-schedule.util.ts"
import { AppError } from "@/utils/error.util.ts"
import { evaluateFormula } from "@/utils/formula-engine.util.ts"
import { logger } from "@/utils/logger.util.ts"
import { resolveExcusedAttendanceMinutes } from "@/utils/payroll/resolve-excused-attendance-minutes.util.ts"
import {
  pickPartTimePayrollContext,
  resolvePartTimePayrollVariables,
} from "@/utils/payroll/resolve-part-time-payroll-variables.util.ts"

import {
  Application,
  ApplicationType,
  ComponentType,
  Payroll,
  PayrollStatus,
  Payslip,
  Prisma,
  PrismaClient,
} from "@prisma/client"

const PAYROLL_TX_MAX_WAIT_MS = 10_000
const PAYROLL_TX_TIMEOUT_MS = 30_000
const MAX_ACTIVE_EMPLOYEES_FALLBACK_LIMIT = 100_000
const DEFAULT_STANDARD_WORKING_DAYS = 22

function roundWorkDays(value: number): number {
  return Math.round(value * 100) / 100
}

function resolveShiftWorkDayValue(record: IAttendanceRecordDTO): number {
  const parsed = Number(
    record.employeeShift?.shift?.workDayValue ?? WORKING_SHIFT_RULES.DEFAULT_WORK_DAY_VALUE,
  )
  return Number.isFinite(parsed) && parsed > 0 ? parsed : WORKING_SHIFT_RULES.DEFAULT_WORK_DAY_VALUE
}

function orderComponentsAdditionsFirst<T extends { component: { type: ComponentType } }>(
  components: readonly T[],
): T[] {
  return [...components].sort((a, b) => {
    const aOrder = a.component.type === SALARY_COMPONENT_TYPES[0] ? 0 : 1
    const bOrder = b.component.type === SALARY_COMPONENT_TYPES[0] ? 0 : 1
    return aOrder - bOrder
  })
}

type ComputedPayslipDraftBase = {
  employeeId: string
  salaryConfigId: string
  totalAdditions: number
  totalDeductions: number
  netSalary: number
  workingDays: number
  absentDays: number
  overtimeMinutes: number
}

type PayslipDetailDraft = { name: string; type: ComponentType; value: number }
type ComputedPayslipDraft = ComputedPayslipDraftBase &
  (
    | { kind: "template"; details: Array<PayslipDetailDraft & { componentId: string }> }
    | { kind: "part_time_project"; componentCreatorId: string; details: PayslipDetailDraft[] }
  )

// Payroll settings are read through this narrow port by HTTP routes and cron wiring.
interface IPayrollSettingsRepository {
  findGlobal(): Promise<{ triggerDay: number }>
}

/**
 * Manages payroll generation, approval, and employee payslips.
 */
export class PayrollService implements IPayrollService {
  /**
   * Sets up payroll generation and optional notification delivery after commit.
   *
   * @param {IPayrollRepository} payrollRepo - Payroll storage and lookup.
   * @param {IPayslipRepository} payslipRepo - Employee payslip storage.
   * @param {IEmployeeSalaryConfigRepository} salaryConfigRepo - Employee salary configuration.
   * @param {IAttendanceRepository} attendanceRepo - Attendance records used in payroll.
   * @param {IEmployeeRepository} employeeRepo - Employee lookup for payroll eligibility.
   * @param {ISpentTimeRepository} spentTimeRepo - Work logs used in payroll.
   * @param {IPayrollSettingsRepository} settingsRepo - Payroll cycle settings.
   * @param {PrismaClient} prisma - Client used to commit payroll and payslips together.
   * @param {Pick<PayrollNotificationService, "notifyGeneratedPayroll">} [notifications] - Publisher invoked after a successful commit.
   */
  constructor(
    private payrollRepo: IPayrollRepository,
    private payslipRepo: IPayslipRepository,
    private salaryConfigRepo: IEmployeeSalaryConfigRepository,
    private attendanceRepo: IAttendanceRepository,
    private employeeRepo: IEmployeeRepository,
    private spentTimeRepo: ISpentTimeRepository,
    private settingsRepo: IPayrollSettingsRepository,
    private prisma: PrismaClient,
    private readonly notifications?: Pick<PayrollNotificationService, "notifyGeneratedPayroll">,
  ) {}

  /**
   * Creates payroll and payslips in one transaction before notifying recipients.
   *
   * @param {number} month - Payroll month.
   * @param {number} year - Payroll year.
   * @param {string} [name] - Optional name for the payroll record.
   * @returns {Promise<Payroll>} The committed payroll.
   * @throws {AppError} If payroll business rules prevent generation.
   */
  async generatePayroll(month: number, year: number, name?: string): Promise<Payroll> {
    if (
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12 ||
      !Number.isInteger(year) ||
      year < 2000 ||
      year > 2100
    ) {
      throw new AppError(
        "Invalid payroll month or year",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    const finalName = name || generateDefaultPayrollName(month, year)

    // Phase 1: Batch reads (outside transaction)
    const existing = await this.payrollRepo.findByPeriod(month, year, finalName)
    if (existing) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_ALREADY_EXISTS,
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
      )
    }

    const employees = this.employeeRepo.listActiveForPayroll
      ? await this.employeeRepo.listActiveForPayroll()
      : (
          await this.employeeRepo.listEmployeesPaginated({
            status: EMPLOYEE_STATUS.ACTIVE,
            limit: MAX_ACTIVE_EMPLOYEES_FALLBACK_LIMIT,
          })
        ).data

    const periodStart = new Date(Date.UTC(year, month - 1, 1))
    const periodEnd = new Date(Date.UTC(year, month, 0))

    const allEmployeeIds = employees.map((e) => e.id)
    const ptEmployeeIds: string[] = []
    const ftEmployeeIds: string[] = []
    for (const employee of employees) {
      if (isPartTimeWorkSchedule(employee)) {
        ptEmployeeIds.push(employee.id)
      } else {
        ftEmployeeIds.push(employee.id)
      }
    }

    const [
      globalVariables,
      allApprovedApps,
      configsByEmployeeId,
      allAttendanceRecords,
      spentTimeByEmployeeId,
      encashedLeaveDaysByEmployeeId,
    ] = await Promise.all([
      this.prisma.salaryVariable.findMany({
        where: { isActive: true },
      }),
      ftEmployeeIds.length > 0
        ? this.prisma.application.findMany({
            where: {
              employeeId: { in: ftEmployeeIds },
              status: APPLICATION_STATUS.APPROVED,
              type: {
                in: [ApplicationType.LEAVE, ApplicationType.LATE_EARLY, ApplicationType.REGIME],
              },
              startDate: { lte: periodEnd },
              endDate: { gte: periodStart },
            },
            include: { leaveDetail: true, lateEarlyDetail: true, regimeDetail: true },
          })
        : Promise.resolve([]),
      this.loadActiveSalaryConfigsMap(allEmployeeIds, periodStart),
      ftEmployeeIds.length > 0
        ? this.attendanceRepo.queryRecords({
            employeeIds: ftEmployeeIds,
            startDate: periodStart.toISOString(),
            endDate: periodEnd.toISOString(),
          })
        : Promise.resolve([]),
      this.loadApprovedSpentTimeMap(ptEmployeeIds, periodStart, periodEnd),
      this.loadEncashedLeaveDaysMap(ftEmployeeIds, year, month),
    ])

    const variablesContext: Record<string, number> = Object.fromEntries(
      globalVariables.map((variable) => [variable.code, Number(variable.value)]),
    )

    const appsByEmployeeId = new Map<string, typeof allApprovedApps>()
    for (const app of allApprovedApps) {
      const bucket = appsByEmployeeId.get(app.employeeId) ?? []
      bucket.push(app)
      appsByEmployeeId.set(app.employeeId, bucket)
    }

    const attendanceByEmployeeId = new Map<string, IAttendanceRecordDTO[]>()
    for (const record of allAttendanceRecords ?? []) {
      const bucket = attendanceByEmployeeId.get(record.employeeId) ?? []
      bucket.push(record)
      attendanceByEmployeeId.set(record.employeeId, bucket)
    }

    // Compute all payslips in memory before opening the DB write transaction
    const payslipDrafts: ComputedPayslipDraft[] = []
    let totalAmount = new Prisma.Decimal(0)

    for (const employee of employees) {
      const config = configsByEmployeeId.get(employee.id)
      if (!config) {
        logger.warn(`[PayrollService] No active config for employee ${employee.id}`)
        continue
      }

      if (isPartTimeWorkSchedule(employee)) {
        const ptDraft = this.computePartTimePayslipDraft(
          employee.id,
          config,
          spentTimeByEmployeeId.get(employee.id) ?? [],
          variablesContext,
        )
        if (ptDraft) {
          payslipDrafts.push(ptDraft)
          totalAmount = totalAmount.add(new Prisma.Decimal(ptDraft.netSalary))
        }
        continue
      }

      const ftDraft = this.computeFullTimePayslipDraft(
        employee.id,
        config,
        attendanceByEmployeeId.get(employee.id) ?? [],
        appsByEmployeeId.get(employee.id) ?? [],
        variablesContext,
        encashedLeaveDaysByEmployeeId.get(employee.id) ?? 0,
      )
      payslipDrafts.push(ftDraft)
      totalAmount = totalAmount.add(new Prisma.Decimal(ftDraft.netSalary))
    }

    // Phase 2: Atomic bulk writes inside transaction (no read loops inside tx)
    const payroll = await this.prisma.$transaction(
      async (tx) => {
        const existingInTx = await tx.payroll.findUnique({
          where: {
            periodYear_periodMonth_name: {
              periodMonth: month,
              periodYear: year,
              name: finalName,
            },
          },
        })

        if (existingInTx) {
          throw new AppError(
            PAYROLL_MESSAGES.ERRORS.PAYROLL_ALREADY_EXISTS,
            HttpStatusCode.CONFLICT,
            ErrorLayer.SERVICE,
          )
        }

        const payroll = await tx.payroll.create({
          data: {
            periodMonth: month,
            periodYear: year,
            name: finalName,
            status: PAYROLL_STATUS.DRAFT,
            totalAmount,
          },
        })

        const firstPartTimeDraft = payslipDrafts.find((draft) => draft.kind === "part_time_project")
        let partTimeComponentId: string | undefined
        if (firstPartTimeDraft?.kind === "part_time_project") {
          let component
          try {
            component = await tx.salaryComponent.upsert({
              where: { code: PART_TIME_PROJECT_PAY_COMPONENT.CODE },
              update: {},
              create: {
                code: PART_TIME_PROJECT_PAY_COMPONENT.CODE,
                name: PART_TIME_PROJECT_PAY_COMPONENT.NAME,
                formula: PART_TIME_PROJECT_PAY_COMPONENT.FORMULA,
                description: PART_TIME_PROJECT_PAY_COMPONENT.DESCRIPTION,
                type: SALARY_COMPONENT_TYPES[0],
                createdById: firstPartTimeDraft.componentCreatorId,
              },
            })
          } catch (error) {
            if (
              typeof error === "object" &&
              error !== null &&
              "code" in error &&
              error.code === "P2002"
            ) {
              throw new AppError(
                PAYROLL_MESSAGES.ERRORS.PART_TIME_COMPONENT_NAME_CONFLICT,
                HttpStatusCode.CONFLICT,
                ErrorLayer.SERVICE,
              )
            }
            throw error
          }
          if (component.type !== SALARY_COMPONENT_TYPES[0]) {
            throw new AppError(
              PAYROLL_MESSAGES.ERRORS.PART_TIME_COMPONENT_TYPE_INVALID,
              HttpStatusCode.CONFLICT,
              ErrorLayer.SERVICE,
            )
          }
          partTimeComponentId = component.id
        }

        if (payslipDrafts.length > 0) {
          const createdPayslips = await tx.payslip.createManyAndReturn({
            data: payslipDrafts.map((draft) => ({
              payrollId: payroll.id,
              employeeId: draft.employeeId,
              salaryConfigId: draft.salaryConfigId,
              totalAdditions: draft.totalAdditions,
              totalDeductions: draft.totalDeductions,
              netSalary: draft.netSalary,
              workingDays: draft.workingDays,
              absentDays: draft.absentDays,
              overtimeMinutes: draft.overtimeMinutes,
            })),
            select: { id: true, employeeId: true },
          })

          const payslipIdByEmployeeId = new Map(
            createdPayslips.map((p) => [p.employeeId, p.id] as const),
          )
          const allDetails: Array<PayslipDetailDraft & { payslipId: string; componentId: string }> =
            []

          for (const draft of payslipDrafts) {
            const payslipId = payslipIdByEmployeeId.get(draft.employeeId)
            if (!payslipId) {
              throw new Error(`Missing created payslip for employee ${draft.employeeId}`)
            }
            if (draft.kind === "part_time_project") {
              const componentId = partTimeComponentId
              if (!componentId) throw new Error("Missing part-time project salary component")
              for (const detail of draft.details) {
                allDetails.push({ ...detail, payslipId, componentId })
              }
            } else {
              for (const detail of draft.details) {
                allDetails.push({ ...detail, payslipId })
              }
            }
          }

          if (allDetails.length > 0) {
            await tx.payslipDetail.createMany({ data: allDetails })
          }
        }

        return { ...payroll, totalAmount }
      },
      { maxWait: PAYROLL_TX_MAX_WAIT_MS, timeout: PAYROLL_TX_TIMEOUT_MS },
    )

    this.notifications?.notifyGeneratedPayroll(
      payroll,
      payslipDrafts.map(({ employeeId }) => employeeId),
    )
    return payroll
  }

  private async loadActiveSalaryConfigsMap(
    employeeIds: string[],
    atDate: Date,
  ): Promise<Map<string, EmployeeSalaryConfigWithTemplate>> {
    if (employeeIds.length === 0) return new Map()
    if (this.salaryConfigRepo.findActiveByEmployees) {
      return this.salaryConfigRepo.findActiveByEmployees(employeeIds, atDate)
    }

    const entries = await Promise.all(
      employeeIds.map(
        async (id) => [id, await this.salaryConfigRepo.findActiveByEmployee(id, atDate)] as const,
      ),
    )
    const map = new Map<string, EmployeeSalaryConfigWithTemplate>()
    for (const [id, config] of entries) {
      if (config) map.set(id, config)
    }
    return map
  }

  private async loadApprovedSpentTimeMap(
    employeeIds: string[],
    startDate: Date,
    endDate: Date,
  ): Promise<Map<string, IApprovedSpentTimePayrollRow[]>> {
    if (employeeIds.length === 0) return new Map()
    if (this.spentTimeRepo.listApprovedForPayrollByEmployees) {
      return this.spentTimeRepo.listApprovedForPayrollByEmployees(employeeIds, startDate, endDate)
    }

    const entries = await Promise.all(
      employeeIds.map(
        async (id) =>
          [id, await this.spentTimeRepo.listApprovedForPayroll(id, startDate, endDate)] as const,
      ),
    )
    return new Map(entries)
  }

  private async loadEncashedLeaveDaysMap(
    employeeIds: string[],
    year: number,
    month: number,
  ): Promise<Map<string, number>> {
    if (employeeIds.length === 0 || !this.prisma.leaveBalanceAdjustment?.groupBy) {
      return new Map()
    }
    const rows = await this.prisma.leaveBalanceAdjustment.groupBy({
      by: ["employeeId"],
      where: {
        employeeId: { in: employeeIds },
        type: LEAVE_ADJUSTMENT_TYPE.ENCASHMENT,
        payrollYear: year,
        payrollMonth: month,
      },
      _sum: { days: true },
    })
    return new Map(rows.map((row) => [row.employeeId, Math.abs(Number(row._sum.days ?? 0))]))
  }

  private computeFullTimePayslipDraft(
    employeeId: string,
    config: EmployeeSalaryConfigWithTemplate,
    attendanceRecords: IAttendanceRecordDTO[],
    approvedApps: Array<
      Application & {
        lateEarlyDetail: {
          employeeShiftId: string
          isLate: boolean
          durationMinutes: number
        } | null
        regimeDetail: { lateMinutes: number; earlyMinutes: number } | null
      }
    >,
    variablesContext: Record<string, number>,
    encashedLeaveDays = 0,
  ): Extract<ComputedPayslipDraft, { kind: "template" }> {
    const attendance = this.summarizeAttendance(attendanceRecords)
    const excused = resolveExcusedAttendanceMinutes({
      records: attendanceRecords,
      approvedLateEarlyApps: approvedApps,
      approvedRegimeApps: approvedApps,
    })

    attendance.lateMinutes = excused.effectiveLateMinutes
    attendance.earlyLeaveMinutes = excused.effectiveEarlyMinutes

    const context: Record<string, number> = {
      baseSalary: Number(config.baseSalary),
      workingDays: variablesContext.standardWorkingDays ?? DEFAULT_STANDARD_WORKING_DAYS,
      actualWorkingDays: attendance.workingDays,
      absentDays: attendance.absentDays,
      paidLeaveDays: attendance.paidLeaveDays,
      unpaidLeaveDays: attendance.unpaidLeaveDays,
      encashedLeaveDays,
      overtimeMinutes: attendance.overtimeMinutes,
      lateMinutes: attendance.lateMinutes,
      earlyLeaveMinutes: attendance.earlyLeaveMinutes,
      holidayDays: attendance.holidayDays,
      totalWorkMinutes: attendance.totalWorkMinutes,
      totalWorkHours: attendance.totalWorkMinutes / ATTENDANCE_TIME_RULES.MINUTES_PER_HOUR,
      ...variablesContext,
    }

    const details: Extract<ComputedPayslipDraft, { kind: "template" }>["details"] = []
    let totalAdditions = new Prisma.Decimal(0)
    let totalDeductions = new Prisma.Decimal(0)

    for (const tc of orderComponentsAdditionsFirst(config.template.components)) {
      context.totalAdditions = Number(totalAdditions)
      context.totalDeductions = Number(totalDeductions)

      const formula = tc.overrideFormula ?? tc.component.formula
      let rawValue = 0
      try {
        rawValue = evaluateFormula(formula, context)
      } catch (err) {
        logger.error("Error evaluating formula:", formula, "Context:", context)
        throw err
      }
      const value = new Prisma.Decimal(Math.max(0, rawValue))

      details.push({
        componentId: tc.component.id,
        name: tc.component.name,
        type: tc.component.type,
        value: Number(value.toFixed(2)),
      })

      if (tc.component.type === SALARY_COMPONENT_TYPES[0]) {
        totalAdditions = totalAdditions.add(value)
      } else {
        totalDeductions = totalDeductions.add(value)
      }
    }

    const netSalary = totalAdditions.minus(totalDeductions)

    return {
      kind: "template",
      employeeId,
      salaryConfigId: config.id,
      totalAdditions: Number(totalAdditions.toFixed(2)),
      totalDeductions: Number(totalDeductions.toFixed(2)),
      netSalary: Number(netSalary.toFixed(2)),
      workingDays: attendance.workingDays,
      absentDays: attendance.absentDays,
      overtimeMinutes: attendance.overtimeMinutes,
      details,
    }
  }

  private computePartTimePayslipDraft(
    employeeId: string,
    config: EmployeeSalaryConfigWithTemplate,
    rows: IApprovedSpentTimePayrollRow[],
    variablesContext: Record<string, number>,
  ): Extract<ComputedPayslipDraft, { kind: "part_time_project" }> | null {
    if (rows.length === 0) {
      logger.warn(`[PayrollService] No approved spent time for PT employee ${employeeId}`)
      return null
    }

    const ptVariables = resolvePartTimePayrollVariables(
      pickPartTimePayrollContext(variablesContext),
    )

    let totalHours = 0
    let grossPay = 0
    const details: PayslipDetailDraft[] = []

    for (const row of rows) {
      const multiplier =
        row.workTimeType === SPENT_TIME_WORK_TIME_TYPE.OVERTIME
          ? ptVariables.overtimeMultiplier
          : ptVariables.workingDayMultiplier
      const hourlyRate = row.hourlyRate ?? ptVariables.defaultHourlyRate
      if (!hourlyRate || hourlyRate <= 0) {
        logger.warn(
          `[PayrollService] Skip PT line ${row.id}: missing hourlyRate and no partTimeDefaultHourlyRate`,
        )
        continue
      }
      const linePay = row.hours * hourlyRate * multiplier
      totalHours += row.hours
      grossPay += linePay
      details.push({
        name: `Dự án ${row.projectId}`,
        type: SALARY_COMPONENT_TYPES[0] as ComponentType,
        value: Number(linePay.toFixed(2)),
      })
    }

    if (totalHours === 0) {
      logger.warn(`[PayrollService] No billable PT hours for employee ${employeeId}`)
      return null
    }

    const roundedGross = Number(grossPay.toFixed(2))
    return {
      kind: "part_time_project",
      componentCreatorId: config.createdById,
      employeeId,
      salaryConfigId: config.id,
      totalAdditions: roundedGross,
      totalDeductions: 0,
      netSalary: roundedGross,
      workingDays: 0,
      absentDays: 0,
      overtimeMinutes: Math.round(
        rows
          .filter((r) => r.workTimeType === SPENT_TIME_WORK_TIME_TYPE.OVERTIME)
          .reduce((sum, r) => sum + r.hours * ATTENDANCE_TIME_RULES.MINUTES_PER_HOUR, 0),
      ),
      details,
    }
  }

  /**
   * Process business logic for getPayroll.
   *
   * @param month - The month parameter
   * @param year - The year parameter
   * @param name - The name parameter (optional)
   * @returns Returns the result of type Promise<{ name: string; id: string; periodMonth: number; periodYear: number; status: $Enums.PayrollStatus; totalAmount: Decimal; approvedById: string | null; approvedAt: Date | null; rejectReason: string | null; createdAt: Date; updatedAt: Date; }>
   * @throws AppError if a business logic error occurs or data is not found
   */
  async getPayroll(month: number, year: number, name?: string): Promise<Payroll> {
    const finalName = name || generateDefaultPayrollName(month, year)
    const payroll = await this.payrollRepo.findByPeriod(month, year, finalName)
    if (!payroll)
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    return payroll
  }

  /**
   * Process business logic for getPayrollById.
   *
   * @param id - The id parameter
   * @returns Returns the result of type Promise<any>
   * @throws AppError if a business logic error occurs or data is not found
   */
  async getPayrollById(id: string): Promise<PayrollWithPayslips> {
    const payroll = await this.payrollRepo.findById(id)
    if (!payroll)
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )

    const payslips = await this.payslipRepo.findByPayroll(id)
    const employeeIds = Array.from(new Set(payslips.map((payslip) => payslip.employeeId)))
    const { startDate, endDate } = this.getPayrollPeriodDateRange(
      payroll.periodMonth,
      payroll.periodYear,
    )
    const records = employeeIds.length
      ? await this.attendanceRepo.queryRecords({ employeeIds, startDate, endDate })
      : []
    const recordsByEmployee = new Map<string, IAttendanceRecordDTO[]>()
    for (const record of records ?? []) {
      const employeeRecords = recordsByEmployee.get(record.employeeId) ?? []
      employeeRecords.push(record)
      recordsByEmployee.set(record.employeeId, employeeRecords)
    }

    return {
      ...payroll,
      payslips: payslips.map((payslip) => ({
        ...payslip,
        dailyWorkLogs: this.mapDailyWorkLogs(
          payroll.periodMonth,
          payroll.periodYear,
          recordsByEmployee.get(payslip.employeeId) ?? [],
        ),
      })),
    }
  }

  /**
   * Process business logic for listPayrolls.
   *
   * @param filter - The filter parameter
   * @returns Returns the result of type Promise<{ name: string; id: string; periodMonth: number; periodYear: number; status: $Enums.PayrollStatus; totalAmount: Decimal; approvedById: string | null; approvedAt: Date | null; rejectReason: string | null; createdAt: Date; updatedAt: Date; }[]>
   */
  async listPayrolls(filter: { status?: PayrollStatus; year?: number }): Promise<Payroll[]> {
    return this.payrollRepo.findAll(filter)
  }

  /**
   * Approve a payroll, changing its status to approved.
   * C3 FIX: Validates status before approval to prevent invalid state transitions.
   *
   * @param payrollId - The payrollId parameter
   * @param approverId - The approverId parameter
   * @returns Returns the result of type Promise<{ name: string; id: string; periodMonth: number; periodYear: number; status: $Enums.PayrollStatus; totalAmount: Decimal; approvedById: string | null; approvedAt: Date | null; rejectReason: string | null; createdAt: Date; updatedAt: Date; }>
   * @throws AppError if payroll not found or invalid status transition
   */
  async approvePayroll(payrollId: string, approverId: string): Promise<Payroll> {
    // C3 FIX: Fetch payroll first to validate status
    const payroll = await this.payrollRepo.findById(payrollId)
    if (!payroll) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }

    // Validate status transitions
    if (payroll.status === PAYROLL_STATUS.APPROVED) {
      throw new AppError(
        "Bảng lương đã được phê duyệt trước đó",
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
      )
    }

    if (payroll.status === PAYROLL_STATUS.PAID) {
      throw new AppError(
        "Không thể phê duyệt bảng lương đã thanh toán",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    if (payroll.status === PAYROLL_STATUS.REJECTED) {
      throw new AppError(
        "Không thể phê duyệt bảng lương đã bị từ chối",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    // Optional: Require PENDING_APPROVAL status (uncomment if workflow requires it)
    // if (payroll.status !== PAYROLL_STATUS.PENDING_APPROVAL) {
    //   throw new AppError(
    //     "Bảng lương cần được gửi phê duyệt trước",
    //     HttpStatusCode.BAD_REQUEST,
    //     ErrorLayer.SERVICE,
    //   )
    // }

    return this.payrollRepo.updateStatus(payrollId, {
      status: PAYROLL_STATUS.APPROVED,
      approvedById: approverId,
      approvedAt: new Date(),
    })
  }

  /**
   * Reject a payroll and record the rejection reason.
   * C4 FIX: Validates status before rejection to prevent invalid state transitions.
   *
   * @param payrollId - The payrollId parameter
   * @param approverId - The approverId parameter
   * @param reason - The reason parameter
   * @returns Returns the result of type Promise<{ name: string; id: string; periodMonth: number; periodYear: number; status: $Enums.PayrollStatus; totalAmount: Decimal; approvedById: string | null; approvedAt: Date | null; rejectReason: string | null; createdAt: Date; updatedAt: Date; }>
   * @throws AppError if payroll not found or invalid status transition
   */
  async rejectPayroll(payrollId: string, approverId: string, reason: string): Promise<Payroll> {
    // C4 FIX: Fetch payroll first to validate status
    const payroll = await this.payrollRepo.findById(payrollId)
    if (!payroll) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }

    // Validate status transitions
    if (payroll.status === PAYROLL_STATUS.APPROVED) {
      throw new AppError(
        "Không thể từ chối bảng lương đã được phê duyệt",
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
      )
    }

    if (payroll.status === PAYROLL_STATUS.PAID) {
      throw new AppError(
        "Không thể từ chối bảng lương đã thanh toán",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    // Only DRAFT or PENDING_APPROVAL can be rejected
    if (
      payroll.status !== PAYROLL_STATUS.DRAFT &&
      payroll.status !== PAYROLL_STATUS.PENDING_APPROVAL
    ) {
      throw new AppError(
        "Chỉ có thể từ chối bảng lương ở trạng thái nháp hoặc chờ phê duyệt",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    return this.payrollRepo.updateStatus(payrollId, {
      status: PAYROLL_STATUS.REJECTED,
      approvedById: approverId,
      approvedAt: new Date(),
      rejectReason: reason,
    })
  }

  /**
   * Handle the request to retrieve detailed payslip information for an employee.
   *
   * @param payrollId - The payrollId parameter
   * @param employeeId - The employeeId parameter
   * @returns Returns the result of type Promise<PayslipWithDetails>
   * @throws AppError if a business logic error occurs or data is not found
   */
  async getPayslip(payrollId: string, employeeId: string): Promise<PayslipWithDetails> {
    const payslip = await this.payslipRepo.findOne(payrollId, employeeId)
    if (!payslip)
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYSLIP_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    return payslip
  }

  /**
   * Process business logic for getMyPayslips.
   *
   * @param employeeId - The employeeId parameter
   * @returns Returns the result of type Promise<any[]>
   */
  async getMyPayslips(employeeId: string): Promise<IMyPayslipSummary[]> {
    type PayslipWithPayrollRelation = Payslip & {
      payroll?: Pick<Payroll, "periodMonth" | "periodYear" | "status"> | null
    }

    const rawPayslips = (await this.payslipRepo.findByEmployee(
      employeeId,
    )) as PayslipWithPayrollRelation[]

    const summaries = await Promise.all(
      rawPayslips.map(async (payslip) => ({
        ...payslip,
        periodMonth: payslip.payroll?.periodMonth,
        periodYear: payslip.payroll?.periodYear,
        status: payslip.payroll?.status,
        receiptStatus: this.resolveReceiptStatus(payslip.payroll?.status),
        isPreview: false,
        canFeedback: payslip.payroll?.status !== PAYROLL_STATUS.PAID,
        dailyWorkLogs:
          payslip.payroll?.periodMonth && payslip.payroll?.periodYear
            ? await this.buildDailyWorkLogs(
                employeeId,
                payslip.payroll.periodMonth,
                payslip.payroll.periodYear,
              )
            : [],
      })),
    )

    // Surface an in-memory current-month preview before payroll generation so employees can flag attendance issues early.
    const preview = await this.buildCurrentPreviewPayslip(employeeId, summaries)
    return preview ? [preview, ...summaries] : summaries
  }

  async submitMyPayslipFeedback(employeeId: string, data: IPayslipFeedbackDTO): Promise<unknown> {
    const reason = data.reason.trim()
    if (!reason) {
      throw new AppError(
        "Vui lòng nhập nội dung feedback",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.VALIDATION,
      )
    }

    const targetDate = new Date(data.date)
    if (Number.isNaN(targetDate.getTime())) {
      throw new AppError(
        "Ngày feedback không hợp lệ",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.VALIDATION,
      )
    }

    const day = getAttendanceDateOnly(targetDate)
    const employeeShift = await this.prisma.employeeShift.findFirst({
      where: { employeeId, assignedDate: day },
      include: { shift: true },
      orderBy: { createdAt: "desc" },
    })

    if (!employeeShift) {
      throw new AppError(
        "Không tìm thấy ca làm cho ngày đã chọn",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.VALIDATION,
      )
    }

    const checkInAt = data.checkInAt
      ? this.combineDateAndTime(day, data.checkInAt, employeeShift.shift, "checkin")
      : null
    const checkOutAt = data.checkOutAt
      ? this.combineDateAndTime(day, data.checkOutAt, employeeShift.shift, "checkout")
      : null

    // Payroll feedback reuses the forgot-card workflow so HR validates one attendance correction pipeline.
    return this.prisma.application.create({
      data: {
        employeeId,
        type: ApplicationType.FORGOT_CARD,
        startDate: day,
        endDate: day,
        reason,
        note: `Payroll feedback for ${data.payslipId}`,
        forgotCardDetail: {
          create: {
            employeeShiftId: employeeShift.id,
            checkInAt,
            checkOutAt,
          },
        },
      },
      include: { forgotCardDetail: true },
    })
  }

  private resolveReceiptStatus(status?: PayrollStatus | null): "NOT_RECEIVED" | "RECEIVED" {
    return status === PAYROLL_STATUS.PAID ? "RECEIVED" : "NOT_RECEIVED"
  }

  private async buildCurrentPreviewPayslip(
    employeeId: string,
    existingPayslips: IMyPayslipSummary[],
  ): Promise<IMyPayslipSummary | null> {
    const settings = await this.settingsRepo.findGlobal()
    const today = new Date()
    const triggerDay = Number(settings.triggerDay)
    const previewStartDay = Math.max(1, triggerDay - 5)
    if (today.getDate() < previewStartDay) return null

    const month = today.getMonth() + 1
    const year = today.getFullYear()
    const alreadyHasPeriod = existingPayslips.some(
      (payslip) => payslip.periodMonth === month && payslip.periodYear === year,
    )
    if (alreadyHasPeriod) return null

    const snapshot = await this.buildEmployeePayslipSnapshot(employeeId, month, year)
    if (!snapshot) return null

    const now = new Date()
    // Synthetic IDs keep preview rows distinguishable from persisted payslips on the client.
    return {
      id: `preview-${year}-${String(month).padStart(2, "0")}-${employeeId}`,
      payrollId: `preview-${year}-${String(month).padStart(2, "0")}`,
      employeeId,
      salaryConfigId: snapshot.salaryConfigId,
      totalAdditions: snapshot.totalAdditions,
      totalDeductions: snapshot.totalDeductions,
      netSalary: snapshot.netSalary,
      workingDays: snapshot.workingDays,
      absentDays: snapshot.absentDays,
      overtimeMinutes: snapshot.overtimeMinutes,
      details: snapshot.details,
      periodMonth: month,
      periodYear: year,
      status: PAYROLL_STATUS.PENDING_APPROVAL,
      receiptStatus: "NOT_RECEIVED",
      isPreview: true,
      canFeedback: true,
      dailyWorkLogs: snapshot.dailyWorkLogs,
      createdAt: now,
      updatedAt: now,
    } as unknown as IMyPayslipSummary
  }

  private async buildEmployeePayslipSnapshot(
    employeeId: string,
    month: number,
    year: number,
  ): Promise<{
    salaryConfigId: string
    totalAdditions: number
    totalDeductions: number
    netSalary: number
    workingDays: number
    absentDays: number
    overtimeMinutes: number
    details: Array<{ componentId: string; name: string; type: ComponentType; value: number }>
    dailyWorkLogs: IPayslipDailyWorkLog[]
  } | null> {
    const periodStart = new Date(Date.UTC(year, month - 1, 1))
    const periodEnd = new Date(Date.UTC(year, month, 0))
    const config = await this.salaryConfigRepo.findActiveByEmployee(employeeId, periodStart)
    if (!config) return null

    const globalVariables = await this.prisma.salaryVariable.findMany({ where: { isActive: true } })
    const variablesContext: Record<string, number> = Object.fromEntries(
      globalVariables.map((variable) => [variable.code, Number(variable.value)]),
    )

    const employee = await this.employeeRepo.findById(employeeId)
    if (employee && isPartTimeWorkSchedule(employee)) {
      return this.buildPartTimePayslipSnapshot(
        employeeId,
        config.id,
        periodStart,
        periodEnd,
        variablesContext,
        month,
        year,
      )
    }

    const [attendanceRecords, approvedApps, encashedMap] = await Promise.all([
      this.attendanceRepo.queryRecords({
        employeeId,
        startDate: periodStart.toISOString(),
        endDate: periodEnd.toISOString(),
      }),
      this.prisma.application.findMany({
        where: {
          employeeId,
          status: APPLICATION_STATUS.APPROVED,
          type: { in: [ApplicationType.LATE_EARLY, ApplicationType.REGIME] },
          startDate: { lte: periodEnd },
          endDate: { gte: periodStart },
        },
        include: { lateEarlyDetail: true, regimeDetail: true },
      }),
      this.loadEncashedLeaveDaysMap([employeeId], year, month),
    ])
    const recordsList = attendanceRecords ?? []
    const attendance = this.summarizeAttendance(recordsList)
    const excused = resolveExcusedAttendanceMinutes({
      records: recordsList,
      approvedLateEarlyApps: approvedApps,
      approvedRegimeApps: approvedApps,
    })
    attendance.lateMinutes = excused.effectiveLateMinutes
    attendance.earlyLeaveMinutes = excused.effectiveEarlyMinutes
    const details: Array<{
      componentId: string
      name: string
      type: ComponentType
      value: number
    }> = []
    const context: Record<string, number> = {
      baseSalary: Number(config.baseSalary),
      workingDays: variablesContext.standardWorkingDays ?? DEFAULT_STANDARD_WORKING_DAYS,
      actualWorkingDays: attendance.workingDays,
      absentDays: attendance.absentDays,
      paidLeaveDays: attendance.paidLeaveDays,
      unpaidLeaveDays: attendance.unpaidLeaveDays,
      encashedLeaveDays: encashedMap.get(employeeId) ?? 0,
      overtimeMinutes: attendance.overtimeMinutes,
      lateMinutes: attendance.lateMinutes,
      earlyLeaveMinutes: attendance.earlyLeaveMinutes,
      holidayDays: attendance.holidayDays,
      totalWorkMinutes: attendance.totalWorkMinutes,
      totalWorkHours: attendance.totalWorkMinutes / ATTENDANCE_TIME_RULES.MINUTES_PER_HOUR,
      ...variablesContext,
    }
    let totalAdditions = new Prisma.Decimal(0)
    let totalDeductions = new Prisma.Decimal(0)

    for (const tc of orderComponentsAdditionsFirst(config.template.components)) {
      context.totalAdditions = Number(totalAdditions)
      context.totalDeductions = Number(totalDeductions)
      const value = new Prisma.Decimal(
        Math.max(0, evaluateFormula(tc.overrideFormula ?? tc.component.formula, context)),
      )
      details.push({
        componentId: tc.component.id,
        name: tc.component.name,
        type: tc.component.type,
        value: Number(value.toFixed(2)),
      })
      if (tc.component.type === SALARY_COMPONENT_TYPES[0])
        totalAdditions = totalAdditions.add(value)
      else totalDeductions = totalDeductions.add(value)
    }

    const netSalary = totalAdditions.minus(totalDeductions)
    return {
      salaryConfigId: config.id,
      totalAdditions: Number(totalAdditions.toFixed(2)),
      totalDeductions: Number(totalDeductions.toFixed(2)),
      netSalary: Number(netSalary.toFixed(2)),
      workingDays: attendance.workingDays,
      absentDays: attendance.absentDays,
      overtimeMinutes: attendance.overtimeMinutes,
      details,
      dailyWorkLogs: this.mapDailyWorkLogs(month, year, attendanceRecords),
    }
  }

  private async buildPartTimePayslipSnapshot(
    employeeId: string,
    salaryConfigId: string,
    periodStart: Date,
    periodEnd: Date,
    variablesContext: Record<string, number>,
    month: number,
    year: number,
  ): Promise<{
    salaryConfigId: string
    totalAdditions: number
    totalDeductions: number
    netSalary: number
    workingDays: number
    absentDays: number
    overtimeMinutes: number
    details: Array<{ componentId: string; name: string; type: ComponentType; value: number }>
    dailyWorkLogs: IPayslipDailyWorkLog[]
  } | null> {
    const ptVariables = resolvePartTimePayrollVariables(
      pickPartTimePayrollContext(variablesContext),
    )
    const rows = await this.spentTimeRepo.listApprovedForPayroll(employeeId, periodStart, periodEnd)
    if (rows.length === 0) return null

    let totalHours = 0
    let grossPay = 0
    const details: Array<{
      componentId: string
      name: string
      type: ComponentType
      value: number
    }> = []

    for (const row of rows) {
      const multiplier =
        row.workTimeType === SPENT_TIME_WORK_TIME_TYPE.OVERTIME
          ? ptVariables.overtimeMultiplier
          : ptVariables.workingDayMultiplier
      const hourlyRate = row.hourlyRate ?? ptVariables.defaultHourlyRate
      if (!hourlyRate || hourlyRate <= 0) continue

      const linePay = row.hours * hourlyRate * multiplier
      totalHours += row.hours
      grossPay += linePay
      details.push({
        // Preview-only key: this snapshot is never persisted as a payslip detail.
        componentId: row.id,
        name: `Dự án ${row.projectId}`,
        type: SALARY_COMPONENT_TYPES[0] as ComponentType,
        value: Number(linePay.toFixed(2)),
      })
    }

    if (totalHours === 0) return null

    const attendanceRecords =
      (await this.attendanceRepo.queryRecords({
        employeeId,
        startDate: periodStart.toISOString(),
        endDate: periodEnd.toISOString(),
      })) ?? []
    const overtimeMinutes = Math.round(
      rows
        .filter((row) => row.workTimeType === SPENT_TIME_WORK_TIME_TYPE.OVERTIME)
        .reduce((sum, row) => sum + row.hours * ATTENDANCE_TIME_RULES.MINUTES_PER_HOUR, 0),
    )
    const amount = Number(grossPay.toFixed(2))

    return {
      salaryConfigId,
      totalAdditions: amount,
      totalDeductions: 0,
      netSalary: amount,
      workingDays: 0,
      absentDays: 0,
      overtimeMinutes,
      details,
      dailyWorkLogs: this.mapDailyWorkLogs(month, year, attendanceRecords),
    }
  }

  private summarizeAttendance(records: IAttendanceRecordDTO[]) {
    const attendance = {
      workingDays: 0,
      absentDays: 0,
      paidLeaveDays: 0,
      unpaidLeaveDays: 0,
      overtimeMinutes: 0,
      lateMinutes: 0,
      earlyLeaveMinutes: 0,
      totalWorkMinutes: 0,
      holidayDays: 0,
    }
    records.forEach((record) => {
      const shiftWorkDayValue = resolveShiftWorkDayValue(record)
      const hasPaidLeave = Boolean(record.realShift?.isPaidLeave)
      const hasUnpaidLeave = Boolean(record.realShift?.isUnpaidLeave)
      const hasLeave = hasPaidLeave || hasUnpaidLeave
      const leaveWeight = hasLeave
        ? Math.min(
            shiftWorkDayValue,
            Math.max(0, Number(record.realShift?.leaveWorkDayValue ?? shiftWorkDayValue)),
          )
        : 0
      const remainingShiftCredit = Math.max(0, roundWorkDays(shiftWorkDayValue - leaveWeight))
      const isPresentStatus =
        record.status === ATTENDANCE_STATUS.ON_TIME ||
        record.status === ATTENDANCE_STATUS.LATE ||
        record.status === ATTENDANCE_STATUS.EARLY_LEAVE ||
        record.status === ATTENDANCE_STATUS.LATE_AND_EARLY_LEAVE ||
        record.status === ATTENDANCE_STATUS.OVERTIME

      if (hasLeave) {
        if (hasPaidLeave) {
          attendance.paidLeaveDays += leaveWeight
          attendance.workingDays += leaveWeight
        } else if (hasUnpaidLeave) {
          attendance.unpaidLeaveDays += leaveWeight
        }

        if (isPresentStatus) {
          // Employee worked the remaining non-leave portion of the shift; total credit capped at shiftWorkDayValue.
          attendance.workingDays += remainingShiftCredit
        } else if (
          record.status === ATTENDANCE_STATUS.ABSENT &&
          remainingShiftCredit > 0 &&
          record.note?.startsWith("PARTIAL_")
        ) {
          // Employee had partial-shift leave on a full shift and missed the remaining required half.
          attendance.absentDays += remainingShiftCredit
        }
      } else {
        if (isPresentStatus) {
          attendance.workingDays += shiftWorkDayValue
        } else if (record.status === ATTENDANCE_STATUS.ABSENT) {
          attendance.absentDays += shiftWorkDayValue
        }
      }
      attendance.overtimeMinutes += record.overtimeMinutes || 0
      attendance.lateMinutes += record.lateMinutes || 0
      attendance.earlyLeaveMinutes += record.earlyLeaveMinutes || 0
      attendance.totalWorkMinutes += this.resolveRecordWorkMinutes(record)
    })
    attendance.workingDays = roundWorkDays(attendance.workingDays)
    attendance.absentDays = roundWorkDays(attendance.absentDays)
    attendance.paidLeaveDays = roundWorkDays(attendance.paidLeaveDays)
    attendance.unpaidLeaveDays = roundWorkDays(attendance.unpaidLeaveDays)
    return attendance
  }

  private async buildDailyWorkLogs(
    employeeId: string,
    month: number,
    year: number,
  ): Promise<IPayslipDailyWorkLog[]> {
    const { startDate, endDate } = this.getPayrollPeriodDateRange(month, year)
    const records =
      (await this.attendanceRepo.queryRecords({
        employeeId,
        startDate,
        endDate,
      })) ?? []
    return this.mapDailyWorkLogs(month, year, records)
  }

  private getPayrollPeriodDateRange(month: number, year: number) {
    return {
      startDate: new Date(Date.UTC(year, month - 1, 1)).toISOString(),
      endDate: new Date(Date.UTC(year, month, 0)).toISOString(),
    }
  }

  private mapDailyWorkLogs(
    month: number,
    year: number,
    records: IAttendanceRecordDTO[],
  ): IPayslipDailyWorkLog[] {
    // Multiple records can exist for a day, so the payslip view collapses them into one daily row.
    const byDate = new Map<string, IAttendanceRecordDTO[]>()
    records.forEach((record) => {
      const key = this.formatDateKey(new Date(record.date))
      const bucket = byDate.get(key) ?? []
      bucket.push(record)
      byDate.set(key, bucket)
    })

    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
    return Array.from({ length: daysInMonth }, (_, index) => {
      const dayOfMonth = index + 1
      const date = new Date(Date.UTC(year, month - 1, dayOfMonth))
      const key = this.formatDateKey(date)
      const dayRecords = byDate.get(key) ?? []
      const firstRecord = dayRecords[0]
      const workMinutes = dayRecords.reduce(
        (total, record) => total + this.resolveRecordWorkMinutes(record),
        0,
      )
      return {
        date: key,
        dayOfMonth,
        employeeShiftId: firstRecord?.employeeShiftId ?? null,
        shiftName: this.resolveDailyShiftName(dayRecords),
        status: this.resolveDailyStatus(dayRecords),
        workMinutes,
        workHours: Number((workMinutes / ATTENDANCE_TIME_RULES.MINUTES_PER_HOUR).toFixed(2)),
        overtimeMinutes: dayRecords.reduce(
          (total, record) => total + (record.overtimeMinutes ?? 0),
          0,
        ),
        lateMinutes: dayRecords.reduce((total, record) => total + (record.lateMinutes ?? 0), 0),
        earlyLeaveMinutes: dayRecords.reduce(
          (total, record) => total + (record.earlyLeaveMinutes ?? 0),
          0,
        ),
        checkInAt: this.resolveEarliestDate(dayRecords.map((record) => record.checkInAt)),
        checkOutAt: this.resolveLatestDate(dayRecords.map((record) => record.checkOutAt)),
        note: this.resolveDailyNote(dayRecords),
      }
    })
  }

  private formatDateKey(date: Date): string {
    const year = date.getUTCFullYear()
    const month = String(date.getUTCMonth() + 1).padStart(2, "0")
    const day = String(date.getUTCDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
  }

  private resolveRecordWorkMinutes(record: IAttendanceRecordDTO): number {
    const storedMinutes = Number(record.totalWorkMinutes ?? 0)
    if (storedMinutes >= 0) return storedMinutes
    if (!record.checkInAt || !record.checkOutAt) return 0

    const checkInAt = new Date(record.checkInAt)
    const checkOutAt = new Date(record.checkOutAt)
    const elapsedMinutes = Math.round(
      (checkOutAt.getTime() - checkInAt.getTime()) / ATTENDANCE_TIME_RULES.MILLISECONDS_PER_MINUTE,
    )
    return Math.max(0, elapsedMinutes)
  }

  private resolveDailyStatus(records: IAttendanceRecordDTO[]): string {
    if (records.length === 0) return "no_record"
    const priorities = [
      ATTENDANCE_STATUS.ABSENT,
      ATTENDANCE_STATUS.LATE_AND_EARLY_LEAVE,
      ATTENDANCE_STATUS.LATE,
      ATTENDANCE_STATUS.EARLY_LEAVE,
      ATTENDANCE_STATUS.OVERTIME,
      ATTENDANCE_STATUS.ON_TIME,
    ]
    return (
      priorities.find((status) => records.some((record) => record.status === status)) ??
      records[0].status
    )
  }

  private resolveDailyShiftName(records: IAttendanceRecordDTO[]): string | null {
    const names = Array.from(
      new Set(records.map((record) => record.employeeShift?.shift?.name).filter(Boolean)),
    )
    return names.length > 0 ? names.join(", ") : null
  }

  private resolveDailyNote(records: IAttendanceRecordDTO[]): string | null {
    const notes = records.map((record) => record.note).filter(Boolean)
    return notes.length > 0 ? notes.join("; ") : null
  }

  private resolveEarliestDate(values: Array<string | Date | null | undefined>): string | null {
    const dates = values
      .filter(Boolean)
      .map((value) => new Date(value as string | Date))
      .filter((date) => !Number.isNaN(date.getTime()))
      .sort((a, b) => a.getTime() - b.getTime())
    return dates[0]?.toISOString() ?? null
  }

  private resolveLatestDate(values: Array<string | Date | null | undefined>): string | null {
    const dates = values
      .filter(Boolean)
      .map((value) => new Date(value as string | Date))
      .filter((date) => !Number.isNaN(date.getTime()))
      .sort((a, b) => b.getTime() - a.getTime())
    return dates[0]?.toISOString() ?? null
  }

  private combineDateAndTime(
    date: Date,
    time: string,
    shift?: { startTime: number; endTime: number } | null,
    kind: "checkin" | "checkout" = "checkin",
  ): Date {
    const [hours, minutes] = time.split(":").map(Number)
    const result = new Date(date)
    result.setHours(
      Number.isFinite(hours) ? hours : 0,
      Number.isFinite(minutes) ? minutes : 0,
      0,
      0,
    )
    const minutesFromMidnight =
      (Number.isFinite(hours) ? hours : 0) * ATTENDANCE_TIME_RULES.MINUTES_PER_HOUR +
      (Number.isFinite(minutes) ? minutes : 0)
    if (
      kind === "checkout" &&
      shift &&
      shift.endTime < shift.startTime &&
      minutesFromMidnight <= shift.endTime
    ) {
      // Overnight shifts store checkout after midnight on the following calendar day.
      result.setDate(result.getDate() + 1)
    }
    return result
  }
}
