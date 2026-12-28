import { EMPLOYEE_STATUS } from "@/configs/entities/employee.config.ts"
import {
  COMPONENT_SOURCE,
  COMPONENT_TYPE,
  EDITABLE_PAYROLL_STATUSES,
  LOCKED_PAYROLL_STATUSES,
  PAYROLL_AUDIT_ACTION,
  PAYROLL_ITEM_SOURCE,
  SAMPLE_SYSTEM_COMPONENT_CONTEXT,
} from "@/configs/entities/payroll.config.ts"
import { PAYROLL_MESSAGES } from "@/configs/messages/payroll.message.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  type IFormulaEngineService,
  type IFormulaNode,
  type IPayrollAdjustmentNodeInput,
  formulaEngineService,
} from "@/services/formula-engine.service.ts"
import type {
  ICreatePayrollAdjustmentDTO,
  IPayrollAdjustmentService,
  IPreviewPayrollAdjustmentResult,
  IUpdatePayrollAdjustmentDTO,
  PayrollAdjustmentWithTargets,
} from "@/types/payroll.types.ts"
import { AppError } from "@/utils/error.util.ts"
import {
  recomputePayrollHeaderTotals,
  refreshPayslipAdvanceDeductions,
} from "@/utils/payroll/payroll-rollup.util.ts"
import {
  flattenScopeTargets,
  matchesPayrollScope,
} from "@/utils/payroll/payroll-scope.util.ts"

import { ComponentType, PayrollAdjustment, Prisma, PrismaClient, SalaryComponent } from "@prisma/client"

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

function generateAdjustmentCode(name: string, month: number, year: number): string {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase()
    .slice(0, 32)
  const suffix = `${year}_${String(month).padStart(2, "0")}_${Math.random().toString(36).slice(2, 6)}`
  return `adj_${slug || "item"}_${suffix}`
}

/**
 * Manages period-scoped one-off payroll adjustments (bonuses & penalties)
 * with Excel formula evaluation, taxability flag, locked-period protection,
 * and transactional auto-sync into DRAFT/REJECTED payrolls.
 */
/**
 * Manages independent period-scoped bonuses/penalties (`PayrollAdjustment`), validates Excel
 * formulas via `IFormulaEngineService`, auto-syncs into editable `DRAFT`/`REJECTED` payrolls,
 * and blocks mutations affecting locked periods (`409 Conflict`).
 *
 * @layer Service
 */
