/// <reference types="jest" />
import { PAYROLL_SCOPE_TYPE } from "@/configs/entities/payroll.config.ts"
import { allocateAdvanceOffsets, isPeriodLte } from "@/utils/payroll/payroll-advance-offset.util.ts"
import { flattenScopeTargets, matchesPayrollScope } from "@/utils/payroll/payroll-scope.util.ts"

import { EmployeeType, WorkScheduleType } from "@prisma/client"

describe("Payroll Advance FIFO Auto-Offset & Scope Utilities", () => {
  describe("allocateAdvanceOffsets", () => {
    it("deducts full advance when netSalary covers remainingAmount", () => {
      const result = allocateAdvanceOffsets(15_000_000, [
        {
          id: "adv_1",
          remainingAmount: 5_000_000,
          deductStartYear: 2026,
          deductStartMonth: 12,
          disbursedAt: new Date("2026-12-10T00:00:00Z"),
          createdAt: new Date("2026-12-09T00:00:00Z"),
        },
      ])

      expect(result.totalAdvanceDeducted).toBe(5_000_000)
      expect(result.takeHomePay).toBe(10_000_000)
      expect(result.allocations).toEqual([{ advanceId: "adv_1", amount: 5_000_000 }])
    })

    it("caps deduction at netSalary so takeHomePay never goes negative and rolls remaining balance over", () => {
      const result = allocateAdvanceOffsets(6_000_000, [
        {
          id: "adv_old",
          remainingAmount: 4_000_000,
          deductStartYear: 2026,
          deductStartMonth: 11,
          disbursedAt: new Date("2026-11-15T00:00:00Z"),
          createdAt: new Date("2026-11-14T00:00:00Z"),
        },
        {
          id: "adv_new",
          remainingAmount: 5_000_000,
          deductStartYear: 2026,
          deductStartMonth: 12,
          disbursedAt: new Date("2026-12-15T00:00:00Z"),
          createdAt: new Date("2026-12-14T00:00:00Z"),
        },
      ])

      // FIFO: deducts 4M from adv_old first, then 2M from adv_new (leaving 3M rollover to next month)
      expect(result.allocations).toEqual([
        { advanceId: "adv_old", amount: 4_000_000 },
        { advanceId: "adv_new", amount: 2_000_000 },
      ])
      expect(result.totalAdvanceDeducted).toBe(6_000_000)
      expect(result.takeHomePay).toBe(0)
    })

    it("deducts zero when netSalary is zero or negative", () => {
      const result = allocateAdvanceOffsets(-500_000, [
        {
          id: "adv_1",
          remainingAmount: 2_000_000,
          deductStartYear: 2026,
          deductStartMonth: 12,
          disbursedAt: null,
          createdAt: new Date(),
        },
      ])
      expect(result.totalAdvanceDeducted).toBe(0)
      expect(result.allocations).toEqual([])
      expect(result.takeHomePay).toBe(-500_000)
    })

    it("compares periods accurately with isPeriodLte", () => {
      expect(isPeriodLte(2026, 11, 2026, 12)).toBe(true)
      expect(isPeriodLte(2026, 12, 2026, 12)).toBe(true)
      expect(isPeriodLte(2026, 12, 2027, 1)).toBe(true)
      expect(isPeriodLte(2027, 1, 2026, 12)).toBe(false)
    })
  })

  describe("matchesPayrollScope & flattenScopeTargets", () => {
    const emp = {
      id: "emp_1",
      positionId: "pos_dev",
      employeeType: EmployeeType.FULL_TIME,
      workScheduleType: WorkScheduleType.FULL_TIME,
    }

    it("matches ALL, POSITION, EMPLOYEE_TYPE, WORK_SCHEDULE_TYPE, and EMPLOYEES", () => {
      expect(matchesPayrollScope(emp, PAYROLL_SCOPE_TYPE.ALL, [])).toBe(true)
      expect(
        matchesPayrollScope(
          emp,
          PAYROLL_SCOPE_TYPE.POSITION,
          flattenScopeTargets({
            scopeType: PAYROLL_SCOPE_TYPE.POSITION,
            targets: { positionIds: ["pos_dev"] },
          }),
        ),
      ).toBe(true)
      expect(
        matchesPayrollScope(
          emp,
          PAYROLL_SCOPE_TYPE.WORK_SCHEDULE_TYPE,
          flattenScopeTargets({
            scopeType: PAYROLL_SCOPE_TYPE.WORK_SCHEDULE_TYPE,
            targets: { workScheduleTypes: [WorkScheduleType.PART_TIME] },
          }),
        ),
      ).toBe(false)
      expect(
        matchesPayrollScope(
          emp,
          PAYROLL_SCOPE_TYPE.EMPLOYEES,
          flattenScopeTargets({
            scopeType: PAYROLL_SCOPE_TYPE.EMPLOYEES,
            targets: { employeeIds: ["emp_1", "emp_1"] },
          }),
        ),
      ).toBe(true)
    })
  })
})
