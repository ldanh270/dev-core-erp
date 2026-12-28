import { APPLICATION_STATUS, ATTENDANCE_STATUS } from "@/configs/entities/attendance.config.ts"
import { EMPLOYEE_STATUS } from "@/configs/entities/employee.config.ts"
import { LEAVE_ADJUSTMENT_TYPE } from "@/configs/entities/leave.config.ts"
import {
  ADVANCE_DEDUCTION_STATUS,
  COMPONENT_SOURCE,
  COMPONENT_TYPE,
  EDITABLE_PAYROLL_STATUSES,
  PAYROLL_AUDIT_ACTION,
  PAYROLL_ITEM_SOURCE,
  PAYROLL_SCOPE_TYPE,
  PAYROLL_STATUS,
  SALARY_ADVANCE_STATUS,
  SYSTEM_COMPONENT_CODE,
  generateDefaultPayrollName,
} from "@/configs/entities/payroll.config.ts"
import { SPENT_TIME_WORK_TIME_TYPE } from "@/configs/entities/project.config.ts"
import { PAYROLL_MESSAGES } from "@/configs/messages/payroll.message.ts"
import { ATTENDANCE_TIME_RULES, WORKING_SHIFT_RULES } from "@/configs/rules/attendance.config.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  type IFormulaEngineService,
  type IFormulaNode,
  type IPayrollAdjustmentNodeInput,
  formulaEngineService,
} from "@/services/formula-engine.service.ts"
import type { PayrollNotificationService } from "@/services/payroll-notification.service.ts"
import { IAttendanceRecordDTO, IAttendanceRepository } from "@/types/attendance.types.ts"
import { IEmployeeRepository } from "@/types/employee.types.ts"
import {
  EmployeeSalaryConfigWithTemplate,
  IEmployeeSalaryConfigRepository,
  IGeneratePayrollInputDTO,
  IMyPayslipSummary,
  IPartTimeProjectBreakdownItem,
  IPayrollRepository,
  IPayrollService,
  IPayslipDailyWorkLog,
  IPayslipFeedbackDTO,
  IPayslipRepository,
  IPreviewEligibleEmployeesInputDTO,
  IPreviewEligibleEmployeesResult,
  IRecalculatePayrollDTO,
  IUpdateCellFormulaDTO,
  IUpdateColumnFormulaDTO,
  PayrollAuditLogWithActor,
  PayrollMatrixResponse,
  PayslipWithDetails,
} from "@/types/payroll.types.ts"
import { IApprovedSpentTimePayrollRow, ISpentTimeRepository } from "@/types/spent-time.types.ts"
import { getAttendanceDateOnly } from "@/utils/attendance/attendance-time-zone.util.ts"
import { isPartTimeWorkSchedule } from "@/utils/employee/is-part-time-work-schedule.util.ts"
import { AppError } from "@/utils/error.util.ts"
import { logger } from "@/utils/logger.util.ts"
import {
  recomputePayrollHeaderTotals,
  refreshPayslipAdvanceDeductions,
} from "@/utils/payroll/payroll-rollup.util.ts"
import { flattenScopeTargets, matchesPayrollScope } from "@/utils/payroll/payroll-scope.util.ts"
import { resolveExcusedAttendanceMinutes } from "@/utils/payroll/resolve-excused-attendance-minutes.util.ts"

import {
  Application,
  ApplicationType,
  ComponentType,
  EmployeeType,
  Payroll,
  PayrollAdjustment,
  PayrollAdjustmentTarget,
  PayrollItem,
  PayrollStatus,
  Payslip,
  Prisma,
  PrismaClient,
  SalaryComponent,
  WorkScheduleType,
} from "@prisma/client"

const PAYROLL_TX_MAX_WAIT_MS = 10_000
const PAYROLL_TX_TIMEOUT_MS = 30_000

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

function resolveShiftWorkDayValue(record: IAttendanceRecordDTO): number {
  const parsed = Number(
    record.employeeShift?.shift?.workDayValue ?? WORKING_SHIFT_RULES.DEFAULT_WORK_DAY_VALUE,
  )
  return Number.isFinite(parsed) && parsed > 0 ? parsed : WORKING_SHIFT_RULES.DEFAULT_WORK_DAY_VALUE
}

function isEditableStatus(status: PayrollStatus): boolean {
  return (EDITABLE_PAYROLL_STATUSES as readonly string[]).includes(status)
}

interface IPayrollSettingsRepository {
  findGlobal(): Promise<{ triggerDay: number }>
}

interface IEmployeeForPayrollScope {
  id: string
  fullName: string
  employeeCode: string | null
  email: string
  position: string | null
  positionId: string | null
  employeeType: EmployeeType
  workScheduleType: WorkScheduleType
}

type AdjustmentWithTargets = PayrollAdjustment & { targets: PayrollAdjustmentTarget[] }

interface IUnionColumnDraft {
  source: "COMPONENT" | "ADJUSTMENT"
  componentId: string | null
  adjustmentId: string | null
  code: string
  name: string
  type: ComponentType
  valueType: "CURRENCY" | "NUMBER" | "PERCENTAGE"
  isTaxable: boolean
  formulaSnapshot: string
  sortOrder: number
}

interface IComputedPayslipDraft {
  employeeId: string
  salaryConfigId: string
  totalAdditions: number
  totalTaxableIncome: number
  totalDeductions: number
  netSalary: number
  workingDays: number
  absentDays: number
  overtimeMinutes: number
  systemContextSnapshot: Record<string, number>
  partTimeBreakdown: IPartTimeProjectBreakdownItem[] | null
  details: Array<{
    code: string
    componentId: string | null
    adjustmentId: string | null
    name: string
    type: ComponentType
    isTaxable: boolean
    formulaUsed: string
    overrideFormula: string | null
    value: number
  }>
}

/**
 * Manages unified payroll generation (Full-Time + Part-Time via HyperFormula),
 * union column snapshots (`PayrollItem`), formula-only edits with audit logs,
 * adjustment auto-sync, and advance offset lifecycle.
 */
export class PayrollService implements IPayrollService {
  constructor(
    private readonly payrollRepo: IPayrollRepository,
    private readonly payslipRepo: IPayslipRepository,
    private readonly salaryConfigRepo: IEmployeeSalaryConfigRepository,
    private readonly attendanceRepo: IAttendanceRepository,
    private readonly employeeRepo: IEmployeeRepository,
    private readonly spentTimeRepo: ISpentTimeRepository,
    private readonly settingsRepo: IPayrollSettingsRepository,
    private readonly prisma: PrismaClient,
    private readonly notifications?: Pick<PayrollNotificationService, "notifyGeneratedPayroll">,
    private readonly formulaEngine: IFormulaEngineService = formulaEngineService,
  ) {}

