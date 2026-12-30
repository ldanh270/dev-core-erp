import { prisma } from "@/libs/database.ts"
import { PAYROLL_DEMO } from "@/scripts/seeders/payroll-demo.config.ts"
import { ISeedContext, createEmptyContext } from "@/scripts/seeders/seed-context.ts"
import { ISeeder } from "@/scripts/seeders/seeder.interface.ts"
import { registry } from "@/scripts/seeders/seeder.registry.ts"

import { faker } from "@faker-js/faker"
import { WorkScheduleType } from "@prisma/client"

/** Database seeder responsible for populating salary configs reference and demo records. */
export class SalaryConfigsSeeder implements ISeeder {
  readonly name = "SalaryConfigs"
  readonly order = 10

  async run(context: ISeedContext): Promise<Partial<ISeedContext>> {
    console.log("  Seeding salary configs...")

    const adminId = context.adminId
    const employees = context.employees
    const payslipTemplateIds = context.payslipTemplateIds

    if (!adminId || employees.length === 0 || payslipTemplateIds.length === 0) {
      throw new Error("Missing required context (admin, employees, or payslip templates).")
    }

    const templates = await prisma.payslipTemplate.findMany({
      where: { isActive: true, deletedAt: null },
    })
    const ftTemplate =
      templates.find((t) => t.defaultForSchedule === WorkScheduleType.FULL_TIME) ?? templates[0]
    const ptTemplate =
      templates.find((t) => t.defaultForSchedule === WorkScheduleType.PART_TIME) ?? ftTemplate

    const fullEmployees = await prisma.employee.findMany({
      where: { id: { in: employees.map((e) => e.id) } },
      select: { id: true, position: true, username: true, workScheduleType: true },
    })

    const salaryConfigMap: Record<string, string> = {}

    for (const emp of fullEmployees) {
      const isPartTime = emp.workScheduleType === WorkScheduleType.PART_TIME
      const templateId = isPartTime ? ptTemplate.id : ftTemplate.id

      let baseSalary = isPartTime ? 0 : 10_000_000
      if (!isPartTime) {
        if (emp.username === "admin" || emp.username === "general_manager") baseSalary = 40_000_000
        else if (emp.username === "hr_manager") baseSalary = 30_000_000
        else if (emp.position === "Team Leader" || emp.username === "team_leader")
          baseSalary = 25_000_000
        baseSalary += faker.number.int({ min: 0, max: 10 }) * 1_000_000
      }

      const config = await prisma.employeeSalaryConfig.create({
        data: {
          employeeId: emp.id,
          templateId,
          baseSalary,
          effectiveFrom: PAYROLL_DEMO.EMPLOYMENT_START,
          note: "Seeded initial config",
          createdById: adminId,
        },
      })

      salaryConfigMap[emp.id] = config.id
    }

    console.log(`  Seeded ${Object.keys(salaryConfigMap).length} salary configs.`)

    return { salaryConfigMap }
  }
}

registry.register(new SalaryConfigsSeeder())

if (import.meta.main) {
  const seeder = new SalaryConfigsSeeder()
  const admin = await prisma.employee.findFirst({ where: { username: "admin" } })
  const emps = await prisma.employee.findMany({
    select: { id: true, position: true, username: true },
  })
  const templates = await prisma.payslipTemplate.findMany()

  const ctx = createEmptyContext()
  if (admin) ctx.adminId = admin.id
  ctx.employees = emps
  ctx.payslipTemplateIds = templates.map((t) => t.id)

  await seeder.run(ctx)
  await prisma.$disconnect()
}
