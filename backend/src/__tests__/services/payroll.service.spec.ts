/// <reference types="jest" />
import { ATTENDANCE_STATUS } from "@/configs/entities/attendance.config.ts"
import { EMPLOYEE_TYPE } from "@/configs/entities/employee.config.ts"
import { SALARY_COMPONENT_TYPES } from "@/configs/entities/payroll.config.ts"
import { SPENT_TIME_WORK_TIME_TYPE } from "@/configs/entities/project.config.ts"

import * as math from "mathjs"

import { PayrollService } from "../../services/payroll.service"

jest.mock("@/configs/entities/attendance.config.ts", () => ({
  APPLICATION_STATUS: {
    APPROVED: "APPROVED",
  },
  ATTENDANCE_STATUS: {
    ON_TIME: "ON_TIME",
    LATE: "LATE",
    ABSENT: "ABSENT",
    OVERTIME: "OVERTIME",
    EARLY_LEAVE: "EARLY_LEAVE",
    LATE_AND_EARLY_LEAVE: "LATE_AND_EARLY_LEAVE",
  },
  EMPLOYEE_SHIFT_STATUS: {
    HOLIDAY_PENDING: "HOLIDAY_PENDING",
  },
  PAID_LEAVE_TYPES: ["annual", "sick"],
}))

jest.mock("@/configs/entities/employee.config.ts", () => ({
  EMPLOYEE_STATUS: {
    ACTIVE: "ACTIVE",
  },
  EMPLOYEE_TYPE: {
    PART_TIME: "PART_TIME",
    FULL_TIME: "FULL_TIME",
  },
  WORK_SCHEDULE_TYPE: {
    FULL_TIME: "FULL_TIME",
    PART_TIME: "PART_TIME",
  },
}))

jest.mock("@/configs/entities/project.config.ts", () => ({
  SPENT_TIME_WORK_TIME_TYPE: {
    WORKING_DAY: "WORKING_DAY",
    OVERTIME: "OVERTIME",
  },
}))

jest.mock("@/configs/entities/payroll.config.ts", () => ({
  ...jest.requireActual("@/configs/entities/payroll.config.ts"),
  PAYROLL_STATUS: {
    DRAFT: "DRAFT",
    PENDING_APPROVAL: "PENDING_APPROVAL",
    APPROVED: "APPROVED",
    REJECTED: "REJECTED",
    PAID: "PAID",
  },
  generateDefaultPayrollName: (m: number, y: number): string => `Payroll-${m}-${y}`,
}))

jest.mock("@/configs/rules/project.config.ts", () => ({
  SPENT_TIME_OT_MULTIPLIERS: {
    WORKING_DAY: 1.0,
    OVERTIME: 1.5,
  },
  SPENT_TIME_RULES: {
    ENFORCE_ESTIMATE_CAP: true,
    OVERTIME_MULTIPLIER: 1.5,
    MONTHLY_HOURS_DIVISOR: 176,
  },
}))

jest.mock("@/configs/messages/payroll.message", () => ({
  PAYROLL_MESSAGES: {
    ERRORS: {
      PAYROLL_ALREADY_EXISTS: "PAYROLL_ALREADY_EXISTS",
      PAYROLL_NOT_FOUND: "PAYROLL_NOT_FOUND",
      PAYSLIP_NOT_FOUND: "PAYSLIP_NOT_FOUND",
      PART_TIME_COMPONENT_NAME_CONFLICT: "PART_TIME_COMPONENT_NAME_CONFLICT",
      PART_TIME_COMPONENT_TYPE_INVALID: "PART_TIME_COMPONENT_TYPE_INVALID",
    },
  },
}))

jest.mock("@/configs/system/error-code.config.ts", () => ({
  ErrorLayer: {
    SERVICE: "SERVICE",
  },
}))

jest.mock("@/configs/system/http.config.ts", () => ({
  HttpStatusCode: {
    CONFLICT: 409,
    NOT_FOUND: 404,
    BAD_REQUEST: 400,
  },
}))

jest.mock("@/utils/error.util.ts", () => ({
  AppError: class AppError extends Error {
    statusCode: number
    layer: string
    constructor(message: string, statusCode: number, layer: string) {
      super(message)
      this.statusCode = statusCode
      this.layer = layer
    }
  },
}))

