/// <reference types="jest" />
import {
  LEAVE_ADJUSTMENT_TYPE,
  LEAVE_POLICY_DEFAULTS,
  LEAVE_POLICY_SETTINGS_ID,
  LEAVE_SESSION,
} from "@/configs/entities/leave.config.ts"
import { LeaveBalanceService, buildLeaveQuotaContext } from "@/services/leave-balance.service.ts"
import type { ILeaveBalanceRepository, ILeavePolicySettingsDTO } from "@/types/leave.types.ts"
import { AppError } from "@/utils/error.util.ts"

import { EmployeeType, Prisma } from "@prisma/client"

function createMockPolicy(
  overrides: Partial<ILeavePolicySettingsDTO> = {},
): ILeavePolicySettingsDTO {
  return {
    id: LEAVE_POLICY_SETTINGS_ID,
    annualQuotaDays: LEAVE_POLICY_DEFAULTS.ANNUAL_QUOTA_DAYS,
    quotaFormula: LEAVE_POLICY_DEFAULTS.QUOTA_FORMULA,
    carryOverEnabled: true,
    maxCarryOverDays: 5,
    carryOverFormula: LEAVE_POLICY_DEFAULTS.CARRY_OVER_FORMULA,
    carryOverExpiryMonth: null,
    eligibleEmployeeTypes: [EmployeeType.FULL_TIME],
    allowBackdatedLeave: true,
    maxBackdateDays: 3,
    cutoffMinutesBeforeShift: 0,
    updatedById: null,
    updatedAt: null,
    ...overrides,
  }
}

function createMockRepo(): jest.Mocked<ILeaveBalanceRepository> {
  return {
    getPolicy: jest.fn().mockResolvedValue(createMockPolicy()),
    upsertPolicy: jest.fn().mockImplementation(async (data, updatedById) => ({
      id: LEAVE_POLICY_SETTINGS_ID,
      ...data,
      maxCarryOverDays: data.maxCarryOverDays ?? null,
      carryOverExpiryMonth: data.carryOverExpiryMonth ?? null,
      updatedById,
      updatedAt: new Date().toISOString(),
    })),
    findEmployeeForLeave: jest.fn(),
    listActiveEmployeesForLeave: jest.fn().mockResolvedValue([]),
    findBalance: jest.fn().mockResolvedValue(null),
    findBalancesByYear: jest.fn().mockResolvedValue([]),
    lockBalanceForUpdate: jest.fn().mockResolvedValue(null),
    upsertBalance: jest.fn().mockImplementation(async (data) => ({
      id: "bal-1",
      employeeId: data.employeeId,
      year: data.year,
      baseQuotaDays: data.baseQuotaDays,
      carryOverDays: data.carryOverDays,
      adjustmentDays: data.adjustmentDays ?? 0,
      totalDays: data.totalDays,
      usedDays: data.usedDays ?? 0,
    })),
    incrementUsedDays: jest.fn(),
    getPendingAllocatedDays: jest.fn().mockResolvedValue(0),
    getPendingAllocatedDaysByYear: jest.fn().mockResolvedValue(new Map()),
    listAdjustments: jest.fn().mockResolvedValue([]),
    createAdjustment: jest.fn(),
    getEncashedDaysByEmployeeIds: jest.fn().mockResolvedValue(new Map()),
    getEmployeeShiftsInRange: jest.fn().mockResolvedValue([]),
    getApplicableHolidayDateKeys: jest.fn().mockResolvedValue(new Set()),
    hasWorkedAttendanceInRange: jest.fn().mockResolvedValue(false),
    hasLockedPayrollOverlap: jest.fn().mockResolvedValue(null),
    runInTransaction: jest.fn().mockImplementation(async (fn) => fn({} as never)),
  }
}

