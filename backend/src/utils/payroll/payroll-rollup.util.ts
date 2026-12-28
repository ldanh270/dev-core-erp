import {
  ADVANCE_DEDUCTION_STATUS,
  SALARY_ADVANCE_STATUS,
} from "@/configs/entities/payroll.config.ts"
import {
  allocateAdvanceOffsets,
  isPeriodLte,
} from "@/utils/payroll/payroll-advance-offset.util.ts"

import { Prisma } from "@prisma/client"

/**
 * Rolls up all child `Payslip` totals onto the `Payroll` header inside the active transaction.
 * Guarantees 100% consistency between Payroll header KPIs and its child Payslips.
 */
export async function recomputePayrollHeaderTotals(
  tx: Prisma.TransactionClient,
  payrollId: string,
): Promise<void> {
  const agg = await tx.payslip.aggregate({
    where: { payrollId },
    _count: { id: true },
    _sum: {
      totalAdditions: true,
      totalDeductions: true,
      netSalary: true,
      totalAdvanceDeducted: true,
      takeHomePay: true,
    },
  })

  const totalTakeHome = agg._sum.takeHomePay ?? new Prisma.Decimal(0)

  await tx.payroll.update({
    where: { id: payrollId },
    data: {
      employeeCount: agg._count.id,
      totalAdditions: agg._sum.totalAdditions ?? 0,
      totalDeductions: agg._sum.totalDeductions ?? 0,
      totalNet: agg._sum.netSalary ?? 0,
      totalAdvanceDeducted: agg._sum.totalAdvanceDeducted ?? 0,
      totalTakeHome,
      totalAmount: totalTakeHome,
      version: { increment: 1 },
    },
  })
}

/**
 * Re-allocates `RESERVED` salary advance deductions for a single payslip inside a transaction,
 * respecting any `RESERVED` holds from OTHER non-deleted payrolls so debt is never double-deducted.
 */
export async function refreshPayslipAdvanceDeductions(
  tx: Prisma.TransactionClient,
  params: {
    payslipId: string
    payrollId: string
    employeeId: string
    periodYear: number
    periodMonth: number
    netSalary: number
  },
): Promise<{ totalAdvanceDeducted: number; takeHomePay: number }> {
  // Remove previous RESERVED deductions belonging to this payslip before recalculating
  await tx.salaryAdvanceDeduction.deleteMany({
    where: {
      payslipId: params.payslipId,
      status: ADVANCE_DEDUCTION_STATUS.RESERVED,
    },
  })

  const candidateAdvances = await tx.salaryAdvance.findMany({
    where: {
      employeeId: params.employeeId,
      deletedAt: null,
      status: {
        in: [SALARY_ADVANCE_STATUS.DISBURSED, SALARY_ADVANCE_STATUS.PARTIALLY_DEDUCTED],
      },
      remainingAmount: { gt: 0 },
    },
    include: {
      deductions: {
        where: {
          status: ADVANCE_DEDUCTION_STATUS.RESERVED,
          payslip: { payrollId: { not: params.payrollId } },
        },
        select: { amount: true },
      },
    },
  })

  const eligible = candidateAdvances
    .filter((adv) =>
      isPeriodLte(adv.deductStartYear, adv.deductStartMonth, params.periodYear, params.periodMonth),
    )
    .map((adv) => {
      const reservedElsewhere = adv.deductions.reduce((sum, d) => sum + Number(d.amount), 0)
      const availableRemaining = Math.max(0, Number(adv.remainingAmount) - reservedElsewhere)
      return {
        id: adv.id,
        remainingAmount: availableRemaining,
        deductStartYear: adv.deductStartYear,
        deductStartMonth: adv.deductStartMonth,
        disbursedAt: adv.disbursedAt,
        createdAt: adv.createdAt,
      }
    })
    .filter((adv) => adv.remainingAmount > 0)

  const offset = allocateAdvanceOffsets(params.netSalary, eligible)

  if (offset.allocations.length > 0) {
    await tx.salaryAdvanceDeduction.createMany({
      data: offset.allocations.map((alloc) => ({
        advanceId: alloc.advanceId,
        payslipId: params.payslipId,
        amount: alloc.amount,
        status: ADVANCE_DEDUCTION_STATUS.RESERVED,
      })),
    })
  }

  await tx.payslip.update({
    where: { id: params.payslipId },
    data: {
      totalAdvanceDeducted: offset.totalAdvanceDeducted,
      takeHomePay: offset.takeHomePay,
    },
  })

  return {
    totalAdvanceDeducted: offset.totalAdvanceDeducted,
    takeHomePay: offset.takeHomePay,
  }
}
