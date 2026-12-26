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
    getUsedAllocatedDaysBeforeMonth: jest.fn().mockResolvedValue(0),
    getUsedAllocatedDaysBeforeMonthByYear: jest.fn().mockResolvedValue(new Map()),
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

    it("computes anniversary-aware seniorityYears so Dec-31 hires do not gain 5-year bonus on Jan-1", () => {
      const dec31Hire = new Date(Date.UTC(2021, 11, 31))
      const onJan1 = buildLeaveQuotaContext(
        { startDate: dec31Hire, employeeType: EmployeeType.FULL_TIME },
        2026,
        { annualQuotaDays: 12, eligibleEmployeeTypes: [EmployeeType.FULL_TIME] },
        { month: 1, day: 1 },
      )
      expect(onJan1.seniorityYears).toBe(4)

      const onDec31 = buildLeaveQuotaContext(
        { startDate: dec31Hire, employeeType: EmployeeType.FULL_TIME },
        2026,
        { annualQuotaDays: 12, eligibleEmployeeTypes: [EmployeeType.FULL_TIME] },
        { month: 12, day: 31 },
      )
      expect(onDec31.seniorityYears).toBe(5)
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

    it("expires only unused carry-over days (FIFO) and clamps totalDays >= usedDays to prevent DB check crash", async () => {
      repo.getPolicy.mockResolvedValue(createMockPolicy({ carryOverExpiryMonth: 3 }))
      repo.findEmployeeForLeave.mockResolvedValue({
        id: "emp-fifo",
        fullName: "FIFO Employee",
        email: "fifo@example.com",
        employeeType: EmployeeType.FULL_TIME,
        positionId: null,
        startDate: new Date(Date.UTC(2024, 0, 1)),
      })
      repo.findBalance.mockImplementation(async (_empId, year) => {
        if (year === 2025) {
          return {
            id: "b-2025",
            employeeId: "emp-fifo",
            year: 2025,
            baseQuotaDays: 12,
            carryOverDays: 0,
            adjustmentDays: 0,
            totalDays: 12,
            usedDays: 5, // 7 unused -> capped at 5 raw carry-over
          }
        }
        return {
          id: "b-2026",
          employeeId: "emp-fifo",
          year: 2026,
          baseQuotaDays: 12,
          carryOverDays: 5,
          adjustmentDays: 0,
          totalDays: 17,
          usedDays: 14, // 14 used total (exceeds baseQuota 12)
        }
      })
      // Suppose 3 days were taken in Q1 before March 31 expiry -> 3 carry-over days survive, 2 expire
      ;(repo.getUsedAllocatedDaysBeforeMonth as jest.Mock).mockResolvedValue(3)

      const summary = await service.getEmployeeBalance("emp-fifo", 2026)
      expect(summary.carryOverDays).toBe(3)
      // Base 12 + surviving carryOver 3 = 15 >= usedDays 14 (no DB CHECK violation)
      expect(summary.totalDays).toBe(15)
      expect(summary.remainingDays).toBe(1)

      // Even if employee turns PART_TIME mid-year with usedDays = 14, totalDays clamps to 14 instead of crashing
      repo.findEmployeeForLeave.mockResolvedValue({
        id: "emp-fifo",
        fullName: "FIFO Employee",
        email: "fifo@example.com",
        employeeType: EmployeeType.PART_TIME,
        positionId: null,
        startDate: new Date(Date.UTC(2024, 0, 1)),
      })
      const clampedSummary = await service.getEmployeeBalance("emp-fifo", 2026)
      expect(clampedSummary.totalDays).toBe(14)
      expect(clampedSummary.remainingDays).toBe(0)
    })

    it("materializes prior-year balance automatically when employed in year-1 with no row yet", async () => {
      repo.findEmployeeForLeave.mockResolvedValue({
        id: "emp-unvisited",
        fullName: "Never Visited 2025",
        email: "nv@example.com",
        employeeType: EmployeeType.FULL_TIME,
        positionId: null,
        startDate: new Date(Date.UTC(2025, 0, 1)),
      })
      repo.findBalance.mockResolvedValue(null)

      const summary = await service.getEmployeeBalance("emp-unvisited", 2026)
      expect(summary.carryOverDays).toBe(5) // 12 from 2025 capped at 5
      expect(summary.totalDays).toBe(17)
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
    it("blocks self-adjustment with 403 SELF_ADJUSTMENT_FORBIDDEN", async () => {
      await expect(
        service.createAdjustment(
          "hr-1",
          {
            year: 2026,
            days: 3,
            type: LEAVE_ADJUSTMENT_TYPE.BONUS,
            reason: "Self bonus",
          },
          "hr-1",
        ),
      ).rejects.toMatchObject({ statusCode: 403, errorCode: "SELF_ADJUSTMENT_FORBIDDEN" })
    })

    it("blocks ENCASHMENT onto an already locked/paid payroll period", async () => {
      repo.findEmployeeForLeave.mockResolvedValue({
        id: "emp-1",
        fullName: "Nguyen Van A",
        email: "a@example.com",
        employeeType: EmployeeType.FULL_TIME,
        workScheduleType: "FULL_TIME",
        positionId: null,
        startDate: new Date(Date.UTC(2025, 0, 1)),
      })
      repo.hasLockedPayrollOverlap.mockResolvedValue({ month: 11, year: 2026 })

      await expect(
        service.createAdjustment(
          "emp-1",
          {
            year: 2026,
            days: 1,
            type: LEAVE_ADJUSTMENT_TYPE.ENCASHMENT,
            reason: "Locked month payout",
            payrollYear: 2026,
            payrollMonth: 11,
          },
          "hr-1",
        ),
      ).rejects.toMatchObject({ statusCode: 409, errorCode: "PAYROLL_PERIOD_LOCKED" })
    })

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

    it("falls back per unscheduled weekday and computes custom minute-window ratios accurately", async () => {
      repo.findEmployeeForLeave.mockResolvedValue({
        id: "emp-1",
        fullName: "Nguyen Van A",
        email: "a@example.com",
        employeeType: EmployeeType.FULL_TIME,
        positionId: null,
        startDate: new Date(Date.UTC(2025, 0, 1)),
      })
      // Only Wed 2026-06-10 has a shift generated; Thu 2026-06-11 & Fri 2026-06-12 must still fall back to 1 day each
      repo.getEmployeeShiftsInRange.mockResolvedValue([
        {
          id: "s1",
          shiftId: "ws-full",
          assignedDate: new Date(Date.UTC(2026, 5, 10)),
          shift: {
            startTime: 480,
            endTime: 1020,
            breakStartTime: 720,
            breakEndTime: 780,
            workDayValue: new Prisma.Decimal(1),
          },
        },
      ])

      const partialSchedule = await service.calculateLeaveAllocations(
        "emp-1",
        new Date(Date.UTC(2026, 5, 10)),
        new Date(Date.UTC(2026, 5, 12)),
        LEAVE_SESSION.FULL_DAY,
      )
      expect(partialSchedule.totalDays).toBe(3)

      // Custom 2-hour leave window (08:00–10:00 = 120m out of 480m net shift = 0.25 workDayValue)
      const customQuarter = await service.calculateLeaveAllocations(
        "emp-1",
        new Date(Date.UTC(2026, 5, 10)),
        new Date(Date.UTC(2026, 5, 10)),
        LEAVE_SESSION.CUSTOM,
        { startMinute: 480, endMinute: 600 },
      )
      expect(customQuarter.totalDays).toBe(0.25)
    })
  })
})
