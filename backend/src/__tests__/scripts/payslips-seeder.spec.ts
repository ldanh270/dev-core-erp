import { ATTENDANCE_STATUS } from "@/configs/entities/attendance.config.ts"
import { prisma } from "@/libs/database.ts"
import { PayslipsSeeder } from "@/scripts/seeders/payroll-demo-payslips.seeder.ts"
import { createEmptyContext } from "@/scripts/seeders/seed-context.ts"

jest.mock("@/libs/database.ts", () => ({
  prisma: {
    salaryVariable: { findMany: jest.fn() },
    payroll: { findUnique: jest.fn(), update: jest.fn() },
    employeeSalaryConfig: { findMany: jest.fn() },
    attendanceRecord: { findMany: jest.fn() },
    payslip: { upsert: jest.fn() },
  },
}))

it("uses actual attendance for an ordinary employee and skips employees without records", async () => {
  const db = jest.mocked(prisma)
  db.salaryVariable.findMany.mockResolvedValue([])
  db.payroll.findUnique.mockResolvedValue({
    id: "payroll",
    periodYear: 2026,
    periodMonth: 6,
  } as never)
  db.employeeSalaryConfig.findMany.mockResolvedValue([
    {
      id: "config-1",
      employeeId: "one",
      baseSalary: 2200,
      template: {
        components: [
          {
            overrideFormula: null,
            component: {
              id: "base",
              name: "Base",
              type: "addition",
              formula: "baseSalary * actualWorkingDays / workingDays",
            },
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
      }),
    }),
  )
  expect(db.payroll.update).toHaveBeenCalledWith({
    where: { id: "payroll" },
    data: { totalAmount: 200 },
  })
  expect(db.attendanceRecord.findMany).toHaveBeenCalledWith(
    expect.objectContaining({
      where: {
        employeeId: "one",
        date: { gte: new Date("2026-06-01T00:00:00Z"), lt: new Date("2026-07-01T00:00:00Z") },
      },
    }),
  )
})