describe("LeaveBalanceService", () => {
  let repo: jest.Mocked<ILeaveBalanceRepository>
  let service: LeaveBalanceService

  beforeEach(() => {
    repo = createMockRepo()
    service = new LeaveBalanceService(repo)
  })

  describe("buildLeaveQuotaContext", () => {
    it("computes pro-rata month variables for mid-year hires under VN rule", () => {
      const ctxEarly = buildLeaveQuotaContext(
        { startDate: new Date(Date.UTC(2026, 6, 10)), employeeType: EmployeeType.FULL_TIME },
        2026,
        { annualQuotaDays: 12, eligibleEmployeeTypes: [EmployeeType.FULL_TIME] },
      )
      expect(ctxEarly).toMatchObject({
        annualBase: 12,
        hireMonth: 7,
        hireDay: 10,
        workedMonthsInYear: 6,
        seniorityYears: 0,
        isEligibleType: 1,
      })

      const ctxLate = buildLeaveQuotaContext(
        { startDate: new Date(Date.UTC(2026, 6, 20)), employeeType: EmployeeType.FULL_TIME },
        2026,
        { annualQuotaDays: 12, eligibleEmployeeTypes: [EmployeeType.FULL_TIME] },
      )
      expect(ctxLate.workedMonthsInYear).toBe(5)
    })
  })

  describe("getEmployeeBalance", () => {
    it("computes VN pro-rata, seniority bonus, carry-over cap, and pending deduction", async () => {
      repo.findEmployeeForLeave.mockResolvedValue({
        id: "emp-1",
        fullName: "Nguyen Van A",
        email: "a@example.com",
        employeeType: EmployeeType.FULL_TIME,
        positionId: null,
        startDate: new Date(Date.UTC(2021, 0, 1)), // 5 years seniority in 2026
      })
      repo.findBalance.mockImplementation(async (_empId, year) => {
        if (year === 2025) {
          return {
            id: "b-2025",
            employeeId: "emp-1",
            year: 2025,
            baseQuotaDays: 12,
            carryOverDays: 0,
            adjustmentDays: 0,
            totalDays: 12,
            usedDays: 4, // 8 remaining -> capped to 5 by maxCarryOverDays
          }
        }
        return {
          id: "b-2026",
          employeeId: "emp-1",
          year: 2026,
          baseQuotaDays: 13,
          carryOverDays: 5,
          adjustmentDays: 1,
          totalDays: 19,
          usedDays: 3,
        }
      })
      repo.getPendingAllocatedDays.mockResolvedValue(2.5)

      const summary = await service.getEmployeeBalance("emp-1", 2026)
      expect(summary.baseQuotaDays).toBe(13) // 12 + floor(5/5)
      expect(summary.carryOverDays).toBe(5) // capped at maxCarryOverDays
      expect(summary.adjustmentDays).toBe(1)
      expect(summary.totalDays).toBe(19)
      expect(summary.usedDays).toBe(3)
      expect(summary.pendingDays).toBe(2.5)
      expect(summary.remainingDays).toBe(13.5)
    })

    it("returns 0 base quota for ineligible employee types", async () => {
      repo.findEmployeeForLeave.mockResolvedValue({
        id: "emp-pt",
        fullName: "Part Timer",
        email: "pt@example.com",
        employeeType: EmployeeType.PART_TIME,
        positionId: null,
        startDate: new Date(Date.UTC(2025, 0, 1)),
      })

      const summary = await service.getEmployeeBalance("emp-pt", 2026)
      expect(summary.isEligible).toBe(false)
      expect(summary.baseQuotaDays).toBe(0)
      expect(summary.carryOverDays).toBe(0)
    })
  })

  describe("updatePolicy", () => {
    it("rejects quota formulas referencing unknown variables", async () => {
      await expect(
        service.updatePolicy(
          {
            annualQuotaDays: 12,
            quotaFormula: "annualBase + hackerVar",
            carryOverEnabled: true,
            maxCarryOverDays: 5,
            carryOverFormula: "MIN(prevRemaining, maxCarryOver)",
            carryOverExpiryMonth: null,
            eligibleEmployeeTypes: [EmployeeType.FULL_TIME],
            allowBackdatedLeave: true,
            maxBackdateDays: 3,
            cutoffMinutesBeforeShift: 0,
          },
          "admin-1",
        ),
      ).rejects.toThrow(AppError)
    })
  })

  describe("createAdjustment", () => {
    it("requires payrollYear and payrollMonth for ENCASHMENT adjustments", async () => {
      await expect(
        service.createAdjustment(
          "emp-1",
          {
            year: 2026,
            days: 2,
            type: LEAVE_ADJUSTMENT_TYPE.ENCASHMENT,
            reason: "Year-end payout",
          },
          "admin-1",
        ),
      ).rejects.toThrow(AppError)
    })

    it("forces negative sign on ENCASHMENT and rejects exceeding remaining balance", async () => {
      repo.findEmployeeForLeave.mockResolvedValue({
        id: "emp-1",
        fullName: "Nguyen Van A",
        email: "a@example.com",
        employeeType: EmployeeType.FULL_TIME,
        positionId: null,
        startDate: new Date(Date.UTC(2026, 0, 1)),
      })
      repo.lockBalanceForUpdate.mockResolvedValue({
        id: "b-1",
        employeeId: "emp-1",
        year: 2026,
        baseQuotaDays: 12,
        carryOverDays: 0,
        adjustmentDays: 0,
        totalDays: 12,
        usedDays: 10,
      })
      repo.getPendingAllocatedDays.mockResolvedValue(1) // 1 remaining

      await expect(
        service.createAdjustment(
          "emp-1",
          {
            year: 2026,
            days: 2,
            type: LEAVE_ADJUSTMENT_TYPE.ENCASHMENT,
            reason: "Payout 2 days",
            payrollYear: 2026,
            payrollMonth: 12,
          },
          "admin-1",
        ),
      ).rejects.toThrow(AppError)

      repo.createAdjustment.mockResolvedValue({
        id: "adj-1",
        employeeId: "emp-1",
        year: 2026,
        days: -1,
        type: LEAVE_ADJUSTMENT_TYPE.ENCASHMENT,
        reason: "Payout 1 day",
        payrollYear: 2026,
        payrollMonth: 12,
        createdById: "admin-1",
        createdByName: "Admin",
        createdAt: new Date().toISOString(),
      })

      await service.createAdjustment(
        "emp-1",
        {
          year: 2026,
          days: 1,
          type: LEAVE_ADJUSTMENT_TYPE.ENCASHMENT,
          reason: "Payout 1 day",
          payrollYear: 2026,
          payrollMonth: 12,
        },
        "admin-1",
      )

      expect(repo.createAdjustment).toHaveBeenCalledWith(
        expect.objectContaining({ days: -1, payrollYear: 2026, payrollMonth: 12 }),
        expect.anything(),
      )
    })
  })

  describe("calculateLeaveAllocations", () => {
    it("weights days by WorkingShift.workDayValue, excludes holidays, and splits cross-year", async () => {
      repo.findEmployeeForLeave.mockResolvedValue({
        id: "emp-1",
        fullName: "Nguyen Van A",
        email: "a@example.com",
        employeeType: EmployeeType.FULL_TIME,
        positionId: "pos-1",
        startDate: new Date(Date.UTC(2025, 0, 1)),
      })
      repo.getEmployeeShiftsInRange.mockResolvedValue([
        {
          id: "s1",
          shiftId: "ws-full",
          assignedDate: new Date(Date.UTC(2026, 11, 30)),
          shift: { startTime: 480, endTime: 1020, workDayValue: new Prisma.Decimal(1) },
        },
        {
          id: "s2",
          shiftId: "ws-half",
          assignedDate: new Date(Date.UTC(2026, 11, 31)),
          shift: { startTime: 480, endTime: 720, workDayValue: new Prisma.Decimal(0.5) },
        },
        {
          id: "s3",
          shiftId: "ws-full",
          assignedDate: new Date(Date.UTC(2027, 0, 1)), // holiday -> excluded
          shift: { startTime: 480, endTime: 1020, workDayValue: new Prisma.Decimal(1) },
        },
        {
          id: "s4",
          shiftId: "ws-full",
          assignedDate: new Date(Date.UTC(2027, 0, 4)),
          shift: { startTime: 480, endTime: 1020, workDayValue: new Prisma.Decimal(1) },
        },
      ])
      repo.getApplicableHolidayDateKeys.mockResolvedValue(new Set(["2027-01-01"]))

      const result = await service.calculateLeaveAllocations(
        "emp-1",
        new Date(Date.UTC(2026, 11, 30)),
        new Date(Date.UTC(2027, 0, 4)),
        LEAVE_SESSION.FULL_DAY,
      )

      expect(result.totalDays).toBe(2.5)
      expect(result.allocations).toEqual([
        { year: 2026, days: 1.5 },
        { year: 2027, days: 1 },
      ])
      expect(result.matchedShifts).toHaveLength(3)
    })

    it("halves single-day FULL_DAY shift when session is MORNING", async () => {
      repo.findEmployeeForLeave.mockResolvedValue({
        id: "emp-1",
        fullName: "Nguyen Van A",
        email: "a@example.com",
        employeeType: EmployeeType.FULL_TIME,
        positionId: null,
        startDate: new Date(Date.UTC(2025, 0, 1)),
      })
      repo.getEmployeeShiftsInRange.mockResolvedValue([
        {
          id: "s1",
          shiftId: "ws-full",
          assignedDate: new Date(Date.UTC(2026, 5, 10)),
          shift: { startTime: 480, endTime: 1020, workDayValue: new Prisma.Decimal(1) },
        },
      ])

      const result = await service.calculateLeaveAllocations(
        "emp-1",
        new Date(Date.UTC(2026, 5, 10)),
        new Date(Date.UTC(2026, 5, 10)),
        LEAVE_SESSION.MORNING,
      )

      expect(result.totalDays).toBe(0.5)
      expect(result.allocations).toEqual([{ year: 2026, days: 0.5 }])
      expect(result.matchedShifts[0].isHalfDay).toBe(true)
    })
  })
})
