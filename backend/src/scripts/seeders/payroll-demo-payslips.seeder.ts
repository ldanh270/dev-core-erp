import { PAYROLL_ITEM_SOURCE } from "@/configs/entities/payroll.config.ts"
import { prisma } from "@/libs/database.ts"
import {
  createPayrollDemoPayslipValues,
  payrollDemoSalaryConfigInclude,
  summarizePayrollDemoAttendance,
} from "@/scripts/seeders/payroll-demo-payslip.util.ts"
import { ISeedContext } from "@/scripts/seeders/seed-context.ts"
import { ISeeder } from "@/scripts/seeders/seeder.interface.ts"

/** Database seeder responsible for populating payslips reference and demo records. */
export class PayslipsSeeder implements ISeeder {
  readonly name = "Payslips"
  readonly order = 16

  async run(context: ISeedContext): Promise<Partial<ISeedContext>> {
    console.log("  Seeding payslips (with PayrollItem snapshot columns & Header rollup)...")
    if (context.employees.length === 0 || context.payrollIds.length === 0)
      throw new Error("Missing required context (employees or payrolls).")

    const activeComponents = await prisma.salaryComponent.findMany({
      where: { isActive: true, deletedAt: null },
    })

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

      // Collect union PayrollItems across all eligible templates
      const unionColumns = new Map<
        string,
        {
          componentId: string
          code: string
          name: string
          type: (typeof activeComponents)[number]["type"]
          valueType: (typeof activeComponents)[number]["valueType"]
          isTaxable: boolean
          formulaSnapshot: string
          sortOrder: number
        }
      >()
      for (const config of configsByEmployee.values()) {
        for (const tc of config.template.components) {
          if (!unionColumns.has(tc.component.code)) {
            unionColumns.set(tc.component.code, {
              componentId: tc.component.id,
              code: tc.component.code,
              name: tc.displayName ?? tc.component.name,
              type: tc.component.type,
              valueType: tc.component.valueType,
              isTaxable: tc.component.isTaxable,
              formulaSnapshot: tc.overrideFormula ?? tc.component.formula,
              sortOrder: tc.sortOrder,
            })
          }
        }
      }

      // Upsert PayrollItem snapshot columns for this payroll
      const payrollItemIdByCode = new Map<string, string>()
      for (const col of unionColumns.values()) {
        const item = await prisma.payrollItem.upsert({
          where: { payrollId_code: { payrollId: payroll.id, code: col.code } },
          update: {
            name: col.name,
            type: col.type,
            valueType: col.valueType,
            isTaxable: col.isTaxable,
            formulaSnapshot: col.formulaSnapshot,
            sortOrder: col.sortOrder,
          },
          create: {
            payrollId: payroll.id,
            source: PAYROLL_ITEM_SOURCE.COMPONENT,
            componentId: col.componentId,
            code: col.code,
            name: col.name,
            type: col.type,
            valueType: col.valueType,
            isTaxable: col.isTaxable,
            formulaSnapshot: col.formulaSnapshot,
            sortOrder: col.sortOrder,
          },
        })
        payrollItemIdByCode.set(col.code, item.id)
      }

      let sumAdditions = 0
      let sumDeductions = 0
      let sumNet = 0
      let sumAdvance = 0
      let sumTakeHome = 0
      let employeeCount = 0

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

        const values = createPayrollDemoPayslipValues(config, attendance, activeComponents)
        const detailsPayload = values.details
          .map((d) => {
            const payrollItemId = payrollItemIdByCode.get(d.code)
            if (!payrollItemId) return null
            return {
              payrollItemId,
              componentId: d.componentId,
              code: d.code,
              name: d.name,
              type: d.type,
              isTaxable: d.isTaxable,
              formulaUsed: d.formulaUsed,
              value: d.value,
            }
          })
          .filter((d): d is NonNullable<typeof d> => d !== null)

        await prisma.payslip.upsert({
          where: { payrollId_employeeId: { payrollId: payroll.id, employeeId: employee.id } },
          update: {
            salaryConfigId: config.id,
            totalAdditions: values.totalAdditions,
            totalTaxableIncome: values.totalTaxableIncome,
            totalDeductions: values.totalDeductions,
            netSalary: values.netSalary,
            totalAdvanceDeducted: values.totalAdvanceDeducted,
            takeHomePay: values.takeHomePay,
            workingDays: values.workingDays,
            absentDays: values.absentDays,
            overtimeMinutes: values.overtimeMinutes,
            systemContextSnapshot: values.systemContextSnapshot,
            details: { deleteMany: {}, create: detailsPayload },
          },
          create: {
            payrollId: payroll.id,
            employeeId: employee.id,
            salaryConfigId: config.id,
            totalAdditions: values.totalAdditions,
            totalTaxableIncome: values.totalTaxableIncome,
            totalDeductions: values.totalDeductions,
            netSalary: values.netSalary,
            totalAdvanceDeducted: values.totalAdvanceDeducted,
            takeHomePay: values.takeHomePay,
            workingDays: values.workingDays,
            absentDays: values.absentDays,
            overtimeMinutes: values.overtimeMinutes,
            systemContextSnapshot: values.systemContextSnapshot,
            details: { create: detailsPayload },
          },
        })

        sumAdditions += values.totalAdditions
        sumDeductions += values.totalDeductions
        sumNet += values.netSalary
        sumAdvance += values.totalAdvanceDeducted
        sumTakeHome += values.takeHomePay
        employeeCount += 1
        totalPayslipsSeeded += 1
      }

      await prisma.payroll.update({
        where: { id: payroll.id },
        data: {
          employeeCount,
          totalAdditions: sumAdditions,
          totalDeductions: sumDeductions,
          totalNet: sumNet,
          totalAdvanceDeducted: sumAdvance,
          totalTakeHome: sumTakeHome,
          totalAmount: sumTakeHome,
        },
      })
    }

    console.log(`  Seeded ${totalPayslipsSeeded} payslips.`)
    return {}
  }
}
