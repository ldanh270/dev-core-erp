/// <reference types="jest" />
import {
  ADVANCE_DEDUCTION_STATUS,
  COMPONENT_SOURCE,
  COMPONENT_TYPE,
  COMPONENT_VALUE_TYPE,
  PAYROLL_SCOPE_TYPE,
  PAYROLL_STATUS,
  SALARY_ADVANCE_STATUS,
} from "@/configs/entities/payroll.config.ts"
import { PayrollService } from "@/services/payroll.service.ts"

import { jest } from "@jest/globals"
import { EmployeeType, WorkScheduleType } from "@prisma/client"

describe("PayrollService (Header/Items/Payslips Rollup, Eligible Filter & Paid Advance Commit)", () => {
  const makeMocks = () => {
    const payrollRepo = {
      findByPeriod: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      updateStatus: jest.fn(),
    }
    const payslipRepo = {
      findByPayroll: jest.fn(),
      findByEmployee: jest.fn(),
      findOne: jest.fn(),
    }
    const salaryConfigRepo = {
      findActiveByEmployee: jest.fn(),
      findActiveByEmployees: jest.fn(),
      findAllByEmployee: jest.fn(),
      create: jest.fn(),
      closeCurrentConfig: jest.fn(),
    }
    const attendanceRepo = { queryRecords: jest.fn() }
    const employeeRepo = { listActiveForPayroll: jest.fn(), findById: jest.fn() }
    const spentTimeRepo = {
      listApprovedForPayroll: jest.fn(),
      listApprovedForPayrollByEmployees: jest.fn(),
    }
    const settingsRepo = { findGlobal: jest.fn() }

    const tx = {
      payroll: {
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        findUniqueOrThrow: jest.fn(),
      },
      payrollItem: {
        createManyAndReturn: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
      },
      payslip: {
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        aggregate: jest.fn(),
      },
      payslipDetail: {
        createMany: jest.fn(),
        update: jest.fn(),
      },
      salaryAdvance: {
        findMany: jest.fn(),
        findUniqueOrThrow: jest.fn(),
        update: jest.fn(),
      },
      salaryAdvanceDeduction: {
        deleteMany: jest.fn(),
        createMany: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
      },
      payrollAuditLog: {
        create: jest.fn(),
      },
    }

    const prisma = {
      employee: { findMany: jest.fn(), findUnique: jest.fn() },
      payslip: { findMany: jest.fn(), findFirst: jest.fn() },
      salaryComponent: { findMany: jest.fn() },
      payrollAdjustment: { findMany: jest.fn() },
      application: { findMany: jest.fn() },
      project: { findMany: jest.fn() },
      payroll: { findFirst: jest.fn(), delete: jest.fn() },
      payrollAuditLog: { findMany: jest.fn() },
      leaveBalanceAdjustment: { groupBy: jest.fn() },
      $transaction: jest.fn(async (fn: (client: typeof tx) => Promise<unknown>) => fn(tx)),
    }

    const service = new PayrollService(
      payrollRepo as never,
      payslipRepo as never,
      salaryConfigRepo as never,
      attendanceRepo as never,
      employeeRepo as never,
      spentTimeRepo as never,
      settingsRepo as never,
      prisma as never,
    )

    return {
      service,
      payrollRepo,
      payslipRepo,
      salaryConfigRepo,
      attendanceRepo,
      spentTimeRepo,
      prisma,
      tx,
    }
  }

  describe("previewEligibleEmployees", () => {
    it("excludes employees already in a non-REJECTED payroll for the same period and those missing salary configs", async () => {
      const { service, prisma, salaryConfigRepo } = makeMocks()

      prisma.employee.findMany.mockResolvedValue([
        {
          id: "emp_ok",
          fullName: "Nguyen Van A",
          employeeCode: "NV001",
          email: "a@corp.vn",
          position: "Dev",
          positionId: "pos_1",
          employeeType: EmployeeType.FULL_TIME,
          workScheduleType: WorkScheduleType.FULL_TIME,
        },
        {
          id: "emp_dup",
          fullName: "Tran Van B",
          employeeCode: "NV002",
          email: "b@corp.vn",
          position: "Dev",
          positionId: "pos_1",
          employeeType: EmployeeType.FULL_TIME,
          workScheduleType: WorkScheduleType.FULL_TIME,
        },
        {
          id: "emp_nocfg",
          fullName: "Le Thi C",
          employeeCode: "NV003",
          email: "c@corp.vn",
          position: "QA",
          positionId: "pos_2",
          employeeType: EmployeeType.FULL_TIME,
          workScheduleType: WorkScheduleType.FULL_TIME,
        },
      ] as never)

      prisma.payslip.findMany.mockResolvedValue([
        {
          employeeId: "emp_dup",
          payroll: { id: "pay_1", name: "Bảng lương FT 12/2026" },
        },
      ] as never)

      salaryConfigRepo.findActiveByEmployees.mockResolvedValue(
        new Map([
          [
            "emp_ok",
            {
              id: "cfg_ok",
              baseSalary: 20_000_000,
              template: { name: "Standard Full-Time", components: [] },
            },
          ],
        ]) as never,
      )

      const result = await service.previewEligibleEmployees({
        month: 12,
        year: 2026,
        scopeType: PAYROLL_SCOPE_TYPE.ALL,
      })

      expect(result.eligibleEmployees).toHaveLength(1)
      expect(result.eligibleEmployees[0].id).toBe("emp_ok")
      expect(result.excludedAlreadyPayrolled).toEqual([
        expect.objectContaining({
          id: "emp_dup",
          existingPayrollName: "Bảng lương FT 12/2026",
        }),
      ])
      expect(result.excludedMissingSalaryConfig).toEqual([
        expect.objectContaining({ id: "emp_nocfg" }),
      ])
    })
  })

  describe("markPayrollPaid (Advance Deduction Confirmation & Rollover Status)", () => {
    it("confirms RESERVED advance deductions and sets PARTIALLY_DEDUCTED vs FULLY_DEDUCTED accurately", async () => {
      const { service, payrollRepo, tx } = makeMocks()
      payrollRepo.findById.mockResolvedValue({
        id: "pay_1",
        status: PAYROLL_STATUS.APPROVED,
      } as never)

      tx.salaryAdvanceDeduction.findMany.mockResolvedValue([
        {
          id: "ded_1",
          advanceId: "adv_full",
          amount: 5_000_000,
          status: ADVANCE_DEDUCTION_STATUS.RESERVED,
        },
        {
          id: "ded_2",
          advanceId: "adv_part",
          amount: 6_000_000,
          status: ADVANCE_DEDUCTION_STATUS.RESERVED,
        },
      ] as never)

      tx.salaryAdvance.findUniqueOrThrow
        .mockResolvedValueOnce({ id: "adv_full", remainingAmount: 5_000_000 } as never)
        .mockResolvedValueOnce({ id: "adv_part", remainingAmount: 10_000_000 } as never)

      tx.payroll.update.mockResolvedValue({ id: "pay_1", status: PAYROLL_STATUS.PAID } as never)

      const paid = await service.markPayrollPaid("pay_1", "finance_1")
      expect(paid.status).toBe(PAYROLL_STATUS.PAID)

      expect(tx.salaryAdvance.update).toHaveBeenNthCalledWith(1, {
        where: { id: "adv_full" },
        data: { remainingAmount: 0, status: SALARY_ADVANCE_STATUS.FULLY_DEDUCTED },
      })
      expect(tx.salaryAdvance.update).toHaveBeenNthCalledWith(2, {
        where: { id: "adv_part" },
        data: { remainingAmount: 4_000_000, status: SALARY_ADVANCE_STATUS.PARTIALLY_DEDUCTED },
      })
    })
  })

  describe("deletePayroll", () => {
    it("blocks deleting an APPROVED or PAID payroll", async () => {
      const { service, payrollRepo } = makeMocks()
      payrollRepo.findById.mockResolvedValue({
        id: "pay_locked",
        status: PAYROLL_STATUS.APPROVED,
      } as never)

      await expect(service.deletePayroll("pay_locked", "admin_1")).rejects.toThrow("nháp")
    })
  })
})
