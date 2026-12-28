/// <reference types="jest" />
import {
  COMPONENT_SOURCE,
  COMPONENT_TYPE,
  PAYROLL_SCOPE_TYPE,
  PAYROLL_STATUS,
  SALARY_ADVANCE_SOURCE,
  SALARY_ADVANCE_STATUS,
} from "@/configs/entities/payroll.config.ts"
import { SalaryAdvanceService } from "@/services/salary-advance.service.ts"

import { jest } from "@jest/globals"
import { EmployeeType, WorkScheduleType } from "@prisma/client"

describe("SalaryAdvanceService (Personal Request, Company Batch Formula & Disbursement Sync)", () => {
  const makeService = () => {
    const tx = {
      salaryAdvanceBatch: { create: jest.fn() },
      salaryAdvance: { update: jest.fn(), updateMany: jest.fn(), findMany: jest.fn() },
      salaryAdvanceDeduction: { deleteMany: jest.fn(), createMany: jest.fn() },
      payroll: { findMany: jest.fn(), update: jest.fn() },
      payslip: { update: jest.fn(), aggregate: jest.fn() },
      payrollAuditLog: { create: jest.fn() },
    }

    const prisma = {
      salaryComponent: { findMany: jest.fn() },
      employee: { findMany: jest.fn() },
      employeeSalaryConfig: { findMany: jest.fn() },
      salaryAdvance: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      salaryAdvanceBatch: { findMany: jest.fn(), findFirst: jest.fn() },
      $transaction: jest.fn(async (fn: (client: typeof tx) => Promise<unknown>) => fn(tx)),
    }

    const service = new SalaryAdvanceService(prisma as never)
    return { service, prisma, tx }
  }

  it("evaluates Excel formula in previewAdvanceBatch per employee's baseSalary", async () => {
    const { service, prisma } = makeService()
    prisma.salaryComponent.findMany.mockResolvedValue([
      {
        code: "standardWorkingDays",
        source: COMPONENT_SOURCE.CONSTANT,
        type: COMPONENT_TYPE.INFO,
        formula: "22",
      },
    ] as never)
    prisma.employee.findMany.mockResolvedValue([
      {
        id: "emp_1",
        fullName: "Nguyen A",
        employeeCode: "NV01",
        positionId: "pos_1",
        employeeType: EmployeeType.FULL_TIME,
        workScheduleType: WorkScheduleType.FULL_TIME,
      },
      {
        id: "emp_2",
        fullName: "Tran B",
        employeeCode: "NV02",
        positionId: "pos_1",
        employeeType: EmployeeType.FULL_TIME,
        workScheduleType: WorkScheduleType.FULL_TIME,
      },
    ] as never)
    prisma.employeeSalaryConfig.findMany.mockResolvedValue([
      { employeeId: "emp_1", baseSalary: 20_000_000 },
      { employeeId: "emp_2", baseSalary: 15_000_000 },
    ] as never)

    const preview = await service.previewAdvanceBatch({
      name: "Ứng giữa tháng 12",
      deductStartMonth: 12,
      deductStartYear: 2026,
      scopeType: PAYROLL_SCOPE_TYPE.ALL,
      formula: "ROUND(baseSalary * 0.4, 0)",
      reason: "Ứng kỳ 1",
    })

    expect(preview.matchedEmployees).toEqual([
      expect.objectContaining({ employeeId: "emp_1", computedAmount: 8_000_000 }),
      expect.objectContaining({ employeeId: "emp_2", computedAmount: 6_000_000 }),
    ])
    expect(preview.totalAmount).toBe(14_000_000)
  })

  it("rejects disbursing an advance that has not been APPROVED yet", async () => {
    const { service, prisma } = makeService()
    prisma.salaryAdvance.findFirst.mockResolvedValue({
      id: "adv_1",
      status: SALARY_ADVANCE_STATUS.PENDING,
    } as never)

    await expect(service.disburseAdvance("adv_1", "finance_1")).rejects.toThrow("PENDING")
  })

  it("disburses an APPROVED advance and auto-syncs into a matching DRAFT payroll (post-Net offset)", async () => {
    const { service, prisma, tx } = makeService()
    prisma.salaryAdvance.findFirst.mockResolvedValue({
      id: "adv_1",
      employeeId: "emp_1",
      source: SALARY_ADVANCE_SOURCE.PERSONAL_REQUEST,
      amount: 5_000_000,
      remainingAmount: 5_000_000,
      deductStartMonth: 12,
      deductStartYear: 2026,
      reason: "Ứng khẩn cấp",
      status: SALARY_ADVANCE_STATUS.APPROVED,
    } as never)

    tx.salaryAdvance.update.mockResolvedValue({
      id: "adv_1",
      status: SALARY_ADVANCE_STATUS.DISBURSED,
    } as never)

    tx.payroll.findMany.mockResolvedValue([
      {
        id: "pay_draft",
        periodYear: 2026,
        periodMonth: 12,
        status: PAYROLL_STATUS.DRAFT,
        payslips: [{ id: "ps_1", employeeId: "emp_1", netSalary: 15_000_000 }],
      },
    ] as never)

    tx.salaryAdvance.findMany.mockResolvedValue([
      {
        id: "adv_1",
        remainingAmount: 5_000_000,
        deductStartYear: 2026,
        deductStartMonth: 12,
        disbursedAt: new Date("2026-12-10T00:00:00Z"),
        createdAt: new Date("2026-12-09T00:00:00Z"),
        deductions: [],
      },
    ] as never)

    tx.payslip.aggregate.mockResolvedValue({
      _count: { id: 1 },
      _sum: {
        totalAdditions: 17_000_000,
        totalDeductions: 2_000_000,
        netSalary: 15_000_000,
        totalAdvanceDeducted: 5_000_000,
        takeHomePay: 10_000_000,
      },
    } as never)

    const result = await service.disburseAdvance("adv_1", "finance_1")
    expect(result.syncedPayrollIds).toEqual(["pay_draft"])
    expect(tx.payslip.update).toHaveBeenCalledWith({
      where: { id: "ps_1" },
      data: { totalAdvanceDeducted: 5_000_000, takeHomePay: 10_000_000 },
    })
    expect(tx.payrollAuditLog.create).toHaveBeenCalledTimes(1)
  })
})