jest.mock("@prisma/client", () => {
  class Decimal {
    val: number
    constructor(val: any) {
      this.val = Number(val)
    }
    add(x: any): Decimal {
      return new Decimal(this.val + x.val)
    }
    minus(x: any): Decimal {
      return new Decimal(this.val - x.val)
    }
    toFixed(n: number): string {
      return this.val.toFixed(n)
    }
    valueOf(): number {
      return this.val
    }
  }
  return {
    PrismaClient: jest.fn(),
    Prisma: { Decimal },
    ApplicationType: { leave: "leave", late_early: "late_early" },
  }
})

jest.mock("mathjs", () => ({
  evaluate: jest.fn(),
}))

type MockTransaction = {
  payroll: {
    findUnique: jest.Mock
    create: jest.Mock
    update: jest.Mock
  }
  payslip: {
    createManyAndReturn: jest.Mock
  }
  payslipDetail: {
    createMany: jest.Mock
  }
  salaryComponent: {
    upsert: jest.Mock
  }
}

describe("PayrollService", () => {
  let service: PayrollService
  let mockPayrollRepo: any
  let mockPayslipRepo: any
  let mockSalaryConfigRepo: any
  let mockAttendanceRepo: any
  let mockEmployeeRepo: any
  let mockSpentTimeRepo: any
  let mockSettingsRepo: any
  let mockPrismaClient: any
  let txMock: MockTransaction

  beforeEach(() => {
    mockPayrollRepo = {
      findByPeriod: jest.fn(),
      create: jest.fn(),
      updateTotalAmount: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      updateStatus: jest.fn(),
    }
    mockPayslipRepo = {
      createWithDetails: jest.fn(),
      findByPayroll: jest.fn(),
      findOne: jest.fn(),
      findByEmployee: jest.fn(),
    }
    mockSalaryConfigRepo = {
      findActiveByEmployee: jest.fn(),
    }
    mockAttendanceRepo = {
      queryRecords: jest.fn(),
    }
    mockEmployeeRepo = {
      listEmployeesPaginated: jest.fn(),
    }
    mockSpentTimeRepo = {
      listApprovedForPayroll: jest.fn(),
    }
    mockSettingsRepo = {
      findGlobal: jest.fn(),
    }
    mockSettingsRepo.findGlobal.mockResolvedValue({ triggerDay: 25 })

    txMock = {
      payroll: {
        findUnique: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({
          id: "pay-1",
          periodMonth: 10,
          periodYear: 2023,
          name: "Payroll-10-2023",
          status: "DRAFT",
          totalAmount: 0,
        }),
        update: jest.fn().mockResolvedValue({}),
      },
      payslip: {
        createManyAndReturn: jest
          .fn()
          .mockImplementation(async ({ data }: { data: Array<{ employeeId: string }> }) =>
            data.map((d, idx) => ({ id: `ps-${idx + 1}`, employeeId: d.employeeId })),
          ),
      },
      payslipDetail: {
        createMany: jest.fn().mockResolvedValue({ count: 0 }),
      },
      salaryComponent: {
        upsert: jest.fn().mockResolvedValue({ id: "pt-component", type: "ADDITION" }),
      },
    }

    mockPrismaClient = {
      salaryVariable: { findMany: jest.fn() },
      application: { findMany: jest.fn() },
      $transaction: jest
        .fn()
        .mockImplementation((cb: (tx: MockTransaction) => unknown) => cb(txMock)),
    }

    service = new PayrollService(
      mockPayrollRepo,
      mockPayslipRepo,
      mockSalaryConfigRepo,
      mockAttendanceRepo,
      mockEmployeeRepo,
      mockSpentTimeRepo,
      mockSettingsRepo,
      mockPrismaClient,
    )
  })

  describe("generatePayroll", () => {
    it("persists each approved part-time work line with a real salary component", async () => {
      mockPayrollRepo.findByPeriod.mockResolvedValue(null)
      mockEmployeeRepo.listEmployeesPaginated.mockResolvedValue({
        data: [
          { id: "pt-with-work", employeeType: EMPLOYEE_TYPE.PART_TIME },
          { id: "pt-without-work", employeeType: EMPLOYEE_TYPE.PART_TIME },
        ],
      })
      mockPrismaClient.salaryVariable.findMany.mockResolvedValue([])
      mockSalaryConfigRepo.findActiveByEmployee.mockResolvedValue({
        id: "cfg-pt",
        createdById: "creator",
        template: { components: [] },
      })
      mockSpentTimeRepo.listApprovedForPayroll.mockImplementation(async (employeeId: string) =>
        employeeId === "pt-with-work"
          ? [
              {
                id: "spent-1",
                projectId: "project-1",
                hours: 2,
                hourlyRate: 100,
                workTimeType: SPENT_TIME_WORK_TIME_TYPE.WORKING_DAY,
              },
              {
                id: "spent-2",
                projectId: "project-2",
                hours: 1,
                hourlyRate: 100,
                workTimeType: SPENT_TIME_WORK_TIME_TYPE.OVERTIME,
              },
            ]
          : [],
      )
      txMock.payslipDetail.createMany.mockImplementation(
        async ({ data }: { data: Array<{ componentId: string }> }) => {
          if (data.some((detail) => detail.componentId !== "pt-component")) {
            throw new Error("PayslipDetail_componentId_fkey")
          }
          return { count: data.length }
        },
      )

      const result = await service.generatePayroll(10, 2023)

      expect(txMock.salaryComponent.upsert).toHaveBeenCalledTimes(1)
      expect(txMock.payslip.createManyAndReturn).toHaveBeenCalledTimes(1)
      expect(txMock.payslip.createManyAndReturn).toHaveBeenCalledWith(
        expect.objectContaining({
          data: [
            expect.objectContaining({
              employeeId: "pt-with-work",
              totalAdditions: 350,
              netSalary: 350,
              overtimeMinutes: 60,
            }),
          ],
        }),
      )
      expect(txMock.payslipDetail.createMany).toHaveBeenCalledWith({
        data: [
          expect.objectContaining({
            payslipId: "ps-1",
            componentId: "pt-component",
            name: "Dự án project-1",
            value: 200,
          }),
          expect.objectContaining({
            payslipId: "ps-1",
            componentId: "pt-component",
            name: "Dự án project-2",
            value: 150,
          }),
        ],
      })
      expect(result.totalAmount.toFixed(2)).toBe("350.00")
    })

    it("does not create a project salary component when no part-time time is billable", async () => {
      mockPayrollRepo.findByPeriod.mockResolvedValue(null)
      mockEmployeeRepo.listEmployeesPaginated.mockResolvedValue({
        data: [{ id: "pt", employeeType: EMPLOYEE_TYPE.PART_TIME }],
      })
      mockPrismaClient.salaryVariable.findMany.mockResolvedValue([])
      mockSalaryConfigRepo.findActiveByEmployee.mockResolvedValue({
        id: "cfg-pt",
        createdById: "creator",
        template: { components: [] },
      })
      mockSpentTimeRepo.listApprovedForPayroll.mockResolvedValue([])

      await service.generatePayroll(10, 2023)

      expect(txMock.salaryComponent.upsert).not.toHaveBeenCalled()
      expect(txMock.payslip.createManyAndReturn).not.toHaveBeenCalled()
      expect(txMock.payslipDetail.createMany).not.toHaveBeenCalled()
    })

    it("rejects an existing project component with an incompatible type", async () => {
      mockPayrollRepo.findByPeriod.mockResolvedValue(null)
      mockEmployeeRepo.listEmployeesPaginated.mockResolvedValue({
        data: [{ id: "pt", employeeType: EMPLOYEE_TYPE.PART_TIME }],
      })
      mockPrismaClient.salaryVariable.findMany.mockResolvedValue([])
      mockSalaryConfigRepo.findActiveByEmployee.mockResolvedValue({
        id: "cfg-pt",
        createdById: "creator",
        template: { components: [] },
      })
      mockSpentTimeRepo.listApprovedForPayroll.mockResolvedValue([
        {
          id: "spent-1",
          projectId: "project-1",
          hours: 1,
          hourlyRate: 100,
          workTimeType: SPENT_TIME_WORK_TIME_TYPE.WORKING_DAY,
        },
      ])
      txMock.salaryComponent.upsert.mockResolvedValue({
        id: "pt-component",
        type: SALARY_COMPONENT_TYPES[1],
      })

      await expect(service.generatePayroll(10, 2023)).rejects.toThrow(
        "PART_TIME_COMPONENT_TYPE_INVALID",
      )
      expect(txMock.payslip.createManyAndReturn).not.toHaveBeenCalled()
    })

    it("UTCID01 - should generate payroll successfully for full time employee", async () => {
      // Arrange
      const month = 10
      const year = 2023
      mockPayrollRepo.findByPeriod.mockResolvedValue(null)
      mockSettingsRepo.findGlobal.mockResolvedValue({ triggerDay: 25 })
      mockEmployeeRepo.listEmployeesPaginated.mockResolvedValue({
        data: [{ id: "emp-1", employeeType: EMPLOYEE_TYPE.FULL_TIME }],
      })
      mockPayrollRepo.create.mockResolvedValue({
        id: "pay-1",
        periodMonth: month,
        periodYear: year,
      })
      mockPrismaClient.salaryVariable.findMany.mockResolvedValue([
        { code: "TAX_RATE", value: "0.1" },
      ])
      mockPrismaClient.application.findMany.mockResolvedValue([])
      mockSalaryConfigRepo.findActiveByEmployee.mockResolvedValue({
        id: "cfg-1",
        baseSalary: 1000,
        template: {
          components: [
            {
              component: {
                id: "c-1",
                name: "Base",
                type: SALARY_COMPONENT_TYPES[0],
                formula: "baseSalary",
              },
            },
          ],
        },
      })
      mockAttendanceRepo.queryRecords.mockResolvedValue([
        {
          status: ATTENDANCE_STATUS.ON_TIME,
          overtimeMinutes: 0,
          lateMinutes: 0,
          earlyLeaveMinutes: 0,
        },
      ])
      ;(math.evaluate as any).mockReturnValue(1000)

      // Act
      const result = await service.generatePayroll(month, year)

      // Assert
      expect(result).toBeDefined()
      expect(mockPrismaClient.$transaction).toHaveBeenCalledWith(expect.any(Function), {
        maxWait: 10_000,
        timeout: 30_000,
      })
      expect(txMock.payroll.create).toHaveBeenCalled()
      expect(txMock.payslip.createManyAndReturn).toHaveBeenCalled()
      expect(txMock.payslipDetail.createMany).toHaveBeenCalled()
      expect(txMock.salaryComponent.upsert).not.toHaveBeenCalled()
    })

    it("UTCID02 - should throw conflict error if payroll already exists", async () => {
      // Arrange
      mockPayrollRepo.findByPeriod.mockResolvedValue({ id: "existing-1" })

      // Act & Assert
      await expect(service.generatePayroll(10, 2023)).rejects.toThrow("PAYROLL_ALREADY_EXISTS")
    })

    it("UTCID03 - should throw error if formula evaluation fails", async () => {
      // Arrange
      mockPayrollRepo.findByPeriod.mockResolvedValue(null)
      mockSettingsRepo.findGlobal.mockResolvedValue({ triggerDay: 25 })
      mockEmployeeRepo.listEmployeesPaginated.mockResolvedValue({
        data: [{ id: "emp-1", employeeType: EMPLOYEE_TYPE.FULL_TIME }],
      })
      mockPayrollRepo.create.mockResolvedValue({ id: "pay-1" })
      mockPrismaClient.salaryVariable.findMany.mockResolvedValue([])
      mockPrismaClient.application.findMany.mockResolvedValue([])
      mockSalaryConfigRepo.findActiveByEmployee.mockResolvedValue({
        id: "cfg-1",
        baseSalary: 1000,
        template: {
          components: [
            {
              component: {
                id: "c-1",
                name: "Base",
                type: SALARY_COMPONENT_TYPES[0],
                formula: "invalidFormula",
              },
            },
          ],
        },
      })
      mockAttendanceRepo.queryRecords.mockResolvedValue([])
      ;(math.evaluate as any).mockImplementation(() => {
        throw new Error("Math error")
      })

      // Act & Assert
      await expect(service.generatePayroll(10, 2023)).rejects.toThrow("Math error")
    })

    it("weights worked days, paid/unpaid leave, and unexcused absences by shift workDayValue and evaluates additions before deductions", async () => {
      mockPayrollRepo.findByPeriod.mockResolvedValue(null)
      mockSettingsRepo.findGlobal.mockResolvedValue({ triggerDay: 25 })
      mockEmployeeRepo.listEmployeesPaginated.mockResolvedValue({
        data: [{ id: "emp-1", employeeType: EMPLOYEE_TYPE.FULL_TIME }],
      })
      mockPrismaClient.salaryVariable.findMany.mockResolvedValue([
        { code: "standardWorkingDays", value: "20" },
      ])
      mockPrismaClient.application.findMany.mockResolvedValue([])
      mockSalaryConfigRepo.findActiveByEmployee.mockResolvedValue({
        id: "cfg-1",
        baseSalary: 20_000_000,
        template: {
          components: [
            {
              component: {
                id: "c-ded",
                name: "Tax",
                type: SALARY_COMPONENT_TYPES[1],
                formula: "totalAdditions * 0.1",
              },
            },
            {
              component: {
                id: "c-add",
                name: "Base Salary",
                type: SALARY_COMPONENT_TYPES[0],
                formula: "baseSalary * (actualWorkingDays / workingDays)",
              },
            },
          ],
        },
      })
      mockAttendanceRepo.queryRecords.mockResolvedValue([
        {
          employeeId: "emp-1",
          employeeShiftId: "es-1",
          date: new Date("2023-10-02T00:00:00.000Z"),
          status: ATTENDANCE_STATUS.ON_TIME,
          totalWorkMinutes: 240,
          employeeShift: { shift: { workDayValue: 0.5 } },
        },
        {
          employeeId: "emp-1",
          employeeShiftId: "es-2",
          date: new Date("2023-10-03T00:00:00.000Z"),
          status: ATTENDANCE_STATUS.LATE_AND_EARLY_LEAVE,
          totalWorkMinutes: 460,
          employeeShift: { shift: { workDayValue: 1.0 } },
        },
        {
          employeeId: "emp-1",
          employeeShiftId: "es-3",
          date: new Date("2023-10-04T00:00:00.000Z"),
          status: ATTENDANCE_STATUS.ON_TIME,
          totalWorkMinutes: 660,
          employeeShift: { shift: { workDayValue: 1.5 } },
        },
        {
          employeeId: "emp-1",
          employeeShiftId: "es-4",
          date: new Date("2023-10-05T00:00:00.000Z"),
          status: ATTENDANCE_STATUS.ABSENT,
          totalWorkMinutes: 0,
          employeeShift: { shift: { workDayValue: 0.5 } },
          realShift: null,
        },
        {
          employeeId: "emp-1",
          employeeShiftId: "es-5",
          date: new Date("2023-10-06T00:00:00.000Z"),
          status: ATTENDANCE_STATUS.ABSENT,
          totalWorkMinutes: 0,
          employeeShift: { shift: { workDayValue: 1.0 } },
          realShift: { isPaidLeave: true, isUnpaidLeave: false, leaveWorkDayValue: 0.5 },
        },
        {
          employeeId: "emp-1",
          employeeShiftId: "es-6",
          date: new Date("2023-10-07T00:00:00.000Z"),
          status: ATTENDANCE_STATUS.ABSENT,
          totalWorkMinutes: 0,
          employeeShift: { shift: { workDayValue: 1.0 } },
          realShift: { isPaidLeave: false, isUnpaidLeave: true, leaveWorkDayValue: 0.5 },
        },
      ])

      const evaluatedScopes: Array<{ formula: string; scope: Record<string, number> }> = []
      ;(math.evaluate as jest.Mock).mockImplementation(
        (formula: string, scope: Record<string, number>) => {
          evaluatedScopes.push({ formula, scope: { ...scope } })
          if (formula === "baseSalary * (actualWorkingDays / workingDays)") {
            return scope.baseSalary * (scope.actualWorkingDays / scope.workingDays)
          }
          return scope.totalAdditions * 0.1
        },
      )

      await service.generatePayroll(10, 2023)

      expect(evaluatedScopes.map((entry) => entry.formula)).toEqual([
        "baseSalary * (actualWorkingDays / workingDays)",
        "totalAdditions * 0.1",
      ])
      expect(evaluatedScopes[0].scope).toEqual(
        expect.objectContaining({
          workingDays: 20,
          actualWorkingDays: 3.5,
          absentDays: 0.5,
          paidLeaveDays: 0.5,
          unpaidLeaveDays: 0.5,
        }),
      )
      expect(evaluatedScopes[1].scope.totalAdditions).toBe(3_500_000)
      expect(txMock.payslip.createManyAndReturn).toHaveBeenCalledWith(
        expect.objectContaining({
          data: [
            expect.objectContaining({
              employeeId: "emp-1",
              workingDays: 3.5,
              absentDays: 0.5,
              totalAdditions: 3_500_000,
              totalDeductions: 350_000,
              netSalary: 3_150_000,
            }),
          ],
        }),
      )
    })
  })

  describe("getPayroll", () => {
    it("UTCID01 - should return payroll if found", async () => {
      // Arrange
      const mockPayroll = { id: "pay-1" }
      mockPayrollRepo.findByPeriod.mockResolvedValue(mockPayroll)

      // Act
      const result = await service.getPayroll(10, 2023)

      // Assert
      expect(result).toEqual(mockPayroll)
    })

    it("UTCID02 - should throw not found error if payroll does not exist", async () => {
      // Arrange
      mockPayrollRepo.findByPeriod.mockResolvedValue(null)

      // Act & Assert
      await expect(service.getPayroll(10, 2023)).rejects.toThrow("PAYROLL_NOT_FOUND")
    })

    it("UTCID03 - should throw repository error if database fails", async () => {
      // Arrange
      mockPayrollRepo.findByPeriod.mockRejectedValue(new Error("DB connection lost"))

      // Act & Assert
      await expect(service.getPayroll(10, 2023)).rejects.toThrow("DB connection lost")
    })
  })

  describe("getPayrollById", () => {
    it("UTCID01 - should return payroll with details", async () => {
      // Arrange
      const mockPayroll = { id: "pay-1", periodMonth: 6, periodYear: 2026 }
      mockPayrollRepo.findById.mockResolvedValue(mockPayroll)
      mockPayslipRepo.findByPayroll.mockResolvedValue([
        { id: "slip-1", employeeId: "emp-1" },
        { id: "slip-2", employeeId: "emp-2" },
      ])
      mockAttendanceRepo.queryRecords.mockResolvedValue([
        {
          employeeId: "emp-1",
          date: new Date("2026-06-01T00:00:00.000Z"),
          status: ATTENDANCE_STATUS.LATE,
          totalWorkMinutes: 465,
          overtimeMinutes: 0,
          lateMinutes: 15,
          earlyLeaveMinutes: 0,
          employeeShift: { shift: { name: "Morning" } },
        },
        {
          employeeId: "emp-2",
          date: new Date("2026-06-30T00:00:00.000Z"),
          status: ATTENDANCE_STATUS.OVERTIME,
          totalWorkMinutes: 600,
          overtimeMinutes: 120,
          lateMinutes: 0,
          earlyLeaveMinutes: 0,
        },
      ])

      // Act
      const result = await service.getPayrollById("pay-1")

      // Assert
      expect(mockAttendanceRepo.queryRecords).toHaveBeenCalledTimes(1)
      expect(mockAttendanceRepo.queryRecords).toHaveBeenCalledWith({
        employeeIds: ["emp-1", "emp-2"],
        startDate: "2026-06-01T00:00:00.000Z",
        endDate: "2026-06-30T00:00:00.000Z",
      })
      expect(result.payslips[0]).toEqual(
        expect.objectContaining({
          dailyWorkLogs: expect.arrayContaining([
            expect.objectContaining({
              date: "2026-06-01",
              status: ATTENDANCE_STATUS.LATE,
              workMinutes: 465,
              shiftName: "Morning",
            }),
            expect.objectContaining({ date: "2026-06-30", status: "no_record" }),
          ]),
        }),
      )
      expect(result.payslips[1]).toEqual(
        expect.objectContaining({
          dailyWorkLogs: expect.arrayContaining([
            expect.objectContaining({ date: "2026-06-01", status: "no_record" }),
            expect.objectContaining({
              date: "2026-06-30",
              status: ATTENDANCE_STATUS.OVERTIME,
              overtimeMinutes: 120,
            }),
          ]),
        }),
      )
    })

    it("UTCID02 - should throw not found error if payroll by ID does not exist", async () => {
      // Arrange
      mockPayrollRepo.findById.mockResolvedValue(null)

      // Act & Assert
      await expect(service.getPayrollById("pay-1")).rejects.toThrow("PAYROLL_NOT_FOUND")
    })

    it("UTCID03 - should throw repository error when query fails", async () => {
      // Arrange
      mockPayrollRepo.findById.mockRejectedValue(new Error("Query timeout"))

      // Act & Assert
      await expect(service.getPayrollById("pay-1")).rejects.toThrow("Query timeout")
    })
  })

  describe("listPayrolls", () => {
    it("UTCID01 - should return list of payrolls", async () => {
      // Arrange
      const list = [{ id: "pay-1" }, { id: "pay-2" }]
      mockPayrollRepo.findAll.mockResolvedValue(list)

      // Act
      const result = await service.listPayrolls({})

      // Assert
      expect(result).toEqual(list)
    })

    it("UTCID02 - should throw database error when retrieval fails", async () => {
      // Arrange
      mockPayrollRepo.findAll.mockRejectedValue(new Error("Connection failed"))

      // Act & Assert
      await expect(service.listPayrolls({})).rejects.toThrow("Connection failed")
    })

    it("UTCID03 - should process correct filters in repository call", async () => {
      // Arrange
      const filter = { status: "APPROVED" as any, year: 2023 }
      mockPayrollRepo.findAll.mockResolvedValue([])

      // Act
      await service.listPayrolls(filter)

      // Assert
      expect(mockPayrollRepo.findAll).toHaveBeenCalledWith(filter)
    })
  })

  describe("approvePayroll", () => {
    it("UTCID01 - should approve payroll successfully", async () => {
      // Arrange
      const existingPayroll = { id: "pay-1", status: "DRAFT" }
      const mockPayroll = { id: "pay-1", status: "APPROVED" }
      mockPayrollRepo.findById.mockResolvedValue(existingPayroll)
      mockPayrollRepo.updateStatus.mockResolvedValue(mockPayroll)

      // Act
      const result = await service.approvePayroll("pay-1", "app-1")

      // Assert
      expect(result).toEqual(mockPayroll)
      expect(mockPayrollRepo.updateStatus).toHaveBeenCalledWith("pay-1", {
        status: "APPROVED",
        approvedById: "app-1",
        approvedAt: expect.any(Date),
      })
    })

    it("UTCID02 - should throw repository error when update fails", async () => {
      // Arrange
      mockPayrollRepo.findById.mockResolvedValue({ id: "pay-1", status: "DRAFT" })
      mockPayrollRepo.updateStatus.mockRejectedValue(new Error("Update failed"))

      // Act & Assert
      await expect(service.approvePayroll("pay-1", "app-1")).rejects.toThrow("Update failed")
    })

    it("UTCID03 - should proceed even if approverId is null", async () => {
      // Arrange
      const existingPayroll = { id: "pay-1", status: "DRAFT" }
      const mockPayroll = { id: "pay-1", status: "APPROVED" }
      mockPayrollRepo.findById.mockResolvedValue(existingPayroll)
      mockPayrollRepo.updateStatus.mockResolvedValue(mockPayroll)

      // Act
      const result = await service.approvePayroll("pay-1", null as any)

      // Assert
      expect(result).toEqual(mockPayroll)
    })
  })

  describe("rejectPayroll", () => {
    it("UTCID01 - should reject payroll successfully with reason", async () => {
      // Arrange
      const existingPayroll = { id: "pay-1", status: "DRAFT" }
      const mockPayroll = { id: "pay-1", status: "REJECTED", rejectReason: "Wrong computation" }
      mockPayrollRepo.findById.mockResolvedValue(existingPayroll)
      mockPayrollRepo.updateStatus.mockResolvedValue(mockPayroll)

      // Act
      const result = await service.rejectPayroll("pay-1", "app-1", "Wrong computation")

      // Assert
      expect(result).toEqual(mockPayroll)
      expect(mockPayrollRepo.updateStatus).toHaveBeenCalledWith("pay-1", {
        status: "REJECTED",
        approvedById: "app-1",
        approvedAt: expect.any(Date),
        rejectReason: "Wrong computation",
      })
    })

    it("UTCID02 - should throw repository error when update fails", async () => {
      // Arrange
      mockPayrollRepo.findById.mockResolvedValue({ id: "pay-1", status: "DRAFT" })
      mockPayrollRepo.updateStatus.mockRejectedValue(new Error("Update failed"))

      // Act & Assert
      await expect(service.rejectPayroll("pay-1", "app-1", "Wrong")).rejects.toThrow(
        "Update failed",
      )
    })

    it("UTCID03 - should accept empty reason string", async () => {
      // Arrange
      const existingPayroll = { id: "pay-1", status: "DRAFT" }
      const mockPayroll = { id: "pay-1", status: "REJECTED", rejectReason: "" }
      mockPayrollRepo.findById.mockResolvedValue(existingPayroll)
      mockPayrollRepo.updateStatus.mockResolvedValue(mockPayroll)

      // Act
      const result = await service.rejectPayroll("pay-1", "app-1", "")

      // Assert
      expect(result).toEqual(mockPayroll)
    })
  })

  describe("getPayslip", () => {
    it("UTCID01 - should return payslip if found", async () => {
      // Arrange
      const mockPayslip = { payrollId: "pay-1", employeeId: "emp-1" }
      mockPayslipRepo.findOne.mockResolvedValue(mockPayslip)

      // Act
      const result = await service.getPayslip("pay-1", "emp-1")

      // Assert
      expect(result).toEqual(mockPayslip)
    })

    it("UTCID02 - should throw not found error if payslip does not exist", async () => {
      // Arrange
      mockPayslipRepo.findOne.mockResolvedValue(null)

      // Act & Assert
      await expect(service.getPayslip("pay-1", "emp-1")).rejects.toThrow("PAYSLIP_NOT_FOUND")
    })

    it("UTCID03 - should throw repository error if database fails", async () => {
      // Arrange
      mockPayslipRepo.findOne.mockRejectedValue(new Error("Query error"))

      // Act & Assert
      await expect(service.getPayslip("pay-1", "emp-1")).rejects.toThrow("Query error")
    })
  })

  describe("getMyPayslips", () => {
    it("UTCID01 - should return mapped payslips", async () => {
      // Arrange
      const mockPayslips = [
        {
          id: "slip-1",
          payroll: { periodMonth: 10, periodYear: 2023, status: "APPROVED" },
        },
      ]
      mockPayslipRepo.findByEmployee.mockResolvedValue(mockPayslips)

      // Act
      const result = await service.getMyPayslips("emp-1")

      // Assert
      expect(result).toHaveLength(1)
      expect(result[0]).toEqual(
        expect.objectContaining({
          id: "slip-1",
          payroll: { periodMonth: 10, periodYear: 2023, status: "APPROVED" },
          periodMonth: 10,
          periodYear: 2023,
          status: "APPROVED",
          receiptStatus: "NOT_RECEIVED",
          isPreview: false,
          canFeedback: true,
        }),
      )
      expect(result[0].dailyWorkLogs).toHaveLength(31)
    })

    it("UTCID02 - should return empty list if employee has no payslips", async () => {
      // Arrange
      mockPayslipRepo.findByEmployee.mockResolvedValue([])

      // Act
      const result = await service.getMyPayslips("emp-1")

      // Assert
      expect(result).toEqual([])
    })

    it("UTCID03 - should throw repository error if database fails", async () => {
      // Arrange
      mockPayslipRepo.findByEmployee.mockRejectedValue(new Error("Database error"))

      // Act & Assert
      await expect(service.getMyPayslips("emp-1")).rejects.toThrow("Database error")
    })
  })
})
