import { EMPLOYEE_STATUS } from "@/configs/entities/employee.config.ts"
import {
  COMPONENT_SOURCE,
  EDITABLE_PAYROLL_STATUSES,
  PAYROLL_AUDIT_ACTION,
  SALARY_ADVANCE_SOURCE,
  SALARY_ADVANCE_STATUS,
  SAMPLE_SYSTEM_COMPONENT_CONTEXT,
  SYSTEM_COMPONENT_CODE,
} from "@/configs/entities/payroll.config.ts"
import { PAYROLL_MESSAGES } from "@/configs/messages/payroll.message.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  type IFormulaEngineService,
  type IFormulaNode,
  formulaEngineService,
} from "@/services/formula-engine.service.ts"
import type {
  ICreateAdvanceBatchDTO,
  ICreatePersonalAdvanceDTO,
  IListSalaryAdvancesFilter,
  IPreviewAdvanceBatchResult,
  ISalaryAdvanceService,
  SalaryAdvanceBatchWithDetails,
  SalaryAdvanceWithDetails,
} from "@/types/payroll.types.ts"
import { AppError } from "@/utils/error.util.ts"
import { isPeriodLte } from "@/utils/payroll/payroll-advance-offset.util.ts"
import {
  recomputePayrollHeaderTotals,
  refreshPayslipAdvanceDeductions,
} from "@/utils/payroll/payroll-rollup.util.ts"
import {
  flattenScopeTargets,
  matchesPayrollScope,
} from "@/utils/payroll/payroll-scope.util.ts"

import { Prisma, PrismaClient, SalaryComponent } from "@prisma/client"

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

const ADVANCE_DETAIL_INCLUDE = {
  employee: {
    select: {
      id: true,
      fullName: true,
      employeeCode: true,
      email: true,
      status: true,
      position: true,
      salaryConfigs: {
        where: { effectiveTo: null },
        orderBy: { effectiveFrom: "desc" as const },
        take: 1,
        select: { baseSalary: true },
      },
    },
  },
  batch: { select: { id: true, name: true } },
  approvedBy: { select: { id: true, fullName: true } },
  disbursedBy: { select: { id: true, fullName: true } },
  deductions: {
    include: {
      payslip: {
        select: {
          id: true,
          payroll: {
            select: { id: true, name: true, periodMonth: true, periodYear: true, status: true },
          },
        },
      },
    },
    orderBy: { createdAt: "asc" as const },
  },
} satisfies Prisma.SalaryAdvanceInclude

/**
 * Manages personal salary advance requests, company-wide advance batches (Excel formula supported),
 * approval/disbursement lifecycle, auto-sync into DRAFT payrolls, and terminated-employee debt alerts.
 */
