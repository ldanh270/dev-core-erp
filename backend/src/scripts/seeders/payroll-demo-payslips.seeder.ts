import { prisma } from "@/libs/database.ts"
import {
  createPayrollDemoPayslipValues,
  payrollDemoSalaryConfigInclude,
  summarizePayrollDemoAttendance,
} from "@/scripts/seeders/payroll-demo-payslip.util.ts"
import { SeedContext } from "@/scripts/seeders/seed-context.ts"
import { ISeeder } from "@/scripts/seeders/seeder.interface.ts"

export class PayslipsSeeder implements ISeeder {
  readonly name = "Payslips"
  readonly order = 16

  async run(context: SeedContext): Promise<Partial<SeedContext>> {
    console.log("  Seeding payslips...")
    if (context.employees.length === 0 || context.payrollIds.length === 0)
      throw new Error("Missing required context (employees or payrolls).")

    const variables = Object.fromEntries(
      (await prisma.salaryVariable.findMany({ where: { isActive: true } })).map((variable) => [
        variable.code,
        Number(variable.value),
      ]),
    )
    let totalPayslipsSeeded = 0

    for (const payrollId of context.payrollIds) {
      const payroll = await prisma.payroll.findUnique({ where: { id: payrollId } })
      if (!payroll) continue

      const periodStart = new Date(Date.UTC(payroll.periodYear, payroll.periodMonth - 1, 1))
      const nextPeriodStart = new Date(Date.UTC(payroll.periodYear, payroll.periodMonth, 1))
      const configs = await prisma.employeeSalaryConfig.findMany({
        where: {
          employeeId: { in: context.employees.map((employee) => employee.id) },
          effectiveFrom: { lte: periodStart },
          OR: [{ effectiveTo: null }, { effectiveTo: { gte: periodStart } }],
        },
        include: payrollDemoSalaryConfigInclude,
        orderBy: { effectiveFrom: "desc" },
      })
      const configsByEmployee = new Map<string, (typeof configs)[number]>()
      configs.forEach((config) => {
        if (!configsByEmployee.has(config.employeeId))
          configsByEmployee.set(config.employeeId, config)
      })

      let payrollTotal = 0
      for (const employee of context.employees) {
        const config = configsByEmployee.get(employee.id)
        if (!config) continue

        const attendance = summarizePayrollDemoAttendance(
          await prisma.attendanceRecord.findMany({
            where: { employeeId: employee.id, date: { gte: periodStart, lt: nextPeriodStart } },
            include: { realShift: true, employeeShift: { include: { shift: true } } },
          }),
        )
        if (!attendance) continue
        const values = createPayrollDemoPayslipValues(config, attendance, variables)
        payrollTotal += values.netSalary

        await prisma.payslip.upsert({
          where: { payrollId_employeeId: { payrollId: payroll.id, employeeId: employee.id } },
          update: {
            salaryConfigId: config.id,
            totalAdditions: values.totalAdditions,
            totalDeductions: values.totalDeductions,
            netSalary: values.netSalary,
            workingDays: values.workingDays,
            absentDays: values.absentDays,
            overtimeMinutes: values.overtimeMinutes,
            details: { deleteMany: {}, create: values.details },
          },
          create: {
            payrollId: payroll.id,
            employeeId: employee.id,
            salaryConfigId: config.id,
            totalAdditions: values.totalAdditions,
            totalDeductions: values.totalDeductions,
            netSalary: values.netSalary,
            workingDays: values.workingDays,
            absentDays: values.absentDays,
            overtimeMinutes: values.overtimeMinutes,
            details: { create: values.details },
          },
        })
        totalPayslipsSeeded += 1
      }
      await prisma.payroll.update({
        where: { id: payroll.id },
        data: { totalAmount: payrollTotal },
      })
    }

    console.log(`  Seeded ${totalPayslipsSeeded} payslips.`)
    return {}
  }
}
