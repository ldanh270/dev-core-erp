export interface IEligibleAdvanceForOffset {
  id: string
  remainingAmount: number
  deductStartYear: number
  deductStartMonth: number
  disbursedAt: Date | null
  createdAt: Date
}

export interface IAdvanceOffsetAllocation {
  advanceId: string
  amount: number
}

export interface IAdvanceOffsetResult {
  allocations: IAdvanceOffsetAllocation[]
  totalAdvanceDeducted: number
  takeHomePay: number
}

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

/** Returns true if `(yearA, monthA)` is earlier than or equal to `(yearB, monthB)`. */
export function isPeriodLte(yearA: number, monthA: number, yearB: number, monthB: number): boolean {
  return yearA < yearB || (yearA === yearB && monthA <= monthB)
}

/**
 * FIFO Auto-Offset allocation algorithm:
 * - Never reduces take-home pay below 0.
 * - Deducts oldest eligible advances first (`deductStart` ASC, `disbursedAt` ASC, `createdAt` ASC).
 * - Remaining unallocated balance automatically rolls over to subsequent payroll periods.
 */
export function allocateAdvanceOffsets(
  netSalary: number,
  eligibleAdvances: readonly IEligibleAdvanceForOffset[],
): IAdvanceOffsetResult {
  const sorted = [...eligibleAdvances]
    .filter((adv) => adv.remainingAmount > 0)
    .sort((a, b) => {
      if (a.deductStartYear !== b.deductStartYear) return a.deductStartYear - b.deductStartYear
      if (a.deductStartMonth !== b.deductStartMonth) return a.deductStartMonth - b.deductStartMonth
      const aDisbursed = a.disbursedAt?.getTime() ?? a.createdAt.getTime()
      const bDisbursed = b.disbursedAt?.getTime() ?? b.createdAt.getTime()
      if (aDisbursed !== bDisbursed) return aDisbursed - bDisbursed
      return a.createdAt.getTime() - b.createdAt.getTime()
    })

  let availableNet = Math.max(0, round2(netSalary))
  const allocations: IAdvanceOffsetAllocation[] = []

  for (const adv of sorted) {
    if (availableNet <= 0) break
    const deduct = Math.min(round2(adv.remainingAmount), availableNet)
    if (deduct > 0) {
      allocations.push({ advanceId: adv.id, amount: round2(deduct) })
      availableNet = round2(availableNet - deduct)
    }
  }

  const totalAdvanceDeducted = round2(allocations.reduce((sum, item) => sum + item.amount, 0))
  const takeHomePay = round2(netSalary - totalAdvanceDeducted)

  return {
    allocations,
    totalAdvanceDeducted,
    takeHomePay,
  }
}