  async previewEligibleEmployees(
    input: IPreviewEligibleEmployeesInputDTO,
  ): Promise<IPreviewEligibleEmployeesResult> {
    this.assertValidPeriod(input.month, input.year)
    const periodStart = new Date(Date.UTC(input.year, input.month - 1, 1))
    const scopeTargets = flattenScopeTargets(input)

    const [activeEmployees, existingPeriodPayslips] = await Promise.all([
      this.listActiveEmployeesForScope(),
      this.prisma.payslip.findMany({
        where: {
          payroll: {
            periodYear: input.year,
            periodMonth: input.month,
            deletedAt: null,
            status: { not: PAYROLL_STATUS.REJECTED },
          },
        },
        select: {
          employeeId: true,
          payroll: { select: { id: true, name: true } },
        },
      }),
    ])

    const alreadyPayrolledMap = new Map(
      existingPeriodPayslips.map((row) => [row.employeeId, row.payroll] as const),
    )

    const scopedEmployees = activeEmployees.filter((emp) =>
      matchesPayrollScope(emp, input.scopeType, scopeTargets),
    )

    const configsMap = await this.loadActiveSalaryConfigsMap(
      scopedEmployees.map((e) => e.id),
      periodStart,
    )

    const eligibleEmployees: IPreviewEligibleEmployeesResult["eligibleEmployees"] = []
    const excludedAlreadyPayrolled: IPreviewEligibleEmployeesResult["excludedAlreadyPayrolled"] = []
    const excludedMissingSalaryConfig: IPreviewEligibleEmployeesResult["excludedMissingSalaryConfig"] =
      []

    for (const emp of scopedEmployees) {
      const existingPayroll = alreadyPayrolledMap.get(emp.id)
      if (existingPayroll) {
        excludedAlreadyPayrolled.push({
          id: emp.id,
          fullName: emp.fullName,
          employeeCode: emp.employeeCode,
          existingPayrollId: existingPayroll.id,
          existingPayrollName: existingPayroll.name,
        })
        continue
      }

      const config = configsMap.get(emp.id)
      if (!config) {
        excludedMissingSalaryConfig.push({
          id: emp.id,
          fullName: emp.fullName,
          employeeCode: emp.employeeCode,
        })
        continue
      }

      eligibleEmployees.push({
        id: emp.id,
        fullName: emp.fullName,
        employeeCode: emp.employeeCode,
        email: emp.email,
        position: emp.position,
        employeeType: emp.employeeType,
        workScheduleType: emp.workScheduleType,
        templateName: config.template.name,
        baseSalary: Number(config.baseSalary),
      })
    }

    return {
      eligibleEmployees,
      excludedAlreadyPayrolled,
      excludedMissingSalaryConfig,
    }
  }

