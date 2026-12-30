/// <reference types="jest" />
import {
  COMPONENT_SOURCE,
  COMPONENT_TYPE,
  PAYROLL_SCOPE_TYPE,
  PAYROLL_STATUS,
} from "@/configs/entities/payroll.config.ts"
import { PayrollAdjustmentService } from "@/services/payroll-adjustment.service.ts"

import { jest } from "@jest/globals"
import { EmployeeType, WorkScheduleType } from "@prisma/client"

describe("PayrollAdjustmentService (Apply — Excel formula, isTaxable, Auto-Sync & Lock Guard)", () => {
  const baseComponents = [
    {
      id: "c_std",
      code: "standardWorkingDays",
      name: "Standard Working Days",
      type: COMPONENT_TYPE.INFO,
      source: COMPONENT_SOURCE.CONSTANT,
      valueType: "NUMBER",
      formula: "22",
      isTaxable: false,
      isSystem: false,
      isActive: true,
    },
    {
      id: "c_base",
      code: "actualBaseSalary",
      name: "Actual Base Salary",
      type: COMPONENT_TYPE.ADDITION,
      source: COMPONENT_SOURCE.FORMULA,
      valueType: "CURRENCY",
      formula: "baseSalary",
      isTaxable: true,
      isSystem: false,
      isActive: true,
    },
    {
      id: "c_pit",
      code: "pit",
      name: "PIT",
      type: COMPONENT_TYPE.DEDUCTION,
      source: COMPONENT_SOURCE.FORMULA,
      valueType: "CURRENCY",
      formula: "MAX(0, (totalTaxableIncome - 11000000) * 0.1)",
      isTaxable: false,
      isSystem: false,
      isActive: true,
    },
  ]

  const makeService = () => {
    const tx = {
      payroll: { findMany: jest.fn(), update: jest.fn() },
      payrollAdjustment: { create: jest.fn(), update: jest.fn() },
      payrollAdjustmentTarget: { deleteMany: jest.fn(), createMany: jest.fn() },
      payrollItem: { create: jest.fn(), update: jest.fn(), delete: jest.fn(), findMany: jest.fn() },
      payslip: { findUniqueOrThrow: jest.fn(), update: jest.fn(), aggregate: jest.fn() },
      payslipDetail: {
        create: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
        deleteMany: jest.fn(),
      },
      salaryAdvance: { findMany: jest.fn() },
      salaryAdvanceDeduction: { deleteMany: jest.fn(), createMany: jest.fn() },
      payrollAuditLog: { create: jest.fn() },
    }

    const prisma = {
      salaryComponent: { findMany: jest.fn(), findFirst: jest.fn() },
      payrollAdjustment: { findMany: jest.fn(), findFirst: jest.fn() },
      employee: { findMany: jest.fn() },
      payroll: { findMany: jest.fn() },
      $transaction: jest.fn(async (fn: (client: typeof tx) => Promise<unknown>) => fn(tx)),
    }

    const service = new PayrollAdjustmentService(prisma as never)
    return { service, prisma, tx }
  }

  it("blocks creating an adjustment with 409 Conflict when matching employees belong to a locked (PAID/APPROVED) payroll", async () => {
    const { service, prisma, tx } = makeService()
    prisma.salaryComponent.findMany.mockResolvedValue(baseComponents as never)
    prisma.salaryComponent.findFirst.mockResolvedValue(null as never)
    prisma.payrollAdjustment.findFirst.mockResolvedValue(null as never)

    tx.payroll.findMany.mockResolvedValue([
      {
        id: "pay_locked",
        name: "Bảng lương FT 12/2026",
        status: PAYROLL_STATUS.PAID,
        payslips: [
          {
            employee: {
              id: "emp_1",
              positionId: "pos_1",
              employeeType: EmployeeType.FULL_TIME,
              workScheduleType: WorkScheduleType.FULL_TIME,
            },
          },
        ],
      },
    ] as never)

    await expect(
      service.createAdjustment(
        {
          code: "bonus_tet_2026",
          name: "Thưởng Tết",
          periodMonth: 12,
          periodYear: 2026,
          type: "ADDITION",
          isTaxable: true,
          formula: "baseSalary * 0.5",
          scopeType: PAYROLL_SCOPE_TYPE.ALL,
          reason: "Thưởng cuối năm",
        },
        "hr_1",
      ),
    ).rejects.toThrow("khóa sổ")
  })

  it("auto-syncs a taxable bonus into an existing DRAFT payroll, recalculates PIT, rolls up Header, and records AuditLog", async () => {
    const { service, prisma, tx } = makeService()
    prisma.salaryComponent.findMany.mockResolvedValue(baseComponents as never)
    prisma.salaryComponent.findFirst.mockResolvedValue(null as never)
    prisma.payrollAdjustment.findFirst.mockResolvedValue(null as never)

    // 1st call: assertNoLockedPayrollsAffected -> none locked
    // 2nd call: syncAdjustmentIntoDraftPayrolls -> 1 DRAFT payroll
    tx.payroll.findMany.mockResolvedValueOnce([] as never).mockResolvedValueOnce([
      {
        id: "pay_draft",
        name: "Bảng lương T12/2026",
        periodYear: 2026,
        periodMonth: 12,
        status: PAYROLL_STATUS.DRAFT,
        items: [
          {
            id: "item_base",
            source: "COMPONENT",
            code: "actualBaseSalary",
            formulaSnapshot: "baseSalary",
            overrideFormula: null,
            sortOrder: 10,
          },
          {
            id: "item_pit",
            source: "COMPONENT",
            code: "pit",
            formulaSnapshot: "MAX(0, (totalTaxableIncome - 11000000) * 0.1)",
            overrideFormula: null,
            sortOrder: 20,
          },
        ],
        payslips: [
          {
            id: "ps_1",
            employeeId: "emp_1",
            employee: {
              id: "emp_1",
              positionId: "pos_1",
              employeeType: EmployeeType.FULL_TIME,
              workScheduleType: WorkScheduleType.FULL_TIME,
            },
            details: [
              { id: "d_base", payrollItemId: "item_base", code: "actualBaseSalary" },
              { id: "d_pit", payrollItemId: "item_pit", code: "pit" },
            ],
          },
        ],
      },
    ] as never)

    tx.payrollAdjustment.create.mockResolvedValue({
      id: "adj_1",
      code: "bonus_kpi_2026",
      name: "Thưởng KPI",
      periodMonth: 12,
      periodYear: 2026,
      type: COMPONENT_TYPE.ADDITION,
      isTaxable: true,
      formula: "baseSalary * 0.1",
      scopeType: PAYROLL_SCOPE_TYPE.ALL,
      reason: "Đạt KPI quý 4",
      targets: [],
    } as never)

    const newItem = {
      id: "item_adj_1",
      source: "ADJUSTMENT",
      adjustmentId: "adj_1",
      code: "bonus_kpi_2026",
      formulaSnapshot: "baseSalary * 0.1",
      overrideFormula: null,
      sortOrder: 30,
    }
    tx.payrollItem.create.mockResolvedValue(newItem as never)
    tx.payrollItem.findMany.mockResolvedValue([
      {
        id: "item_base",
        source: "COMPONENT",
        code: "actualBaseSalary",
        formulaSnapshot: "baseSalary",
        overrideFormula: null,
      },
      {
        id: "item_pit",
        source: "COMPONENT",
        code: "pit",
        formulaSnapshot: "MAX(0, (totalTaxableIncome - 11000000) * 0.1)",
        overrideFormula: null,
      },
      newItem,
    ] as never)

    tx.payslip.findUniqueOrThrow.mockResolvedValue({
      id: "ps_1",
      employeeId: "emp_1",
      systemContextSnapshot: { baseSalary: 20_000_000 },
      details: [
        {
          id: "d_base",
          payrollItemId: "item_base",
          adjustmentId: null,
          code: "actualBaseSalary",
          type: COMPONENT_TYPE.ADDITION,
          isTaxable: true,
          formulaUsed: "baseSalary",
          overrideFormula: null,
        },
        {
          id: "d_pit",
          payrollItemId: "item_pit",
          adjustmentId: null,
          code: "pit",
          type: COMPONENT_TYPE.DEDUCTION,
          isTaxable: false,
          formulaUsed: "MAX(0, (totalTaxableIncome - 11000000) * 0.1)",
          overrideFormula: null,
        },
        {
          id: "d_adj",
          payrollItemId: "item_adj_1",
          adjustmentId: "adj_1",
          code: "bonus_kpi_2026",
          type: COMPONENT_TYPE.ADDITION,
          isTaxable: true,
          formulaUsed: "baseSalary * 0.1",
          overrideFormula: null,
        },
      ],
    } as never)

    tx.salaryAdvance.findMany.mockResolvedValue([] as never)
    tx.payslip.aggregate.mockResolvedValue({
      _count: { id: 1 },
      _sum: {
        totalAdditions: 22_000_000,
        totalDeductions: 1_100_000,
        netSalary: 20_900_000,
        totalAdvanceDeducted: 0,
        takeHomePay: 20_900_000,
      },
    } as never)

    const result = await service.createAdjustment(
      {
        code: "bonus_kpi_2026",
        name: "Thưởng KPI",
        periodMonth: 12,
        periodYear: 2026,
        type: "ADDITION",
        isTaxable: true,
        formula: "baseSalary * 0.1",
        scopeType: PAYROLL_SCOPE_TYPE.ALL,
        reason: "Đạt KPI quý 4",
      },
      "hr_1",
    )

    expect(result.syncedPayrollIds).toEqual(["pay_draft"])
    // Base 20M + Taxable Bonus 2M = 22M taxable -> PIT = (22M - 11M) * 0.1 = 1.1M -> Net = 20.9M
    expect(tx.payslip.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "ps_1" },
        data: expect.objectContaining({
          totalAdditions: 22_000_000,
          totalTaxableIncome: 22_000_000,
          totalDeductions: 1_100_000,
          netSalary: 20_900_000,
        }),
      }),
    )
    expect(tx.payrollAuditLog.create).toHaveBeenCalledTimes(1)
  })
})
