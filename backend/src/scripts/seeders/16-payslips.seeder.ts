import { prisma } from "@/libs/database.ts"
import { PayslipsSeeder } from "@/scripts/seeders/payroll-demo-payslips.seeder.ts"
import { createEmptyContext } from "@/scripts/seeders/seed-context.ts"
import { registry } from "@/scripts/seeders/seeder.registry.ts"

export { PayslipsSeeder }

registry.register(new PayslipsSeeder())

if (import.meta.main) {
  const seeder = new PayslipsSeeder()
  const ctx = createEmptyContext()
  ctx.employees = await prisma.employee.findMany({
    select: { id: true, position: true, username: true },
  })
  ctx.payrollIds = (await prisma.payroll.findMany()).map((payroll) => payroll.id)
  await seeder.run(ctx)
  await prisma.$disconnect()
}