export class SalaryAdvanceService implements ISalaryAdvanceService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly formulaEngine: IFormulaEngineService = formulaEngineService,
  ) {}

  async listMyAdvances(employeeId: string): Promise<SalaryAdvanceWithDetails[]> {
    return this.prisma.salaryAdvance.findMany({
      where: { employeeId, deletedAt: null },
      include: ADVANCE_DETAIL_INCLUDE,
      orderBy: { createdAt: "desc" },
    }) as unknown as Promise<SalaryAdvanceWithDetails[]>
  }

  async requestPersonalAdvance(
    employeeId: string,
    dto: ICreatePersonalAdvanceDTO,
  ): Promise<SalaryAdvanceWithDetails> {
    if (dto.amount <= 0) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADVANCE_INVALID_AMOUNT,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    const amount = round2(dto.amount)
    return this.prisma.salaryAdvance.create({
      data: {
        employeeId,
        source: SALARY_ADVANCE_SOURCE.PERSONAL_REQUEST,
        amount,
        remainingAmount: amount,
        deductStartMonth: dto.deductStartMonth,
        deductStartYear: dto.deductStartYear,
        reason: dto.reason,
        status: SALARY_ADVANCE_STATUS.PENDING,
        createdById: employeeId,
      },
      include: ADVANCE_DETAIL_INCLUDE,
    }) as unknown as Promise<SalaryAdvanceWithDetails>
  }

  async cancelPersonalAdvance(id: string, employeeId: string): Promise<SalaryAdvanceWithDetails> {
    const existing = await this.prisma.salaryAdvance.findFirst({
      where: { id, employeeId, deletedAt: null },
    })
    if (!existing) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADVANCE_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    if (existing.status !== SALARY_ADVANCE_STATUS.PENDING) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADVANCE_INVALID_STATUS_TRANSITION(
          existing.status,
          SALARY_ADVANCE_STATUS.CANCELLED,
        ),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    return this.prisma.salaryAdvance.update({
      where: { id },
      data: { status: SALARY_ADVANCE_STATUS.CANCELLED, remainingAmount: 0 },
      include: ADVANCE_DETAIL_INCLUDE,
    }) as unknown as Promise<SalaryAdvanceWithDetails>
  }

  async listAdvances(filter: IListSalaryAdvancesFilter): Promise<SalaryAdvanceWithDetails[]> {
    const where: Prisma.SalaryAdvanceWhereInput = { deletedAt: null }
    if (filter.status) where.status = filter.status
    if (filter.source) where.source = filter.source
    if (filter.employeeId) where.employeeId = filter.employeeId
    if (filter.month) where.deductStartMonth = filter.month
    if (filter.year) where.deductStartYear = filter.year
    if (filter.hasRemainingDebt) {
      where.remainingAmount = { gt: 0 }
      where.status = {
        in: [SALARY_ADVANCE_STATUS.DISBURSED, SALARY_ADVANCE_STATUS.PARTIALLY_DEDUCTED],
      }
    }

    return this.prisma.salaryAdvance.findMany({
      where,
      include: ADVANCE_DETAIL_INCLUDE,
      orderBy: { createdAt: "desc" },
    }) as unknown as Promise<SalaryAdvanceWithDetails[]>
  }

  async listAdvanceBatches(): Promise<SalaryAdvanceBatchWithDetails[]> {
    return this.prisma.salaryAdvanceBatch.findMany({
      where: { deletedAt: null },
      include: {
        targets: true,
        createdBy: { select: { id: true, fullName: true } },
        advances: {
          where: { deletedAt: null },
          include: ADVANCE_DETAIL_INCLUDE,
        },
      },
      orderBy: { createdAt: "desc" },
    }) as unknown as Promise<SalaryAdvanceBatchWithDetails[]>
  }

  async previewAdvanceBatch(dto: ICreateAdvanceBatchDTO): Promise<IPreviewAdvanceBatchResult> {
    const activeComponents = await this.prisma.salaryComponent.findMany({
      where: { isActive: true, deletedAt: null },
    })
    this.assertValidBatchFormula(dto.formula, activeComponents)

    const matched = await this.evaluateBatchAmounts(dto, activeComponents)
    const totalAmount = round2(matched.reduce((sum, item) => sum + item.computedAmount, 0))
    return { matchedEmployees: matched, totalAmount }
  }

  async createAdvanceBatch(
    dto: ICreateAdvanceBatchDTO,
    actorId: string,
  ): Promise<{ batch: SalaryAdvanceBatchWithDetails; syncedPayrollIds: string[] }> {
    const activeComponents = await this.prisma.salaryComponent.findMany({
      where: { isActive: true, deletedAt: null },
    })
    this.assertValidBatchFormula(dto.formula, activeComponents)

    const matched = await this.evaluateBatchAmounts(dto, activeComponents)
    const billable = matched.filter((m) => m.computedAmount > 0)
    if (billable.length === 0) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADVANCE_NO_ELIGIBLE_EMPLOYEES,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    const scopeTargets = flattenScopeTargets(dto)
    const now = new Date()
    const initialStatus = dto.autoApproveAndDisburse
      ? SALARY_ADVANCE_STATUS.DISBURSED
      : SALARY_ADVANCE_STATUS.PENDING

    return this.prisma.$transaction(async (tx) => {
      const batch = await tx.salaryAdvanceBatch.create({
        data: {
          name: dto.name,
          deductStartMonth: dto.deductStartMonth,
          deductStartYear: dto.deductStartYear,
          scopeType: dto.scopeType,
          formula: dto.formula,
          reason: dto.reason,
          createdById: actorId,
          targets:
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
          advances: {
            create: billable.map((m) => ({
              employeeId: m.employeeId,
              source: SALARY_ADVANCE_SOURCE.COMPANY_BATCH,
              amount: m.computedAmount,
              remainingAmount: m.computedAmount,
              deductStartMonth: dto.deductStartMonth,
              deductStartYear: dto.deductStartYear,
              reason: `${dto.name}: ${dto.reason}`,
              status: initialStatus,
              approvedById: dto.autoApproveAndDisburse ? actorId : null,
              approvedAt: dto.autoApproveAndDisburse ? now : null,
              disbursedById: dto.autoApproveAndDisburse ? actorId : null,
              disbursedAt: dto.autoApproveAndDisburse ? now : null,
              createdById: actorId,
            })),
          },
        },
        include: {
          targets: true,
          createdBy: { select: { id: true, fullName: true } },
          advances: { include: ADVANCE_DETAIL_INCLUDE },
        },
      })

      let syncedPayrollIds: string[] = []
      if (dto.autoApproveAndDisburse) {
        syncedPayrollIds = await this.syncDisbursedAdvancesToDraftPayrolls(tx, {
          employeeIds: billable.map((b) => b.employeeId),
          deductStartYear: dto.deductStartYear,
          deductStartMonth: dto.deductStartMonth,
          actorId,
          reason: `Đồng bộ đợt tạm ứng "${dto.name}" đã giải ngân`,
        })
      }

      return {
        batch: batch as unknown as SalaryAdvanceBatchWithDetails,
        syncedPayrollIds,
      }
    })
  }

  async approveAdvance(id: string, actorId: string): Promise<SalaryAdvanceWithDetails> {
    const existing = await this.prisma.salaryAdvance.findFirst({
      where: { id, deletedAt: null },
    })
    if (!existing) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADVANCE_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    if (existing.status !== SALARY_ADVANCE_STATUS.PENDING) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADVANCE_INVALID_STATUS_TRANSITION(
          existing.status,
          SALARY_ADVANCE_STATUS.APPROVED,
        ),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    return this.prisma.salaryAdvance.update({
      where: { id },
      data: {
        status: SALARY_ADVANCE_STATUS.APPROVED,
        approvedById: actorId,
        approvedAt: new Date(),
      },
      include: ADVANCE_DETAIL_INCLUDE,
    }) as unknown as Promise<SalaryAdvanceWithDetails>
  }

  async rejectAdvance(
    id: string,
    actorId: string,
    reason: string,
  ): Promise<SalaryAdvanceWithDetails> {
    const existing = await this.prisma.salaryAdvance.findFirst({
      where: { id, deletedAt: null },
    })
    if (!existing) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADVANCE_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    if (
      existing.status !== SALARY_ADVANCE_STATUS.PENDING &&
      existing.status !== SALARY_ADVANCE_STATUS.APPROVED
    ) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADVANCE_INVALID_STATUS_TRANSITION(
          existing.status,
          SALARY_ADVANCE_STATUS.REJECTED,
        ),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    return this.prisma.salaryAdvance.update({
      where: { id },
      data: {
        status: SALARY_ADVANCE_STATUS.REJECTED,
        remainingAmount: 0,
        approvedById: actorId,
        approvedAt: new Date(),
        rejectReason: reason,
      },
      include: ADVANCE_DETAIL_INCLUDE,
    }) as unknown as Promise<SalaryAdvanceWithDetails>
  }

  async disburseAdvance(
    id: string,
    actorId: string,
  ): Promise<{ advance: SalaryAdvanceWithDetails; syncedPayrollIds: string[] }> {
    const existing = await this.prisma.salaryAdvance.findFirst({
      where: { id, deletedAt: null },
    })
    if (!existing) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADVANCE_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    if (existing.status !== SALARY_ADVANCE_STATUS.APPROVED) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADVANCE_INVALID_STATUS_TRANSITION(
          existing.status,
          SALARY_ADVANCE_STATUS.DISBURSED,
        ),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.salaryAdvance.update({
        where: { id },
        data: {
          status: SALARY_ADVANCE_STATUS.DISBURSED,
          disbursedById: actorId,
          disbursedAt: new Date(),
        },
        include: ADVANCE_DETAIL_INCLUDE,
      })

      const syncedPayrollIds = await this.syncDisbursedAdvancesToDraftPayrolls(tx, {
        employeeIds: [existing.employeeId],
        deductStartYear: existing.deductStartYear,
        deductStartMonth: existing.deductStartMonth,
        actorId,
        reason: `Đồng bộ khoản tạm ứng đã giải ngân (${existing.reason})`,
      })

      return {
        advance: updated as unknown as SalaryAdvanceWithDetails,
        syncedPayrollIds,
      }
    })
  }

  async disburseBatch(
    batchId: string,
    actorId: string,
  ): Promise<{ disbursedCount: number; syncedPayrollIds: string[] }> {
    const batch = await this.prisma.salaryAdvanceBatch.findFirst({
      where: { id: batchId, deletedAt: null },
      include: {
        advances: {
          where: {
            deletedAt: null,
            status: { in: [SALARY_ADVANCE_STATUS.PENDING, SALARY_ADVANCE_STATUS.APPROVED] },
          },
        },
      },
    })
    if (!batch) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADVANCE_BATCH_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }

    if (batch.advances.length === 0) {
      return { disbursedCount: 0, syncedPayrollIds: [] }
    }

    const now = new Date()
    return this.prisma.$transaction(async (tx) => {
      await tx.salaryAdvance.updateMany({
        where: { id: { in: batch.advances.map((a) => a.id) } },
        data: {
          status: SALARY_ADVANCE_STATUS.DISBURSED,
          approvedById: actorId,
          approvedAt: now,
          disbursedById: actorId,
          disbursedAt: now,
        },
      })

      const syncedPayrollIds = await this.syncDisbursedAdvancesToDraftPayrolls(tx, {
        employeeIds: batch.advances.map((a) => a.employeeId),
        deductStartYear: batch.deductStartYear,
        deductStartMonth: batch.deductStartMonth,
        actorId,
        reason: `Giải ngân hàng loạt đợt tạm ứng "${batch.name}"`,
      })

      return { disbursedCount: batch.advances.length, syncedPayrollIds }
    })
  }

  async settleOutsidePayroll(
    id: string,
    actorId: string,
    reason: string,
  ): Promise<SalaryAdvanceWithDetails> {
    const existing = await this.prisma.salaryAdvance.findFirst({
      where: { id, deletedAt: null },
    })
    if (!existing) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADVANCE_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    if (
      existing.status !== SALARY_ADVANCE_STATUS.DISBURSED &&
      existing.status !== SALARY_ADVANCE_STATUS.PARTIALLY_DEDUCTED
    ) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADVANCE_ALREADY_SETTLED,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.salaryAdvance.update({
        where: { id },
        data: {
          remainingAmount: 0,
          status: SALARY_ADVANCE_STATUS.FULLY_DEDUCTED,
          reason: `${existing.reason} [Tất toán ngoài bảng lương bởi ${actorId}: ${reason}]`,
        },
        include: ADVANCE_DETAIL_INCLUDE,
      })

      // Refresh any DRAFT payrolls that currently reserved this advance
      await this.syncDisbursedAdvancesToDraftPayrolls(tx, {
        employeeIds: [existing.employeeId],
        deductStartYear: existing.deductStartYear,
        deductStartMonth: existing.deductStartMonth,
        actorId,
        reason: `Tất toán tạm ứng ngoài bảng lương: ${reason}`,
      })

      return updated as unknown as SalaryAdvanceWithDetails
    })
  }

  async listTerminatedWithDebt(): Promise<SalaryAdvanceWithDetails[]> {
    return this.prisma.salaryAdvance.findMany({
      where: {
        deletedAt: null,
        remainingAmount: { gt: 0 },
        status: {
          in: [SALARY_ADVANCE_STATUS.DISBURSED, SALARY_ADVANCE_STATUS.PARTIALLY_DEDUCTED],
        },
        employee: {
          status: { in: [EMPLOYEE_STATUS.TERMINATED, EMPLOYEE_STATUS.INACTIVE] },
        },
      },
      include: ADVANCE_DETAIL_INCLUDE,
      orderBy: { createdAt: "asc" },
    }) as unknown as Promise<SalaryAdvanceWithDetails[]>
  }

  // ── Internal Helpers ────────────────────────────────────────────────────────

  private assertValidBatchFormula(formula: string, activeComponents: readonly SalaryComponent[]) {
    const nodes: IFormulaNode[] = [
      ...Object.entries(SAMPLE_SYSTEM_COMPONENT_CONTEXT).map(([k, v]) => ({ code: k, value: v })),
      ...activeComponents
        .filter((c) => c.source !== COMPONENT_SOURCE.SYSTEM)
        .map((c) => ({ code: c.code, formula: c.formula })),
    ]
    const validation = this.formulaEngine.validateComponentFormula("__advance_batch__", formula, nodes)
    if (!validation.valid) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.INVALID_FORMULA(validation.error || "Unknown error"),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }
  }

  private async evaluateBatchAmounts(
    dto: ICreateAdvanceBatchDTO,
    activeComponents: readonly SalaryComponent[],
  ): Promise<IPreviewAdvanceBatchResult["matchedEmployees"]> {
    const scopeTargets = flattenScopeTargets(dto)
    const periodStart = new Date(Date.UTC(dto.deductStartYear, dto.deductStartMonth - 1, 1))

    const activeEmployees = await this.prisma.employee.findMany({
      where: { status: EMPLOYEE_STATUS.ACTIVE, deletedAt: null },
      select: {
        id: true,
        fullName: true,
        employeeCode: true,
        positionId: true,
        employeeType: true,
        workScheduleType: true,
      },
      orderBy: { fullName: "asc" },
    })

    const matchedEmployees = activeEmployees.filter((emp) =>
      matchesPayrollScope(emp, dto.scopeType, scopeTargets),
    )

    const configs = await this.prisma.employeeSalaryConfig.findMany({
      where: {
        employeeId: { in: matchedEmployees.map((e) => e.id) },
        effectiveFrom: { lte: periodStart },
        OR: [{ effectiveTo: null }, { effectiveTo: { gte: periodStart } }],
      },
      orderBy: { effectiveFrom: "desc" },
    })
    const baseSalaryByEmp = new Map<string, number>()
    for (const cfg of configs) {
      if (!baseSalaryByEmp.has(cfg.employeeId)) {
        baseSalaryByEmp.set(cfg.employeeId, Number(cfg.baseSalary))
      }
    }

    const baseConstantNodes: IFormulaNode[] = activeComponents
      .filter((c) => c.source !== COMPONENT_SOURCE.SYSTEM)
      .map((c) => ({ code: c.code, formula: c.formula }))

    return matchedEmployees.map((emp) => {
      const baseSalary = baseSalaryByEmp.get(emp.id) ?? 0
      const nodes: IFormulaNode[] = [
        ...Object.entries(SAMPLE_SYSTEM_COMPONENT_CONTEXT).map(([k, v]) => ({
          code: k,
          value: k === SYSTEM_COMPONENT_CODE.BASE_SALARY ? baseSalary : v,
        })),
        ...baseConstantNodes,
        { code: "__advance_amount__", formula: dto.formula },
      ]
      const evaluated = this.formulaEngine.evaluateGraph(nodes)
      const raw = evaluated.get("__advance_amount__")?.value ?? 0
      return {
        employeeId: emp.id,
        fullName: emp.fullName,
        employeeCode: emp.employeeCode,
        baseSalary,
        computedAmount: Math.max(0, round2(raw)),
      }
    })
  }

  private async syncDisbursedAdvancesToDraftPayrolls(
    tx: Prisma.TransactionClient,
    params: {
      employeeIds: string[]
      deductStartYear: number
      deductStartMonth: number
      actorId: string
      reason: string
    },
  ): Promise<string[]> {
    const draftPayrolls = await tx.payroll.findMany({
      where: {
        deletedAt: null,
        status: { in: [...EDITABLE_PAYROLL_STATUSES] },
        payslips: { some: { employeeId: { in: params.employeeIds } } },
      },
      include: {
        payslips: {
          where: { employeeId: { in: params.employeeIds } },
          select: { id: true, employeeId: true, netSalary: true },
        },
      },
    })

    const syncedIds: string[] = []
    for (const payroll of draftPayrolls) {
      if (
        !isPeriodLte(
          params.deductStartYear,
          params.deductStartMonth,
          payroll.periodYear,
          payroll.periodMonth,
        )
      ) {
        continue
      }

      for (const ps of payroll.payslips) {
        await refreshPayslipAdvanceDeductions(tx, {
          payslipId: ps.id,
          payrollId: payroll.id,
          employeeId: ps.employeeId,
          periodYear: payroll.periodYear,
          periodMonth: payroll.periodMonth,
          netSalary: Number(ps.netSalary),
        })
      }

      await recomputePayrollHeaderTotals(tx, payroll.id)
      await tx.payrollAuditLog.create({
        data: {
          payrollId: payroll.id,
          action: PAYROLL_AUDIT_ACTION.ADVANCE_SYNCED,
          reason: params.reason,
          metadata: { affectedPayslipCount: payroll.payslips.length },
          actedById: params.actorId,
        },
      })
      syncedIds.push(payroll.id)
    }

    return syncedIds
  }
}