export class PayrollAdjustmentService implements IPayrollAdjustmentService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly formulaEngine: IFormulaEngineService = formulaEngineService,
  ) {}

  async listAdjustments(filter: {
    month?: number
    year?: number
    type?: ComponentType
    search?: string
  }): Promise<PayrollAdjustmentWithTargets[]> {
    const where: Prisma.PayrollAdjustmentWhereInput = { deletedAt: null }
    if (filter.month) where.periodMonth = filter.month
    if (filter.year) where.periodYear = filter.year
    if (filter.type) where.type = filter.type
    if (filter.search?.trim()) {
      where.OR = [
        { name: { contains: filter.search.trim(), mode: "insensitive" } },
        { code: { contains: filter.search.trim(), mode: "insensitive" } },
        { reason: { contains: filter.search.trim(), mode: "insensitive" } },
      ]
    }

    return this.prisma.payrollAdjustment.findMany({
      where,
      include: {
        targets: true,
        createdBy: { select: { id: true, fullName: true } },
      },
      orderBy: [{ periodYear: "desc" }, { periodMonth: "desc" }, { createdAt: "desc" }],
    })
  }

  async previewAdjustment(
    dto: ICreatePayrollAdjustmentDTO,
  ): Promise<IPreviewPayrollAdjustmentResult> {
    const activeComponents = await this.prisma.salaryComponent.findMany({
      where: { isActive: true, deletedAt: null },
    })

    const validation = this.validateAdjustmentFormula(dto.code ?? "", dto.formula, activeComponents)
    if (!validation.valid) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.INVALID_FORMULA(validation.error || "Unknown error"),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    const scopeTargets = flattenScopeTargets(dto)
    const [activeEmployees, periodPayrolls] = await Promise.all([
      this.prisma.employee.findMany({
        where: { status: EMPLOYEE_STATUS.ACTIVE, deletedAt: null },
        select: { id: true, positionId: true, employeeType: true, workScheduleType: true },
      }),
      this.prisma.payroll.findMany({
        where: { periodYear: dto.periodYear, periodMonth: dto.periodMonth, deletedAt: null },
        include: {
          payslips: {
            select: {
              employeeId: true,
              employee: {
                select: { id: true, positionId: true, employeeType: true, workScheduleType: true },
              },
            },
          },
        },
      }),
    ])

    const matchedEmployees = activeEmployees.filter((emp) =>
      matchesPayrollScope(emp, dto.scopeType, scopeTargets),
    )

    const draftPayrollsToSync: IPreviewPayrollAdjustmentResult["draftPayrollsToSync"] = []
    const lockedPayrollsBlocking: IPreviewPayrollAdjustmentResult["lockedPayrollsBlocking"] = []

    for (const payroll of periodPayrolls) {
      const matchedInPayroll = payroll.payslips.filter((ps) =>
        matchesPayrollScope(ps.employee, dto.scopeType, scopeTargets),
      )
      if (matchedInPayroll.length === 0) continue

      if ((LOCKED_PAYROLL_STATUSES as readonly string[]).includes(payroll.status)) {
        lockedPayrollsBlocking.push({
          id: payroll.id,
          name: payroll.name,
          status: payroll.status,
        })
      } else if ((EDITABLE_PAYROLL_STATUSES as readonly string[]).includes(payroll.status)) {
        draftPayrollsToSync.push({
          id: payroll.id,
          name: payroll.name,
          matchedCount: matchedInPayroll.length,
        })
      }
    }

    return {
      matchedEmployeeCount: matchedEmployees.length,
      sampleAmount: validation.previewValue ?? 0,
      draftPayrollsToSync,
      lockedPayrollsBlocking,
    }
  }

  async createAdjustment(
    dto: ICreatePayrollAdjustmentDTO,
    actorId: string,
  ): Promise<{ adjustment: PayrollAdjustmentWithTargets; syncedPayrollIds: string[] }> {
    const code = dto.code?.trim() || generateAdjustmentCode(dto.name, dto.periodMonth, dto.periodYear)
    if (!this.formulaEngine.isValidIdentifier(code)) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.INVALID_COMPONENT_CODE,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    const [activeComponents, existingComp, existingAdj] = await Promise.all([
      this.prisma.salaryComponent.findMany({ where: { isActive: true, deletedAt: null } }),
      this.prisma.salaryComponent.findFirst({ where: { code, deletedAt: null } }),
      this.prisma.payrollAdjustment.findFirst({ where: { code, deletedAt: null } }),
    ])

    if (existingComp || existingAdj) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADJUSTMENT_CODE_CONFLICT,
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
      )
    }

    const validation = this.validateAdjustmentFormula(code, dto.formula, activeComponents)
    if (!validation.valid) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.INVALID_FORMULA(validation.error || "Unknown error"),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    const scopeTargets = flattenScopeTargets(dto)
    const isTaxable = dto.type === COMPONENT_TYPE.ADDITION ? (dto.isTaxable ?? true) : false

    return this.prisma.$transaction(async (tx) => {
      await this.assertNoLockedPayrollsAffected(
        tx,
        dto.periodYear,
        dto.periodMonth,
        dto.scopeType,
        scopeTargets,
      )

      const adjustment = await tx.payrollAdjustment.create({
        data: {
          code,
          name: dto.name,
          periodMonth: dto.periodMonth,
          periodYear: dto.periodYear,
          type: dto.type,
          isTaxable,
          formula: dto.formula,
          scopeType: dto.scopeType,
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
        },
        include: {
          targets: true,
          createdBy: { select: { id: true, fullName: true } },
        },
      })

      const syncedPayrollIds = await this.syncAdjustmentIntoDraftPayrolls(tx, {
        adjustment,
        activeComponents,
        actorId,
        action: PAYROLL_AUDIT_ACTION.ADJUSTMENT_SYNCED,
        auditReason: `Tự động áp dụng khoản phát sinh "${adjustment.name}": ${adjustment.reason}`,
      })

      return { adjustment, syncedPayrollIds }
    })
  }

  async updateAdjustment(
    id: string,
    dto: IUpdatePayrollAdjustmentDTO,
    actorId: string,
  ): Promise<{ adjustment: PayrollAdjustmentWithTargets; syncedPayrollIds: string[] }> {
    const existing = await this.prisma.payrollAdjustment.findFirst({
      where: { id, deletedAt: null },
      include: { targets: true },
    })
    if (!existing) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADJUSTMENT_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }

    const activeComponents = await this.prisma.salaryComponent.findMany({
      where: { isActive: true, deletedAt: null },
    })

    const nextFormula = dto.formula ?? existing.formula
    const validation = this.validateAdjustmentFormula(existing.code, nextFormula, activeComponents)
    if (!validation.valid) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.INVALID_FORMULA(validation.error || "Unknown error"),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    const nextMonth = dto.periodMonth ?? existing.periodMonth
    const nextYear = dto.periodYear ?? existing.periodYear
    const nextScopeType = dto.scopeType ?? existing.scopeType
    const nextTargets =
      dto.scopeType !== undefined || dto.targets !== undefined
        ? flattenScopeTargets({ scopeType: nextScopeType, targets: dto.targets })
        : existing.targets
    const nextType = dto.type ?? existing.type
    const nextIsTaxable =
      nextType === COMPONENT_TYPE.ADDITION ? (dto.isTaxable ?? existing.isTaxable) : false

    return this.prisma.$transaction(async (tx) => {
      // Guard both old period/scope and new period/scope against locked payrolls
      await this.assertNoLockedPayrollsAffected(
        tx,
        existing.periodYear,
        existing.periodMonth,
        existing.scopeType,
        existing.targets,
      )
      await this.assertNoLockedPayrollsAffected(
        tx,
        nextYear,
        nextMonth,
        nextScopeType,
        nextTargets,
      )

      if (dto.scopeType !== undefined || dto.targets !== undefined) {
        await tx.payrollAdjustmentTarget.deleteMany({ where: { adjustmentId: id } })
        if (nextTargets.length > 0) {
          await tx.payrollAdjustmentTarget.createMany({
            data: nextTargets.map((t) => ({
              adjustmentId: id,
              positionId: t.positionId ?? null,
              employeeType: t.employeeType ?? null,
              workScheduleType: t.workScheduleType ?? null,
              employeeId: t.employeeId ?? null,
            })),
          })
        }
      }

      const updated = await tx.payrollAdjustment.update({
        where: { id },
        data: {
          ...(dto.name !== undefined ? { name: dto.name } : {}),
          periodMonth: nextMonth,
          periodYear: nextYear,
          type: nextType,
          isTaxable: nextIsTaxable,
          formula: nextFormula,
          scopeType: nextScopeType,
          ...(dto.reason !== undefined ? { reason: dto.reason } : {}),
          ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
          updatedById: actorId,
        },
        include: {
          targets: true,
          createdBy: { select: { id: true, fullName: true } },
        },
      })

      const syncedIds = new Set<string>()
      // If moved to a different period, first remove from old period's draft payrolls
      if (existing.periodYear !== nextYear || existing.periodMonth !== nextMonth) {
        const removedIds = await this.removeAdjustmentFromDraftPayrolls(tx, {
          adjustment: existing,
          activeComponents,
          actorId,
          auditReason: `Chuyển khoản phát sinh "${updated.name}" sang kỳ ${nextMonth}/${nextYear}`,
        })
        removedIds.forEach((pid) => syncedIds.add(pid))
      }

      const appliedIds =
        updated.isActive
          ? await this.syncAdjustmentIntoDraftPayrolls(tx, {
              adjustment: updated,
              activeComponents,
              actorId,
              action: PAYROLL_AUDIT_ACTION.ADJUSTMENT_SYNCED,
              auditReason: `Cập nhật và đồng bộ khoản phát sinh "${updated.name}": ${updated.reason}`,
            })
          : await this.removeAdjustmentFromDraftPayrolls(tx, {
              adjustment: updated,
              activeComponents,
              actorId,
              auditReason: `Vô hiệu hóa khoản phát sinh "${updated.name}"`,
            })
      appliedIds.forEach((pid) => syncedIds.add(pid))

      return { adjustment: updated, syncedPayrollIds: [...syncedIds] }
    })
  }

  async deleteAdjustment(id: string, actorId: string): Promise<{ syncedPayrollIds: string[] }> {
    const existing = await this.prisma.payrollAdjustment.findFirst({
      where: { id, deletedAt: null },
      include: { targets: true },
    })
    if (!existing) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADJUSTMENT_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }

    const activeComponents = await this.prisma.salaryComponent.findMany({
      where: { isActive: true, deletedAt: null },
    })

    return this.prisma.$transaction(async (tx) => {
      await this.assertNoLockedPayrollsAffected(
        tx,
        existing.periodYear,
        existing.periodMonth,
        existing.scopeType,
        existing.targets,
      )

      await tx.payrollAdjustment.update({
        where: { id },
        data: { isActive: false, deletedAt: new Date(), updatedById: actorId },
      })

      const syncedPayrollIds = await this.removeAdjustmentFromDraftPayrolls(tx, {
        adjustment: existing,
        activeComponents,
        actorId,
        auditReason: `Gỡ bỏ khoản phát sinh "${existing.name}"`,
      })

      return { syncedPayrollIds }
    })
  }

  // Internal Auto-Sync Helpers

  private validateAdjustmentFormula(
    code: string,
    formula: string,
    activeComponents: readonly SalaryComponent[],
  ) {
    const nodes: IFormulaNode[] = [
      ...Object.entries(SAMPLE_SYSTEM_COMPONENT_CONTEXT).map(([k, v]) => ({ code: k, value: v })),
      ...activeComponents
        .filter((c) => c.source !== COMPONENT_SOURCE.SYSTEM)
        .map((c) => ({ code: c.code, formula: c.formula })),
    ]
    return this.formulaEngine.validateComponentFormula(code, formula, nodes)
  }

  private async assertNoLockedPayrollsAffected(
    tx: Prisma.TransactionClient,
    periodYear: number,
    periodMonth: number,
    scopeType: PayrollAdjustment["scopeType"],
    targets: ReadonlyArray<{
      positionId?: string | null
      employeeType?: import("@prisma/client").EmployeeType | null
      workScheduleType?: import("@prisma/client").WorkScheduleType | null
      employeeId?: string | null
    }>,
  ): Promise<void> {
    const lockedPayrolls = await tx.payroll.findMany({
      where: {
        periodYear,
        periodMonth,
        deletedAt: null,
        status: { in: [...LOCKED_PAYROLL_STATUSES] },
      },
      include: {
        payslips: {
          select: {
            employee: {
              select: { id: true, positionId: true, employeeType: true, workScheduleType: true },
            },
          },
        },
      },
    })

    const blockingNames = lockedPayrolls
      .filter((p) =>
        p.payslips.some((ps) => matchesPayrollScope(ps.employee, scopeType, targets)),
      )
      .map((p) => p.name)

    if (blockingNames.length > 0) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.ADJUSTMENT_PERIOD_LOCKED(blockingNames),
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
      )
    }
  }

  private async syncAdjustmentIntoDraftPayrolls(
    tx: Prisma.TransactionClient,
    params: {
      adjustment: PayrollAdjustmentWithTargets
      activeComponents: readonly SalaryComponent[]
      actorId: string
      action: "ADJUSTMENT_SYNCED" | "ADJUSTMENT_REMOVED"
      auditReason: string
    },
  ): Promise<string[]> {
    const { adjustment, activeComponents, actorId, auditReason } = params
    const draftPayrolls = await tx.payroll.findMany({
      where: {
        periodYear: adjustment.periodYear,
        periodMonth: adjustment.periodMonth,
        deletedAt: null,
        status: { in: [...EDITABLE_PAYROLL_STATUSES] },
      },
      include: {
        items: { orderBy: { sortOrder: "asc" } },
        payslips: {
          include: {
            details: true,
            employee: {
              select: { id: true, positionId: true, employeeType: true, workScheduleType: true },
            },
          },
        },
      },
    })

    const syncedIds: string[] = []

    for (const payroll of draftPayrolls) {
      const matchedPayslips = payroll.payslips.filter((ps) =>
        matchesPayrollScope(ps.employee, adjustment.scopeType, adjustment.targets),
      )
      const existingItem = payroll.items.find((i) => i.adjustmentId === adjustment.id)

      if (matchedPayslips.length === 0 && !existingItem) {
        continue
      }

      if (matchedPayslips.length === 0 && existingItem) {
        // Scope changed so nobody in this draft payroll matches anymore -> remove column & recalc affected
        const previouslyAffected = payroll.payslips.filter((ps) =>
          ps.details.some((d) => d.payrollItemId === existingItem.id),
        )
        await tx.payrollItem.delete({ where: { id: existingItem.id } })
        const remainingItems = await tx.payrollItem.findMany({ where: { payrollId: payroll.id } })
        for (const ps of previouslyAffected) {
          await this.recomputeSinglePayslip(tx, payroll, ps.id, remainingItems, activeComponents)
        }
        await recomputePayrollHeaderTotals(tx, payroll.id)
        await tx.payrollAuditLog.create({
          data: {
            payrollId: payroll.id,
            action: PAYROLL_AUDIT_ACTION.ADJUSTMENT_REMOVED,
            targetCode: adjustment.code,
            reason: auditReason,
            actedById: actorId,
          },
        })
        syncedIds.push(payroll.id)
        continue
      }

      // Ensure PayrollItem column exists and has updated metadata
      const maxSort = payroll.items.reduce((m, i) => Math.max(m, i.sortOrder), 0)
      const payrollItem = existingItem
        ? await tx.payrollItem.update({
            where: { id: existingItem.id },
            data: {
              name: adjustment.name,
              type: adjustment.type,
              isTaxable: adjustment.isTaxable,
              formulaSnapshot: adjustment.formula,
            },
          })
        : await tx.payrollItem.create({
            data: {
              payrollId: payroll.id,
              source: PAYROLL_ITEM_SOURCE.ADJUSTMENT,
              adjustmentId: adjustment.id,
              code: adjustment.code,
              name: adjustment.name,
              type: adjustment.type,
              valueType: "CURRENCY",
              isTaxable: adjustment.isTaxable,
              formulaSnapshot: adjustment.formula,
              sortOrder: maxSort + 10,
            },
          })

      const matchedIdSet = new Set(matchedPayslips.map((ps) => ps.id))
      const affectedPayslipIds = new Set<string>()

      // Remove detail from payslips that no longer match scope
      for (const ps of payroll.payslips) {
        const hasDetail = ps.details.some((d) => d.payrollItemId === payrollItem.id)
        if (hasDetail && !matchedIdSet.has(ps.id)) {
          await tx.payslipDetail.deleteMany({
            where: { payslipId: ps.id, payrollItemId: payrollItem.id },
          })
          affectedPayslipIds.add(ps.id)
        } else if (matchedIdSet.has(ps.id)) {
          if (!hasDetail) {
            await tx.payslipDetail.create({
              data: {
                payslipId: ps.id,
                payrollItemId: payrollItem.id,
                adjustmentId: adjustment.id,
                code: adjustment.code,
                name: adjustment.name,
                type: adjustment.type,
                isTaxable: adjustment.isTaxable,
                formulaUsed: adjustment.formula,
                value: 0,
              },
            })
          } else {
            await tx.payslipDetail.updateMany({
              where: { payslipId: ps.id, payrollItemId: payrollItem.id },
              data: {
                name: adjustment.name,
                type: adjustment.type,
                isTaxable: adjustment.isTaxable,
                formulaUsed: adjustment.formula,
              },
            })
          }
          affectedPayslipIds.add(ps.id)
        }
      }

      const latestItems = await tx.payrollItem.findMany({ where: { payrollId: payroll.id } })
      for (const psId of affectedPayslipIds) {
        await this.recomputeSinglePayslip(tx, payroll, psId, latestItems, activeComponents)
      }

      await recomputePayrollHeaderTotals(tx, payroll.id)

      await tx.payrollAuditLog.create({
        data: {
          payrollId: payroll.id,
          action: PAYROLL_AUDIT_ACTION.ADJUSTMENT_SYNCED,
          targetCode: adjustment.code,
          newFormula: adjustment.formula,
          reason: auditReason,
          metadata: {
            adjustmentId: adjustment.id,
            affectedPayslipCount: affectedPayslipIds.size,
          },
          actedById: actorId,
        },
      })

      syncedIds.push(payroll.id)
    }

    return syncedIds
  }

  private async removeAdjustmentFromDraftPayrolls(
    tx: Prisma.TransactionClient,
    params: {
      adjustment: PayrollAdjustment
      activeComponents: readonly SalaryComponent[]
      actorId: string
      auditReason: string
    },
  ): Promise<string[]> {
    const { adjustment, activeComponents, actorId, auditReason } = params
    const draftPayrolls = await tx.payroll.findMany({
      where: {
        periodYear: adjustment.periodYear,
        periodMonth: adjustment.periodMonth,
        deletedAt: null,
        status: { in: [...EDITABLE_PAYROLL_STATUSES] },
        items: { some: { adjustmentId: adjustment.id } },
      },
      include: {
        items: true,
        payslips: { include: { details: true } },
      },
    })

    const syncedIds: string[] = []
    for (const payroll of draftPayrolls) {
      const targetItem = payroll.items.find((i) => i.adjustmentId === adjustment.id)
      if (!targetItem) continue

      const affectedIds = payroll.payslips
        .filter((ps) => ps.details.some((d) => d.payrollItemId === targetItem.id))
        .map((ps) => ps.id)

      await tx.payrollItem.delete({ where: { id: targetItem.id } })
      const remainingItems = await tx.payrollItem.findMany({ where: { payrollId: payroll.id } })

      for (const psId of affectedIds) {
        await this.recomputeSinglePayslip(tx, payroll, psId, remainingItems, activeComponents)
      }

      await recomputePayrollHeaderTotals(tx, payroll.id)
      await tx.payrollAuditLog.create({
        data: {
          payrollId: payroll.id,
          action: PAYROLL_AUDIT_ACTION.ADJUSTMENT_REMOVED,
          targetCode: adjustment.code,
          reason: auditReason,
          metadata: { adjustmentId: adjustment.id, affectedPayslipCount: affectedIds.length },
          actedById: actorId,
        },
      })
      syncedIds.push(payroll.id)
    }

    return syncedIds
  }

  private async recomputeSinglePayslip(
    tx: Prisma.TransactionClient,
    payroll: { id: string; periodYear: number; periodMonth: number },
    payslipId: string,
    payrollItems: readonly import("@prisma/client").PayrollItem[],
    activeComponents: readonly SalaryComponent[],
  ): Promise<void> {
    const ps = await tx.payslip.findUniqueOrThrow({
      where: { id: payslipId },
      include: { details: true },
    })

    const itemById = new Map(payrollItems.map((i) => [i.id, i] as const))
    const systemContext = (ps.systemContextSnapshot as Record<string, number> | null) ?? {}
    const visibleComponentCodes = new Set<string>()
    const componentOverrides = new Map<string, string>()
    const adjustmentNodes: IPayrollAdjustmentNodeInput[] = []

    for (const detail of ps.details) {
      const item = itemById.get(detail.payrollItemId)
      const effectiveFormula =
        detail.overrideFormula ?? item?.overrideFormula ?? item?.formulaSnapshot ?? detail.formulaUsed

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
      components: activeComponents,
      visibleComponentCodes,
      componentOverrides,
      adjustments: adjustmentNodes,
    })

    for (const detail of ps.details) {
      const item = itemById.get(detail.payrollItemId)
      const effectiveFormula =
        detail.overrideFormula ?? item?.overrideFormula ?? item?.formulaSnapshot ?? detail.formulaUsed
      const nextVal = Math.max(0, round2(evaluated.values.get(detail.code) ?? 0))

      await tx.payslipDetail.update({
        where: { id: detail.id },
        data: { formulaUsed: effectiveFormula, value: nextVal },
      })
    }

    await tx.payslip.update({
      where: { id: ps.id },
      data: {
        totalAdditions: evaluated.totalAdditions,
        totalTaxableIncome: evaluated.totalTaxableIncome,
        totalDeductions: evaluated.totalDeductions,
        netSalary: evaluated.netSalary,
      },
    })

    await refreshPayslipAdvanceDeductions(tx, {
      payslipId: ps.id,
      payrollId: payroll.id,
      employeeId: ps.employeeId,
      periodYear: payroll.periodYear,
      periodMonth: payroll.periodMonth,
      netSalary: evaluated.netSalary,
    })
  }
}