  async generatePayroll(
    inputOrMonth: IGeneratePayrollInputDTO | number,
    yearArg?: number,
    nameArg?: string,
    actorId?: string,
  ): Promise<Payroll> {
    const input: IGeneratePayrollInputDTO =
      typeof inputOrMonth === "number"
        ? {
            month: inputOrMonth,
            year: yearArg as number,
            name: nameArg,
            scopeType: PAYROLL_SCOPE_TYPE.ALL,
          }
        : inputOrMonth

    this.assertValidPeriod(input.month, input.year)
    const finalName = input.name?.trim() || generateDefaultPayrollName(input.month, input.year)
    const scopeTargets = flattenScopeTargets(input)

    // Phase 1: Batch reads outside write transaction
    const existing = await this.payrollRepo.findByPeriod(input.month, input.year, finalName)
    if (existing) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_ALREADY_EXISTS,
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
      )
    }

    const periodStart = new Date(Date.UTC(input.year, input.month - 1, 1))
    const periodEnd = new Date(Date.UTC(input.year, input.month, 0))

    const [activeEmployees, existingPeriodPayslips, activeComponents, periodAdjustments] =
      await Promise.all([
        this.listActiveEmployeesForScope(),
        this.prisma.payslip.findMany({
          where: {
            payroll: {
              periodYear: input.year,
              periodMonth: input.month,
              deletedAt: null,
              status: { not: PAYROLL_STATUS.REJECTED },
            },
          },
          select: {
            employeeId: true,
            employee: { select: { fullName: true } },
          },
        }),
        this.prisma.salaryComponent.findMany({
          where: { isActive: true, deletedAt: null },
        }),
        this.prisma.payrollAdjustment.findMany({
          where: {
            periodYear: input.year,
            periodMonth: input.month,
            isActive: true,
            deletedAt: null,
          },
          include: { targets: true },
          orderBy: { createdAt: "asc" },
        }),
      ])

    const alreadyPayrolledIds = new Set(existingPeriodPayslips.map((p) => p.employeeId))
    const scopedEmployees = activeEmployees.filter((emp) =>
      matchesPayrollScope(emp, input.scopeType, scopeTargets),
    )

    if (input.scopeType === PAYROLL_SCOPE_TYPE.EMPLOYEES) {
      const duplicates = scopedEmployees.filter((e) => alreadyPayrolledIds.has(e.id))
      if (duplicates.length > 0) {
        throw new AppError(
          PAYROLL_MESSAGES.ERRORS.PAYROLL_DUPLICATE_EMPLOYEES(duplicates.map((d) => d.fullName)),
          HttpStatusCode.CONFLICT,
          ErrorLayer.SERVICE,
        )
      }
    }

    const eligibleEmployees = scopedEmployees.filter((emp) => !alreadyPayrolledIds.has(emp.id))
    const eligibleIds = eligibleEmployees.map((e) => e.id)

    const configsByEmployeeId = await this.loadActiveSalaryConfigsMap(eligibleIds, periodStart)
    const employeesWithConfig = eligibleEmployees.filter((e) => configsByEmployeeId.has(e.id))

    if (employeesWithConfig.length === 0) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NO_ELIGIBLE_EMPLOYEES,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    const {
      attendanceByEmployeeId,
      appsByEmployeeId,
      spentTimeByEmployeeId,
      encashedByEmployeeId,
      projectNameById,
    } = await this.loadPeriodCalculationSources(
      employeesWithConfig,
      periodStart,
      periodEnd,
      input.year,
      input.month,
    )

    const defaultHourlyRate = this.resolveConstantNumericValue(
      activeComponents,
      "partTimeDefaultHourlyRate",
      0,
    )

    // Compute drafts + build union PayrollItem columns
    const unionColumns = new Map<string, IUnionColumnDraft>()
    const payslipDrafts: IComputedPayslipDraft[] = []

    for (const emp of employeesWithConfig) {
      const config = configsByEmployeeId.get(emp.id)
      if (!config) continue

      const matchedAdjustments = periodAdjustments.filter((adj) =>
        matchesPayrollScope(emp, adj.scopeType, adj.targets),
      )

      this.registerUnionColumns(unionColumns, config, matchedAdjustments)

      const draft = this.computeEmployeePayslipDraft({
        employee: emp,
        config,
        activeComponents,
        matchedAdjustments,
        attendanceRecords: attendanceByEmployeeId.get(emp.id) ?? [],
        approvedApps: appsByEmployeeId.get(emp.id) ?? [],
        spentTimeRows: spentTimeByEmployeeId.get(emp.id) ?? [],
        encashedLeaveDays: encashedByEmployeeId.get(emp.id) ?? 0,
        projectNameById,
        defaultHourlyRate,
      })
      payslipDrafts.push(draft)
    }

    const orderedColumns = this.sortUnionColumns([...unionColumns.values()])

    // Phase 2: Atomic write transaction (Header + ApplyTargets + Items + Payslips + Details + Advances + Rollup + Audit)
    const payroll = await this.prisma.$transaction(
      async (tx) => {
        // Race-condition guard inside transaction
        const existingInTx = await tx.payroll.findFirst({
          where: {
            periodYear: input.year,
            periodMonth: input.month,
            name: finalName,
            deletedAt: null,
          },
        })
        if (existingInTx) {
          throw new AppError(
            PAYROLL_MESSAGES.ERRORS.PAYROLL_ALREADY_EXISTS,
            HttpStatusCode.CONFLICT,
            ErrorLayer.SERVICE,
          )
        }

        const raceDuplicates = await tx.payslip.findMany({
          where: {
            employeeId: { in: payslipDrafts.map((d) => d.employeeId) },
            payroll: {
              periodYear: input.year,
              periodMonth: input.month,
              deletedAt: null,
              status: { not: PAYROLL_STATUS.REJECTED },
            },
          },
          select: { employee: { select: { fullName: true } } },
        })
        if (raceDuplicates.length > 0) {
          throw new AppError(
            PAYROLL_MESSAGES.ERRORS.PAYROLL_DUPLICATE_EMPLOYEES(
              raceDuplicates.map((r) => r.employee.fullName),
            ),
            HttpStatusCode.CONFLICT,
            ErrorLayer.SERVICE,
          )
        }

        const createdPayroll = await tx.payroll.create({
          data: {
            periodMonth: input.month,
            periodYear: input.year,
            name: finalName,
            scopeType: input.scopeType,
            status: PAYROLL_STATUS.DRAFT,
            createdById: actorId ?? null,
            applyTargets:
              scopeTargets.length > 0
                ? {
                    create: scopeTargets.map((t) => ({
                      positionId: t.positionId ?? null,
                      employeeType: t.employeeType ?? null,
                      workScheduleType: t.workScheduleType ?? null,
                      employeeId: t.employeeId ?? null,
                    })),
                  }
                : undefined,
          },
        })

        // Snapshot union PayrollItem columns
        const createdItems = await tx.payrollItem.createManyAndReturn({
          data: orderedColumns.map((col, idx) => ({
            payrollId: createdPayroll.id,
            source: col.source,
            componentId: col.componentId,
            adjustmentId: col.adjustmentId,
            code: col.code,
            name: col.name,
            type: col.type,
            valueType: col.valueType,
            isTaxable: col.isTaxable,
            formulaSnapshot: col.formulaSnapshot,
            sortOrder: (idx + 1) * 10,
          })),
          select: { id: true, code: true },
        })
        const itemIdByCode = new Map(createdItems.map((i) => [i.code, i.id] as const))

        // Create Payslips + Details + FIFO Advance Offsets
        for (const draft of payslipDrafts) {
          const createdPayslip = await tx.payslip.create({
            data: {
              payrollId: createdPayroll.id,
              employeeId: draft.employeeId,
              salaryConfigId: draft.salaryConfigId,
              totalAdditions: draft.totalAdditions,
              totalTaxableIncome: draft.totalTaxableIncome,
              totalDeductions: draft.totalDeductions,
              netSalary: draft.netSalary,
              totalAdvanceDeducted: 0,
              takeHomePay: draft.netSalary,
              workingDays: draft.workingDays,
              absentDays: draft.absentDays,
              overtimeMinutes: draft.overtimeMinutes,
              systemContextSnapshot: draft.systemContextSnapshot,
              partTimeBreakdown: draft.partTimeBreakdown
                ? (draft.partTimeBreakdown as unknown as Prisma.InputJsonValue)
                : Prisma.JsonNull,
            },
          })

          const detailsToCreate = draft.details
            .map((d) => {
              const payrollItemId = itemIdByCode.get(d.code)
              if (!payrollItemId) return null
              return {
                payslipId: createdPayslip.id,
                payrollItemId,
                componentId: d.componentId,
                adjustmentId: d.adjustmentId,
                code: d.code,
                name: d.name,
                type: d.type,
                isTaxable: d.isTaxable,
                formulaUsed: d.formulaUsed,
                overrideFormula: d.overrideFormula,
                value: d.value,
              }
            })
            .filter((item): item is NonNullable<typeof item> => item !== null)

          if (detailsToCreate.length > 0) {
            await tx.payslipDetail.createMany({ data: detailsToCreate })
          }

          await refreshPayslipAdvanceDeductions(tx, {
            payslipId: createdPayslip.id,
            payrollId: createdPayroll.id,
            employeeId: draft.employeeId,
            periodYear: input.year,
            periodMonth: input.month,
            netSalary: draft.netSalary,
          })
        }

        await recomputePayrollHeaderTotals(tx, createdPayroll.id)

        if (actorId) {
          await tx.payrollAuditLog.create({
            data: {
              payrollId: createdPayroll.id,
              action: PAYROLL_AUDIT_ACTION.GENERATED,
              reason: `Khởi tạo bảng lương kỳ ${input.month}/${input.year} (${payslipDrafts.length} nhân viên)`,
              metadata: {
                scopeType: input.scopeType,
                employeeCount: payslipDrafts.length,
                columnCount: orderedColumns.length,
              },
              actedById: actorId,
            },
          })
        }

        return tx.payroll.findUniqueOrThrow({ where: { id: createdPayroll.id } })
      },
      { maxWait: PAYROLL_TX_MAX_WAIT_MS, timeout: PAYROLL_TX_TIMEOUT_MS },
    )

    this.notifications?.notifyGeneratedPayroll(
      payroll,
      payslipDrafts.map(({ employeeId }) => employeeId),
    )

    return payroll
  }

  async getPayroll(month: number, year: number, name?: string): Promise<Payroll> {
    const finalName = name || generateDefaultPayrollName(month, year)
    const payroll = await this.payrollRepo.findByPeriod(month, year, finalName)
    if (!payroll) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    return payroll
  }

  async getPayrollById(id: string): Promise<PayrollMatrixResponse> {
    const payroll = await this.prisma.payroll.findFirst({
      where: { id, deletedAt: null },
      include: {
        applyTargets: true,
        items: { orderBy: { sortOrder: "asc" } },
      },
    })
    if (!payroll) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }

    const payslips = await this.payslipRepo.findByPayroll(id)
    const employeeIds = Array.from(new Set(payslips.map((p) => p.employeeId)))
    const { startDate, endDate } = this.getPayrollPeriodDateRange(
      payroll.periodMonth,
      payroll.periodYear,
    )
    const records = employeeIds.length
      ? await this.attendanceRepo.queryRecords({ employeeIds, startDate, endDate })
      : []

    const recordsByEmployee = new Map<string, IAttendanceRecordDTO[]>()
    for (const record of records ?? []) {
      const bucket = recordsByEmployee.get(record.employeeId) ?? []
      bucket.push(record)
      recordsByEmployee.set(record.employeeId, bucket)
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

  async listPayrolls(filter: {
    status?: PayrollStatus
    year?: number
    month?: number
  }): Promise<Payroll[]> {
    return this.payrollRepo.findAll(filter)
  }

  async updateColumnFormula(
    payrollId: string,
    itemId: string,
    dto: IUpdateColumnFormulaDTO,
    actorId: string,
  ): Promise<PayrollMatrixResponse> {
    const payroll = await this.prisma.payroll.findFirst({
      where: { id: payrollId, deletedAt: null },
      include: { items: true },
    })
    if (!payroll) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    if (!isEditableStatus(payroll.status)) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_LOCKED,
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
      )
    }

    const targetItem = payroll.items.find((i) => i.id === itemId)
    if (!targetItem) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_ITEM_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }

    const activeComponents = await this.prisma.salaryComponent.findMany({
      where: { isActive: true, deletedAt: null },
    })

    // Validate new formula if overriding (null restores original formulaSnapshot)
    const nextFormula = dto.formula ?? targetItem.formulaSnapshot
    this.validateFormulaAgainstGraph(targetItem.code, nextFormula, activeComponents, payroll.items)

    const oldFormula = targetItem.overrideFormula ?? targetItem.formulaSnapshot

    await this.prisma.$transaction(
      async (tx) => {
        await tx.payrollItem.update({
          where: { id: targetItem.id },
          data: { overrideFormula: dto.formula },
        })

        // Recalculate every payslip that contains this column
        const affectedPayslips = await tx.payslip.findMany({
          where: {
            payrollId,
            details: { some: { payrollItemId: targetItem.id } },
          },
          include: { details: true },
        })

        const updatedItems = await tx.payrollItem.findMany({ where: { payrollId } })
        for (const ps of affectedPayslips) {
          await this.recomputePersistedPayslip(tx, {
            payroll,
            payslip: ps,
            payrollItems: updatedItems,
            activeComponents,
          })
        }

        await recomputePayrollHeaderTotals(tx, payrollId)

        await tx.payrollAuditLog.create({
          data: {
            payrollId,
            action: PAYROLL_AUDIT_ACTION.COLUMN_FORMULA_UPDATED,
            targetCode: targetItem.code,
            oldFormula,
            newFormula: nextFormula,
            reason: dto.reason,
            metadata: {
              itemId: targetItem.id,
              itemName: targetItem.name,
              isResetToOriginal: dto.formula === null,
              affectedPayslipCount: affectedPayslips.length,
            },
            actedById: actorId,
          },
        })
      },
      { maxWait: PAYROLL_TX_MAX_WAIT_MS, timeout: PAYROLL_TX_TIMEOUT_MS },
    )

    return this.getPayrollById(payrollId)
  }

  async updateCellFormula(
    payrollId: string,
    payslipId: string,
    detailId: string,
    dto: IUpdateCellFormulaDTO,
    actorId: string,
  ): Promise<PayrollMatrixResponse> {
    const payroll = await this.prisma.payroll.findFirst({
      where: { id: payrollId, deletedAt: null },
      include: { items: true },
    })
    if (!payroll) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    if (!isEditableStatus(payroll.status)) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_LOCKED,
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
      )
    }

    const payslip = await this.prisma.payslip.findFirst({
      where: { id: payslipId, payrollId },
      include: { details: true },
    })
    if (!payslip) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYSLIP_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }

    const detail = payslip.details.find((d) => d.id === detailId)
    if (!detail) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYSLIP_DETAIL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }

    const activeComponents = await this.prisma.salaryComponent.findMany({
      where: { isActive: true, deletedAt: null },
    })

    const item = payroll.items.find((i) => i.id === detail.payrollItemId)
    const fallbackFormula = item?.overrideFormula ?? item?.formulaSnapshot ?? detail.formulaUsed
    const nextFormula = dto.formula ?? fallbackFormula

    this.validateFormulaAgainstGraph(detail.code, nextFormula, activeComponents, payroll.items)

    const oldFormula = detail.overrideFormula ?? detail.formulaUsed
    const oldValue = Number(detail.value)

    await this.prisma.$transaction(
      async (tx) => {
        await tx.payslipDetail.update({
          where: { id: detail.id },
          data: { overrideFormula: dto.formula },
        })

        const reloadedPayslip = await tx.payslip.findUniqueOrThrow({
          where: { id: payslip.id },
          include: { details: true },
        })

        const recomputed = await this.recomputePersistedPayslip(tx, {
          payroll,
          payslip: reloadedPayslip,
          payrollItems: payroll.items,
          activeComponents,
        })

        await recomputePayrollHeaderTotals(tx, payrollId)

        const newValue = recomputed.values.get(detail.code) ?? 0
        await tx.payrollAuditLog.create({
          data: {
            payrollId,
            payslipId: payslip.id,
            action: PAYROLL_AUDIT_ACTION.CELL_FORMULA_UPDATED,
            targetCode: detail.code,
            oldFormula,
            newFormula: nextFormula,
            oldValue,
            newValue,
            reason: dto.reason,
            metadata: {
              detailId: detail.id,
              isResetToColumn: dto.formula === null,
            },
            actedById: actorId,
          },
        })
      },
      { maxWait: PAYROLL_TX_MAX_WAIT_MS, timeout: PAYROLL_TX_TIMEOUT_MS },
    )

    return this.getPayrollById(payrollId)
  }

  async recalculatePayroll(
    payrollId: string,
    dto: IRecalculatePayrollDTO,
    actorId: string,
  ): Promise<PayrollMatrixResponse> {
    const payroll = await this.prisma.payroll.findFirst({
      where: { id: payrollId, deletedAt: null },
      include: {
        items: true,
        payslips: {
          include: {
            details: true,
            employee: {
              select: {
                id: true,
                fullName: true,
                employeeCode: true,
                email: true,
                position: true,
                positionId: true,
                employeeType: true,
                workScheduleType: true,
              },
            },
          },
        },
      },
    })

    if (!payroll) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    if (!isEditableStatus(payroll.status)) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_LOCKED,
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
      )
    }

    const targetPayslips = dto.employeeIds?.length
      ? payroll.payslips.filter((ps) => dto.employeeIds?.includes(ps.employeeId))
      : payroll.payslips

    const periodStart = new Date(Date.UTC(payroll.periodYear, payroll.periodMonth - 1, 1))
    const periodEnd = new Date(Date.UTC(payroll.periodYear, payroll.periodMonth, 0))

    const [activeComponents, periodAdjustments, configsByEmployeeId] = await Promise.all([
      this.prisma.salaryComponent.findMany({ where: { isActive: true, deletedAt: null } }),
      this.prisma.payrollAdjustment.findMany({
        where: {
          periodYear: payroll.periodYear,
          periodMonth: payroll.periodMonth,
          isActive: true,
          deletedAt: null,
        },
        include: { targets: true },
        orderBy: { createdAt: "asc" },
      }),
      this.loadActiveSalaryConfigsMap(
        targetPayslips.map((p) => p.employeeId),
        periodStart,
      ),
    ])

    const targetEmployees: IEmployeeForPayrollScope[] = targetPayslips.map((ps) => ps.employee)
    const {
      attendanceByEmployeeId,
      appsByEmployeeId,
      spentTimeByEmployeeId,
      encashedByEmployeeId,
      projectNameById,
    } = await this.loadPeriodCalculationSources(
      targetEmployees,
      periodStart,
      periodEnd,
      payroll.periodYear,
      payroll.periodMonth,
    )

    const defaultHourlyRate = this.resolveConstantNumericValue(
      activeComponents,
      "partTimeDefaultHourlyRate",
      0,
    )

    await this.prisma.$transaction(
      async (tx) => {
        if (dto.resetOverrides) {
          await tx.payrollItem.updateMany({
            where: { payrollId },
            data: { overrideFormula: null },
          })
        }

        const existingItems = await tx.payrollItem.findMany({
          where: { payrollId },
          orderBy: { sortOrder: "asc" },
        })
        const itemByCode = new Map(existingItems.map((i) => [i.code, i] as const))
        let maxSortOrder = existingItems.reduce((m, i) => Math.max(m, i.sortOrder), 0)

        for (const ps of targetPayslips) {
          const config = configsByEmployeeId.get(ps.employeeId)
          if (!config) continue

          const matchedAdjustments = periodAdjustments.filter((adj) =>
            matchesPayrollScope(ps.employee, adj.scopeType, adj.targets),
          )

          // Ensure any new component/adjustment columns exist in PayrollItem
          const neededColumns = new Map<string, IUnionColumnDraft>()
          this.registerUnionColumns(neededColumns, config, matchedAdjustments)
          for (const col of this.sortUnionColumns([...neededColumns.values()])) {
            if (!itemByCode.has(col.code)) {
              maxSortOrder += 10
              const created = await tx.payrollItem.create({
                data: {
                  payrollId,
                  source: col.source,
                  componentId: col.componentId,
                  adjustmentId: col.adjustmentId,
                  code: col.code,
                  name: col.name,
                  type: col.type,
                  valueType: col.valueType,
                  isTaxable: col.isTaxable,
                  formulaSnapshot: col.formulaSnapshot,
                  sortOrder: maxSortOrder,
                },
              })
              itemByCode.set(created.code, created)
            }
          }

          // Preserve column/cell formula overrides unless resetOverrides is true
          const effectiveOverrides = new Map<string, string>()
          if (!dto.resetOverrides) {
            for (const item of itemByCode.values()) {
              if (item.overrideFormula) effectiveOverrides.set(item.code, item.overrideFormula)
            }
            for (const detail of ps.details) {
              if (detail.overrideFormula)
                effectiveOverrides.set(detail.code, detail.overrideFormula)
            }
          }

          const prevCellOverrideByCode = new Map(
            ps.details
              .filter((d) => !dto.resetOverrides && d.overrideFormula)
              .map((d) => [d.code, d.overrideFormula] as const),
          )

          const draft = this.computeEmployeePayslipDraft({
            employee: ps.employee,
            config,
            activeComponents,
            matchedAdjustments,
            attendanceRecords: attendanceByEmployeeId.get(ps.employeeId) ?? [],
            approvedApps: appsByEmployeeId.get(ps.employeeId) ?? [],
            spentTimeRows: spentTimeByEmployeeId.get(ps.employeeId) ?? [],
            encashedLeaveDays: encashedByEmployeeId.get(ps.employeeId) ?? 0,
            projectNameById,
            defaultHourlyRate,
            extraOverrides: effectiveOverrides,
          })

          await tx.payslip.update({
            where: { id: ps.id },
            data: {
              salaryConfigId: config.id,
              totalAdditions: draft.totalAdditions,
              totalTaxableIncome: draft.totalTaxableIncome,
              totalDeductions: draft.totalDeductions,
              netSalary: draft.netSalary,
              workingDays: draft.workingDays,
              absentDays: draft.absentDays,
              overtimeMinutes: draft.overtimeMinutes,
              systemContextSnapshot: draft.systemContextSnapshot,
              partTimeBreakdown: draft.partTimeBreakdown
                ? (draft.partTimeBreakdown as unknown as Prisma.InputJsonValue)
                : Prisma.JsonNull,
            },
          })

          await tx.payslipDetail.deleteMany({ where: { payslipId: ps.id } })
          const detailsToCreate = draft.details
            .map((d) => {
              const item = itemByCode.get(d.code)
              if (!item) return null
              return {
                payslipId: ps.id,
                payrollItemId: item.id,
                componentId: d.componentId,
                adjustmentId: d.adjustmentId,
                code: d.code,
                name: d.name,
                type: d.type,
                isTaxable: d.isTaxable,
                formulaUsed: d.formulaUsed,
                overrideFormula: prevCellOverrideByCode.get(d.code) ?? null,
                value: d.value,
              }
            })
            .filter((item): item is NonNullable<typeof item> => item !== null)

          if (detailsToCreate.length > 0) {
            await tx.payslipDetail.createMany({ data: detailsToCreate })
          }

          await refreshPayslipAdvanceDeductions(tx, {
            payslipId: ps.id,
            payrollId,
            employeeId: ps.employeeId,
            periodYear: payroll.periodYear,
            periodMonth: payroll.periodMonth,
            netSalary: draft.netSalary,
          })
        }

        await recomputePayrollHeaderTotals(tx, payrollId)

        await tx.payrollAuditLog.create({
          data: {
            payrollId,
            action: PAYROLL_AUDIT_ACTION.RECALCULATED,
            reason: dto.reason,
            metadata: {
              recalculatedCount: targetPayslips.length,
              resetOverrides: Boolean(dto.resetOverrides),
            },
            actedById: actorId,
          },
        })
      },
      { maxWait: PAYROLL_TX_MAX_WAIT_MS, timeout: PAYROLL_TX_TIMEOUT_MS },
    )

    return this.getPayrollById(payrollId)
  }

  async getAuditLogs(payrollId: string): Promise<PayrollAuditLogWithActor[]> {
    const payroll = await this.payrollRepo.findById(payrollId)
    if (!payroll) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }

    return this.prisma.payrollAuditLog.findMany({
      where: { payrollId },
      include: {
        actedBy: { select: { id: true, fullName: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    })
  }

  async submitPayroll(payrollId: string, actorId: string): Promise<Payroll> {
    const payroll = await this.payrollRepo.findById(payrollId)
    if (!payroll) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    if (payroll.status !== PAYROLL_STATUS.DRAFT) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_SUBMIT_ONLY_DRAFT,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.payroll.update({
        where: { id: payrollId },
        data: { status: PAYROLL_STATUS.PENDING_APPROVAL, version: { increment: 1 } },
      })
      await tx.payrollAuditLog.create({
        data: {
          payrollId,
          action: PAYROLL_AUDIT_ACTION.STATUS_CHANGED,
          reason: "Gửi bảng lương chờ phê duyệt",
          metadata: { from: payroll.status, to: PAYROLL_STATUS.PENDING_APPROVAL },
          actedById: actorId,
        },
      })
      return updated
    })
  }

  async approvePayroll(payrollId: string, approverId: string): Promise<Payroll> {
    const payroll = await this.payrollRepo.findById(payrollId)
    if (!payroll) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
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

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.payroll.update({
        where: { id: payrollId },
        data: {
          status: PAYROLL_STATUS.APPROVED,
          approvedById: approverId,
          approvedAt: new Date(),
          version: { increment: 1 },
        },
      })
      await tx.payrollAuditLog.create({
        data: {
          payrollId,
          action: PAYROLL_AUDIT_ACTION.STATUS_CHANGED,
          reason: "Phê duyệt bảng lương",
          metadata: { from: payroll.status, to: PAYROLL_STATUS.APPROVED },
          actedById: approverId,
        },
      })
      return updated
    })
  }

  async rejectPayroll(payrollId: string, approverId: string, reason: string): Promise<Payroll> {
    const payroll = await this.payrollRepo.findById(payrollId)
    if (!payroll) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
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

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.payroll.update({
        where: { id: payrollId },
        data: {
          status: PAYROLL_STATUS.REJECTED,
          approvedById: approverId,
          approvedAt: new Date(),
          rejectReason: reason,
          version: { increment: 1 },
        },
      })
      await tx.payrollAuditLog.create({
        data: {
          payrollId,
          action: PAYROLL_AUDIT_ACTION.STATUS_CHANGED,
          reason: reason || "Từ chối bảng lương",
          metadata: { from: payroll.status, to: PAYROLL_STATUS.REJECTED },
          actedById: approverId,
        },
      })
      return updated
    })
  }

  async reopenPayroll(payrollId: string, actorId: string): Promise<Payroll> {
    const payroll = await this.payrollRepo.findById(payrollId)
    if (!payroll) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    if (payroll.status !== PAYROLL_STATUS.REJECTED) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_REOPEN_ONLY_REJECTED,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.payroll.update({
        where: { id: payrollId },
        data: {
          status: PAYROLL_STATUS.DRAFT,
          rejectReason: null,
          version: { increment: 1 },
        },
      })
      await tx.payrollAuditLog.create({
        data: {
          payrollId,
          action: PAYROLL_AUDIT_ACTION.STATUS_CHANGED,
          reason: "Mở lại bảng lương về trạng thái nháp để chỉnh sửa",
          metadata: { from: PAYROLL_STATUS.REJECTED, to: PAYROLL_STATUS.DRAFT },
          actedById: actorId,
        },
      })
      return updated
    })
  }

  async markPayrollPaid(payrollId: string, actorId: string): Promise<Payroll> {
    const payroll = await this.payrollRepo.findById(payrollId)
    if (!payroll) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    if (payroll.status !== PAYROLL_STATUS.APPROVED) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_PAY_ONLY_APPROVED,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    return this.prisma.$transaction(
      async (tx) => {
        // Confirm all RESERVED advance deductions and reduce SalaryAdvance.remainingAmount
        const reservedDeductions = await tx.salaryAdvanceDeduction.findMany({
          where: {
            status: ADVANCE_DEDUCTION_STATUS.RESERVED,
            payslip: { payrollId },
          },
          include: { advance: true },
        })

        for (const ded of reservedDeductions) {
          await tx.salaryAdvanceDeduction.update({
            where: { id: ded.id },
            data: { status: ADVANCE_DEDUCTION_STATUS.CONFIRMED },
          })

          const currentAdv = await tx.salaryAdvance.findUniqueOrThrow({
            where: { id: ded.advanceId },
          })
          const nextRemaining = Math.max(
            0,
            round2(Number(currentAdv.remainingAmount) - Number(ded.amount)),
          )
          const nextStatus =
            nextRemaining <= 0
              ? SALARY_ADVANCE_STATUS.FULLY_DEDUCTED
              : SALARY_ADVANCE_STATUS.PARTIALLY_DEDUCTED

          await tx.salaryAdvance.update({
            where: { id: ded.advanceId },
            data: {
              remainingAmount: nextRemaining,
              status: nextStatus,
            },
          })
        }

        const paidPayroll = await tx.payroll.update({
          where: { id: payrollId },
          data: {
            status: PAYROLL_STATUS.PAID,
            paidAt: new Date(),
            version: { increment: 1 },
          },
        })

        await tx.payrollAuditLog.create({
          data: {
            payrollId,
            action: PAYROLL_AUDIT_ACTION.STATUS_CHANGED,
            reason: "Xác nhận thanh toán bảng lương và chốt cấn trừ tạm ứng",
            metadata: {
              from: PAYROLL_STATUS.APPROVED,
              to: PAYROLL_STATUS.PAID,
              confirmedAdvanceDeductions: reservedDeductions.length,
            },
            actedById: actorId,
          },
        })

        return paidPayroll
      },
      { maxWait: PAYROLL_TX_MAX_WAIT_MS, timeout: PAYROLL_TX_TIMEOUT_MS },
    )
  }

  async deletePayroll(payrollId: string, _actorId: string): Promise<void> {
    const payroll = await this.payrollRepo.findById(payrollId)
    if (!payroll) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    if (!isEditableStatus(payroll.status)) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYROLL_DELETE_ONLY_DRAFT,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    // Hard-delete draft/rejected payroll so reserved advances are released and period/name can be re-generated cleanly
    await this.prisma.payroll.delete({ where: { id: payrollId } })
  }

  async getPayslip(payrollId: string, employeeId: string): Promise<PayslipWithDetails> {
    const payslip = await this.payslipRepo.findOne(payrollId, employeeId)
    if (!payslip) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.PAYSLIP_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    return payslip
  }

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

  // Internal Calculation & Formula Helpers

  private assertValidPeriod(month: number, year: number): void {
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
  }

  private async listActiveEmployeesForScope(): Promise<IEmployeeForPayrollScope[]> {
    return this.prisma.employee.findMany({
      where: { status: EMPLOYEE_STATUS.ACTIVE, deletedAt: null },
      select: {
        id: true,
        fullName: true,
        employeeCode: true,
        email: true,
        position: true,
        positionId: true,
        employeeType: true,
        workScheduleType: true,
      },
      orderBy: { fullName: "asc" },
    })
  }

  private async loadPeriodCalculationSources(
    employees: readonly IEmployeeForPayrollScope[],
    periodStart: Date,
    periodEnd: Date,
    year: number,
    month: number,
  ) {
    const ftIds = employees.filter((e) => !isPartTimeWorkSchedule(e)).map((e) => e.id)
    const ptIds = employees.filter((e) => isPartTimeWorkSchedule(e)).map((e) => e.id)

    const [approvedApps, attendanceRecords, spentTimeByEmployeeId, encashedByEmployeeId] =
      await Promise.all([
        ftIds.length > 0
          ? this.prisma.application.findMany({
              where: {
                employeeId: { in: ftIds },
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
        ftIds.length > 0
          ? this.attendanceRepo.queryRecords({
              employeeIds: ftIds,
              startDate: periodStart.toISOString(),
              endDate: periodEnd.toISOString(),
            })
          : Promise.resolve([]),
        this.loadApprovedSpentTimeMap(ptIds, periodStart, periodEnd),
        this.loadEncashedLeaveDaysMap(ftIds, year, month),
      ])

    const projectIds = new Set<string>()
    for (const rows of spentTimeByEmployeeId.values()) {
      for (const row of rows) projectIds.add(row.projectId)
    }
    const projects =
      projectIds.size > 0
        ? await this.prisma.project.findMany({
            where: { id: { in: [...projectIds] } },
            select: { id: true, name: true },
          })
        : []
    const projectNameById = new Map(projects.map((p) => [p.id, p.name] as const))

    const appsByEmployeeId = new Map<string, typeof approvedApps>()
    for (const app of approvedApps) {
      const bucket = appsByEmployeeId.get(app.employeeId) ?? []
      bucket.push(app)
      appsByEmployeeId.set(app.employeeId, bucket)
    }

    const attendanceByEmployeeId = new Map<string, IAttendanceRecordDTO[]>()
    for (const record of attendanceRecords ?? []) {
      const bucket = attendanceByEmployeeId.get(record.employeeId) ?? []
      bucket.push(record)
      attendanceByEmployeeId.set(record.employeeId, bucket)
    }

    return {
      attendanceByEmployeeId,
      appsByEmployeeId,
      spentTimeByEmployeeId,
      encashedByEmployeeId,
      projectNameById,
    }
  }

  private resolveConstantNumericValue(
    components: readonly SalaryComponent[],
    code: string,
    fallback: number,
  ): number {
    const comp = components.find((c) => c.code === code)
    if (!comp) return fallback
    const parsed = Number(comp.formula)
    return Number.isFinite(parsed) ? parsed : fallback
  }

  private registerUnionColumns(
    unionColumns: Map<string, IUnionColumnDraft>,
    config: EmployeeSalaryConfigWithTemplate,
    matchedAdjustments: readonly AdjustmentWithTargets[],
  ): void {
    for (const tc of config.template.components) {
      if (!unionColumns.has(tc.component.code)) {
        unionColumns.set(tc.component.code, {
          source: PAYROLL_ITEM_SOURCE.COMPONENT,
          componentId: tc.component.id,
          adjustmentId: null,
          code: tc.component.code,
          name: tc.displayName ?? tc.component.name,
          type: tc.component.type,
          valueType: tc.component.valueType,
          isTaxable: tc.component.isTaxable,
          formulaSnapshot: tc.overrideFormula ?? tc.component.formula,
          sortOrder: tc.sortOrder,
        })
      }
    }

    for (const adj of matchedAdjustments) {
      if (!unionColumns.has(adj.code)) {
        unionColumns.set(adj.code, {
          source: PAYROLL_ITEM_SOURCE.ADJUSTMENT,
          componentId: null,
          adjustmentId: adj.id,
          code: adj.code,
          name: adj.name,
          type: adj.type,
          valueType: "CURRENCY",
          isTaxable: adj.isTaxable,
          formulaSnapshot: adj.formula,
          sortOrder: 1000,
        })
      }
    }
  }

  private sortUnionColumns(columns: IUnionColumnDraft[]): IUnionColumnDraft[] {
    const groupRank = (col: IUnionColumnDraft): number => {
      if (col.type === COMPONENT_TYPE.ADDITION && col.source === PAYROLL_ITEM_SOURCE.COMPONENT)
        return 0
      if (col.type === COMPONENT_TYPE.ADDITION && col.source === PAYROLL_ITEM_SOURCE.ADJUSTMENT)
        return 1
      if (col.type === COMPONENT_TYPE.DEDUCTION && col.source === PAYROLL_ITEM_SOURCE.COMPONENT)
        return 2
      if (col.type === COMPONENT_TYPE.DEDUCTION && col.source === PAYROLL_ITEM_SOURCE.ADJUSTMENT)
        return 3
      return 4
    }
    return [...columns].sort((a, b) => {
      const rankDiff = groupRank(a) - groupRank(b)
      if (rankDiff !== 0) return rankDiff
      return a.sortOrder - b.sortOrder
    })
  }

  private computeEmployeePayslipDraft(params: {
    employee: IEmployeeForPayrollScope
    config: EmployeeSalaryConfigWithTemplate
    activeComponents: readonly SalaryComponent[]
    matchedAdjustments: readonly AdjustmentWithTargets[]
    attendanceRecords: IAttendanceRecordDTO[]
    approvedApps: Array<
      Application & {
        lateEarlyDetail: {
          employeeShiftId: string
          isLate: boolean
          durationMinutes: number
        } | null
        regimeDetail: { lateMinutes: number; earlyMinutes: number } | null
      }
    >
    spentTimeRows: readonly IApprovedSpentTimePayrollRow[]
    encashedLeaveDays: number
    projectNameById: Map<string, string>
    defaultHourlyRate: number
    extraOverrides?: ReadonlyMap<string, string>
  }): IComputedPayslipDraft {
    const isPartTime = isPartTimeWorkSchedule(params.employee)

    const attendance = isPartTime
      ? {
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
      : this.summarizeAttendance(params.attendanceRecords)

    if (!isPartTime) {
      const excused = resolveExcusedAttendanceMinutes({
        records: params.attendanceRecords,
        approvedLateEarlyApps: params.approvedApps,
        approvedRegimeApps: params.approvedApps,
      })
      attendance.lateMinutes = excused.effectiveLateMinutes
      attendance.earlyLeaveMinutes = excused.effectiveEarlyMinutes
    }

    const ptSummary = this.summarizePartTimeSpentTime(
      params.spentTimeRows,
      params.projectNameById,
      params.defaultHourlyRate,
    )
    if (isPartTime) {
      attendance.overtimeMinutes = Math.round(
        ptSummary.overtimeHours * ATTENDANCE_TIME_RULES.MINUTES_PER_HOUR,
      )
    }

    const systemContext: Record<string, number> = {
      [SYSTEM_COMPONENT_CODE.BASE_SALARY]: Number(params.config.baseSalary),
      [SYSTEM_COMPONENT_CODE.ACTUAL_WORKING_DAYS]: attendance.workingDays,
      [SYSTEM_COMPONENT_CODE.ABSENT_DAYS]: attendance.absentDays,
      [SYSTEM_COMPONENT_CODE.PAID_LEAVE_DAYS]: attendance.paidLeaveDays,
      [SYSTEM_COMPONENT_CODE.UNPAID_LEAVE_DAYS]: attendance.unpaidLeaveDays,
      [SYSTEM_COMPONENT_CODE.ENCASHED_LEAVE_DAYS]: params.encashedLeaveDays,
      [SYSTEM_COMPONENT_CODE.OVERTIME_MINUTES]: attendance.overtimeMinutes,
      [SYSTEM_COMPONENT_CODE.LATE_MINUTES]: attendance.lateMinutes,
      [SYSTEM_COMPONENT_CODE.EARLY_LEAVE_MINUTES]: attendance.earlyLeaveMinutes,
      [SYSTEM_COMPONENT_CODE.HOLIDAY_DAYS]: attendance.holidayDays,
      [SYSTEM_COMPONENT_CODE.TOTAL_WORK_MINUTES]: attendance.totalWorkMinutes,
      [SYSTEM_COMPONENT_CODE.TOTAL_WORK_HOURS]: round2(
        attendance.totalWorkMinutes / ATTENDANCE_TIME_RULES.MINUTES_PER_HOUR,
      ),
      [SYSTEM_COMPONENT_CODE.PART_TIME_REGULAR_PAY]: ptSummary.regularPay,
      [SYSTEM_COMPONENT_CODE.PART_TIME_OVERTIME_PAY]: ptSummary.overtimePay,
      [SYSTEM_COMPONENT_CODE.PART_TIME_TOTAL_HOURS]: ptSummary.totalHours,
      [SYSTEM_COMPONENT_CODE.PART_TIME_OVERTIME_HOURS]: ptSummary.overtimeHours,
    }

    const visibleCodes = new Set(params.config.template.components.map((tc) => tc.component.code))
    const componentOverrides = new Map<string, string>()
    for (const tc of params.config.template.components) {
      if (tc.overrideFormula) componentOverrides.set(tc.component.code, tc.overrideFormula)
    }
    if (params.extraOverrides) {
      for (const [code, formula] of params.extraOverrides.entries()) {
        componentOverrides.set(code, formula)
      }
    }

    const adjustmentNodes: IPayrollAdjustmentNodeInput[] = params.matchedAdjustments.map((adj) => ({
      code: adj.code,
      type:
        adj.type === COMPONENT_TYPE.DEDUCTION ? COMPONENT_TYPE.DEDUCTION : COMPONENT_TYPE.ADDITION,
      formula: adj.formula,
      isTaxable: adj.isTaxable,
    }))

    const evaluated = this.formulaEngine.evaluateTwoPassPayroll({
      systemContext,
      components: params.activeComponents,
      visibleComponentCodes: visibleCodes,
      componentOverrides,
      adjustments: adjustmentNodes,
    })

    const details: IComputedPayslipDraft["details"] = []

    for (const tc of params.config.template.components) {
      const code = tc.component.code
      details.push({
        code,
        componentId: tc.component.id,
        adjustmentId: null,
        name: tc.displayName ?? tc.component.name,
        type: tc.component.type,
        isTaxable: tc.component.isTaxable,
        formulaUsed: evaluated.formulasUsed.get(code) ?? tc.overrideFormula ?? tc.component.formula,
        overrideFormula: null,
        value: Math.max(0, round2(evaluated.values.get(code) ?? 0)),
      })
    }

    for (const adj of params.matchedAdjustments) {
      details.push({
        code: adj.code,
        componentId: null,
        adjustmentId: adj.id,
        name: adj.name,
        type: adj.type,
        isTaxable: adj.isTaxable,
        formulaUsed: evaluated.formulasUsed.get(adj.code) ?? adj.formula,
        overrideFormula: null,
        value: Math.max(0, round2(evaluated.values.get(adj.code) ?? 0)),
      })
    }

    return {
      employeeId: params.employee.id,
      salaryConfigId: params.config.id,
      totalAdditions: evaluated.totalAdditions,
      totalTaxableIncome: evaluated.totalTaxableIncome,
      totalDeductions: evaluated.totalDeductions,
      netSalary: evaluated.netSalary,
      workingDays: attendance.workingDays,
      absentDays: attendance.absentDays,
      overtimeMinutes: attendance.overtimeMinutes,
      systemContextSnapshot: systemContext,
      partTimeBreakdown: ptSummary.breakdown.length > 0 ? ptSummary.breakdown : null,
      details,
    }
  }

  private summarizePartTimeSpentTime(
    rows: readonly IApprovedSpentTimePayrollRow[],
    projectNameById: Map<string, string>,
    defaultHourlyRate: number,
  ): {
    regularPay: number
    overtimePay: number
    totalHours: number
    overtimeHours: number
    breakdown: IPartTimeProjectBreakdownItem[]
  } {
    if (rows.length === 0) {
      return { regularPay: 0, overtimePay: 0, totalHours: 0, overtimeHours: 0, breakdown: [] }
    }

    let regularPay = 0
    let overtimePay = 0
    let totalHours = 0
    let overtimeHours = 0
    const byProject = new Map<string, IPartTimeProjectBreakdownItem>()

    for (const row of rows) {
      const rate = row.hourlyRate ?? defaultHourlyRate
      if (!rate || rate <= 0) continue

      const isOt = row.workTimeType === SPENT_TIME_WORK_TIME_TYPE.OVERTIME
      const amount = round2(row.hours * rate)
      totalHours = round2(totalHours + row.hours)
      if (isOt) {
        overtimeHours = round2(overtimeHours + row.hours)
        overtimePay = round2(overtimePay + amount)
      } else {
        regularPay = round2(regularPay + amount)
      }

      const existing = byProject.get(row.projectId) ?? {
        projectId: row.projectId,
        projectName: projectNameById.get(row.projectId) ?? `Dự án ${row.projectId}`,
        regularHours: 0,
        overtimeHours: 0,
        hourlyRate: rate,
        regularAmount: 0,
        overtimeAmount: 0,
        totalAmount: 0,
      }
      if (isOt) {
        existing.overtimeHours = round2(existing.overtimeHours + row.hours)
        existing.overtimeAmount = round2(existing.overtimeAmount + amount)
      } else {
        existing.regularHours = round2(existing.regularHours + row.hours)
        existing.regularAmount = round2(existing.regularAmount + amount)
      }
      existing.totalAmount = round2(existing.regularAmount + existing.overtimeAmount)
      byProject.set(row.projectId, existing)
    }

    return {
      regularPay,
      overtimePay,
      totalHours,
      overtimeHours,
      breakdown: [...byProject.values()],
    }
  }

  /**
   * Re-evaluates a persisted payslip using its frozen `systemContextSnapshot` and current
   * column/cell formula overrides, then updates details and `RESERVED` advance deductions.
   */
  private async recomputePersistedPayslip(
    tx: Prisma.TransactionClient,
    params: {
      payroll: Pick<Payroll, "id" | "periodMonth" | "periodYear">
      payslip: Payslip & {
        details: Array<{
          id: string
          payrollItemId: string
          code: string
          type: ComponentType
          isTaxable: boolean
          formulaUsed: string
          overrideFormula: string | null
          adjustmentId: string | null
        }>
      }
      payrollItems: readonly PayrollItem[]
      activeComponents: readonly SalaryComponent[]
    },
  ) {
    const itemById = new Map(params.payrollItems.map((i) => [i.id, i] as const))
    const systemContext =
      (params.payslip.systemContextSnapshot as Record<string, number> | null) ?? {}

    const visibleComponentCodes = new Set<string>()
    const componentOverrides = new Map<string, string>()
    const adjustmentNodes: IPayrollAdjustmentNodeInput[] = []

    for (const detail of params.payslip.details) {
      const item = itemById.get(detail.payrollItemId)
      const effectiveFormula =
        detail.overrideFormula ??
        item?.overrideFormula ??
        item?.formulaSnapshot ??
        detail.formulaUsed

      if (detail.adjustmentId || item?.source === PAYROLL_ITEM_SOURCE.ADJUSTMENT) {
        adjustmentNodes.push({
          code: detail.code,
          type:
            detail.type === COMPONENT_TYPE.DEDUCTION
              ? COMPONENT_TYPE.DEDUCTION
              : COMPONENT_TYPE.ADDITION,
          formula: effectiveFormula,
          isTaxable: detail.isTaxable,
        })
      } else {
        visibleComponentCodes.add(detail.code)
        componentOverrides.set(detail.code, effectiveFormula)
      }
    }

    const evaluated = this.formulaEngine.evaluateTwoPassPayroll({
      systemContext,
      components: params.activeComponents,
      visibleComponentCodes,
      componentOverrides,
      adjustments: adjustmentNodes,
    })

    for (const detail of params.payslip.details) {
      const item = itemById.get(detail.payrollItemId)
      const effectiveFormula =
        detail.overrideFormula ??
        item?.overrideFormula ??
        item?.formulaSnapshot ??
        detail.formulaUsed
      const nextVal = Math.max(0, round2(evaluated.values.get(detail.code) ?? 0))

      await tx.payslipDetail.update({
        where: { id: detail.id },
        data: {
          formulaUsed: effectiveFormula,
          value: nextVal,
        },
      })
    }

    await tx.payslip.update({
      where: { id: params.payslip.id },
      data: {
        totalAdditions: evaluated.totalAdditions,
        totalTaxableIncome: evaluated.totalTaxableIncome,
        totalDeductions: evaluated.totalDeductions,
        netSalary: evaluated.netSalary,
      },
    })

    await refreshPayslipAdvanceDeductions(tx, {
      payslipId: params.payslip.id,
      payrollId: params.payroll.id,
      employeeId: params.payslip.employeeId,
      periodYear: params.payroll.periodYear,
      periodMonth: params.payroll.periodMonth,
      netSalary: evaluated.netSalary,
    })

    return evaluated
  }

  private validateFormulaAgainstGraph(
    targetCode: string,
    formula: string,
    activeComponents: readonly SalaryComponent[],
    payrollItems: readonly PayrollItem[],
  ): void {
    const nodes: IFormulaNode[] = [
      ...Object.values(SYSTEM_COMPONENT_CODE).map((code) => ({
        code,
        value: code === SYSTEM_COMPONENT_CODE.BASE_SALARY ? 15_000_000 : 22,
      })),
      ...activeComponents
        .filter((c) => c.source !== COMPONENT_SOURCE.SYSTEM)
        .map((c) => ({ code: c.code, formula: c.formula })),
      ...payrollItems
        .filter((i) => i.source === PAYROLL_ITEM_SOURCE.ADJUSTMENT)
        .map((i) => ({ code: i.code, formula: i.overrideFormula ?? i.formulaSnapshot })),
    ]

    const result = this.formulaEngine.validateComponentFormula(targetCode, formula, nodes)
    if (!result.valid) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.INVALID_FORMULA(result.error || "Unknown error"),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }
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

    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      select: {
        id: true,
        fullName: true,
        employeeCode: true,
        email: true,
        position: true,
        positionId: true,
        employeeType: true,
        workScheduleType: true,
      },
    })
    if (!employee) return null

    const periodStart = new Date(Date.UTC(year, month - 1, 1))
    const periodEnd = new Date(Date.UTC(year, month, 0))
    const config = await this.salaryConfigRepo.findActiveByEmployee(employeeId, periodStart)
    if (!config) return null

    const [activeComponents, periodAdjustments] = await Promise.all([
      this.prisma.salaryComponent.findMany({ where: { isActive: true, deletedAt: null } }),
      this.prisma.payrollAdjustment.findMany({
        where: { periodYear: year, periodMonth: month, isActive: true, deletedAt: null },
        include: { targets: true },
      }),
    ])

    const sources = await this.loadPeriodCalculationSources(
      [employee],
      periodStart,
      periodEnd,
      year,
      month,
    )
    const defaultHourlyRate = this.resolveConstantNumericValue(
      activeComponents,
      "partTimeDefaultHourlyRate",
      0,
    )
    const matchedAdjustments = periodAdjustments.filter((adj) =>
      matchesPayrollScope(employee, adj.scopeType, adj.targets),
    )

    const draft = this.computeEmployeePayslipDraft({
      employee,
      config,
      activeComponents,
      matchedAdjustments,
      attendanceRecords: sources.attendanceByEmployeeId.get(employeeId) ?? [],
      approvedApps: sources.appsByEmployeeId.get(employeeId) ?? [],
      spentTimeRows: sources.spentTimeByEmployeeId.get(employeeId) ?? [],
      encashedLeaveDays: sources.encashedByEmployeeId.get(employeeId) ?? 0,
      projectNameById: sources.projectNameById,
      defaultHourlyRate,
    })

    const now = new Date()
    return {
      id: `preview-${year}-${String(month).padStart(2, "0")}-${employeeId}`,
      payrollId: `preview-${year}-${String(month).padStart(2, "0")}`,
      employeeId,
      salaryConfigId: draft.salaryConfigId,
      totalAdditions: draft.totalAdditions,
      totalTaxableIncome: draft.totalTaxableIncome,
      totalDeductions: draft.totalDeductions,
      netSalary: draft.netSalary,
      totalAdvanceDeducted: 0,
      takeHomePay: draft.netSalary,
      workingDays: draft.workingDays,
      absentDays: draft.absentDays,
      overtimeMinutes: draft.overtimeMinutes,
      details: draft.details,
      partTimeBreakdown: draft.partTimeBreakdown,
      periodMonth: month,
      periodYear: year,
      status: PAYROLL_STATUS.PENDING_APPROVAL,
      receiptStatus: "NOT_RECEIVED",
      isPreview: true,
      canFeedback: true,
      dailyWorkLogs: this.mapDailyWorkLogs(
        month,
        year,
        sources.attendanceByEmployeeId.get(employeeId) ?? [],
      ),
      createdAt: now,
      updatedAt: now,
    } as unknown as IMyPayslipSummary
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
      const remainingShiftCredit = Math.max(0, round2(shiftWorkDayValue - leaveWeight))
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
          attendance.workingDays += remainingShiftCredit
        } else if (
          record.status === ATTENDANCE_STATUS.ABSENT &&
          remainingShiftCredit > 0 &&
          record.note?.startsWith("PARTIAL_")
        ) {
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
    attendance.workingDays = round2(attendance.workingDays)
    attendance.absentDays = round2(attendance.absentDays)
    attendance.paidLeaveDays = round2(attendance.paidLeaveDays)
    attendance.unpaidLeaveDays = round2(attendance.unpaidLeaveDays)
    return attendance
  }

  private async buildDailyWorkLogs(
    employeeId: string,
    month: number,
    year: number,
  ): Promise<IPayslipDailyWorkLog[]> {
    const { startDate, endDate } = this.getPayrollPeriodDateRange(month, year)
    const records =
      (await this.attendanceRepo.queryRecords({ employeeId, startDate, endDate })) ?? []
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
    const elapsedMinutes = Math.round(
      (new Date(record.checkOutAt).getTime() - new Date(record.checkInAt).getTime()) /
        ATTENDANCE_TIME_RULES.MILLISECONDS_PER_MINUTE,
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
      result.setDate(result.getDate() + 1)
    }
    return result
  }
}
