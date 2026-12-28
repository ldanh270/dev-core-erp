import { ATTENDANCE_STATUS } from "@/configs/entities/attendance.config.ts"
import {
  COMPONENT_SOURCE,
  COMPONENT_TYPE,
  COMPONENT_VALUE_TYPE,
} from "@/configs/entities/payroll.config.ts"
import { prisma } from "@/libs/database.ts"
import { PayslipsSeeder } from "@/scripts/seeders/payroll-demo-payslips.seeder.ts"
import { createEmptyContext } from "@/scripts/seeders/seed-context.ts"

jest.mock("@/libs/database.ts", () => ({
  prisma: {
    salaryComponent: { findMany: jest.fn() },
    payroll: { findUnique: jest.fn(), update: jest.fn() },
    payrollItem: { upsert: jest.fn() },
    employeeSalaryConfig: { findMany: jest.fn() },
    attendanceRecord: { findMany: jest.fn() },
    payslip: { upsert: jest.fn() },
  },
}))

it("uses unified HyperFormula components, creates PayrollItem snapshot columns, and rolls up Payroll header totals", async () => {
  const db = jest.mocked(prisma)
  const baseComp = {
    id: "base",
    code: "actualBaseSalary",
    name: "Base",
    type: COMPONENT_TYPE.ADDITION,
    source: COMPONENT_SOURCE.FORMULA,
    valueType: COMPONENT_VALUE_TYPE.CURRENCY,
    isTaxable: true,
    formula: "baseSalary * actualWorkingDays / standardWorkingDays",
  }
  const stdDaysComp = {
    id: "std_days",
    code: "standardWorkingDays",
    name: "Standard Working Days",
    type: COMPONENT_TYPE.INFO,
    source: COMPONENT_SOURCE.CONSTANT,
    valueType: COMPONENT_VALUE_TYPE.NUMBER,
    isTaxable: false,
    formula: "22",
  }

  db.salaryComponent.findMany.mockResolvedValue([stdDaysComp, baseComp] as never)
  db.payroll.findUnique.mockResolvedValue({
    id: "payroll",
    periodYear: 2026,
    periodMonth: 6,
  } as never)
  db.payrollItem.upsert.mockResolvedValue({ id: "item_base", code: "actualBaseSalary" } as never)
  db.employeeSalaryConfig.findMany.mockResolvedValue([
    {
      id: "config-1",
      employeeId: "one",
      baseSalary: 2200,
      template: {
        components: [
          {
            sortOrder: 10,
            displayName: null,
            overrideFormula: null,
            component: baseComp,
          },
        ],
      },
    },
    { id: "config-2", employeeId: "two", baseSalary: 2200, template: { components: [] } },
  ] as never)
  db.attendanceRecord.findMany
    .mockResolvedValueOnce([
      {
        status: ATTENDANCE_STATUS.ON_TIME,
        realShift: null,
        totalWorkMinutes: 480,
        overtimeMinutes: 0,
        lateMinutes: 0,
        earlyLeaveMinutes: 0,
      },
      {
        status: ATTENDANCE_STATUS.EARLY_LEAVE,
        realShift: null,
        totalWorkMinutes: 460,
        overtimeMinutes: 0,
        lateMinutes: 0,
        earlyLeaveMinutes: 20,
      },
      {
        status: ATTENDANCE_STATUS.ABSENT,
        realShift: null,
        totalWorkMinutes: 0,
        overtimeMinutes: 0,
        lateMinutes: 0,
        earlyLeaveMinutes: 0,
      },
    ] as never)
    .mockResolvedValueOnce([])

  const context = createEmptyContext()
  context.payrollIds = ["payroll"]
  context.employees = [
    { id: "one", username: "ordinary", position: null },
    { id: "two", username: "no-attendance", position: null },
  ]

  await new PayslipsSeeder().run(context)

  expect(db.payrollItem.upsert).toHaveBeenCalledTimes(1)
  expect(db.payslip.upsert).toHaveBeenCalledTimes(1)
  expect(db.payslip.upsert).toHaveBeenCalledWith(
    expect.objectContaining({
      create: expect.objectContaining({
        employeeId: "one",
        workingDays: 2,
        absentDays: 1,
        overtimeMinutes: 0,
        totalAdditions: 200,
        netSalary: 200,
        takeHomePay: 200,
      }),
    }),
  )
  expect(db.payroll.update).toHaveBeenCalledWith({
    where: { id: "payroll" },
    data: {
      employeeCount: 1,
      totalAdditions: 200,
      totalDeductions: 0,
      totalNet: 200,
      totalAdvanceDeducted: 0,
      totalTakeHome: 200,
      totalAmount: 200,
    },
  })
})
