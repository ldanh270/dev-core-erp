import { prisma } from "@/libs/database.ts"
import { getDemoScheduleDays } from "@/scripts/seeders/payroll-demo-employment.util.ts"
import { PAYROLL_DEMO } from "@/scripts/seeders/payroll-demo.config.ts"
import { ISeedContext, createEmptyContext } from "@/scripts/seeders/seed-context.ts"
import { ISeeder } from "@/scripts/seeders/seeder.interface.ts"
import { registry } from "@/scripts/seeders/seeder.registry.ts"

/** Database seeder responsible for populating shift schedules reference and demo records. */
export class ShiftSchedulesSeeder implements ISeeder {
  readonly name = "ShiftSchedules"
  readonly order = 4

  async run(context: ISeedContext): Promise<Partial<ISeedContext>> {
    console.log("  Seeding shift schedules...")

    const adminId = context.adminId
    const employees = context.employees
    const workingShiftIds = context.workingShiftIds

    if (!adminId || employees.length === 0 || workingShiftIds.length === 0) {
      throw new Error("Missing required context (admin, employees, or working shifts).")
    }

    const shiftScheduleMap: Record<string, string> = {}

    // Create a schedule for each employee, assigning them to the "Morning Shift" (index 0) mostly
    const now = new Date()
    const recentStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 2, 1))
    const validFrom = context.isFreshSeed
      ? new Date(Math.min(recentStart.getTime(), PAYROLL_DEMO.ATTENDANCE_START.getTime()))
      : recentStart
    const employeeDates = await prisma.employee.findMany({
      where: { id: { in: employees.map((employee) => employee.id) } },
      select: { id: true, startDate: true },
    })
    const startsByEmployee = new Map(
      employeeDates.map((employee) => [employee.id, employee.startDate]),
    )

    const schedules = []
    for (let index = 0; index < employees.length; index++) {
      const emp = employees[index]
      const primaryShiftId = workingShiftIds[index % Math.min(2, workingShiftIds.length)]

      const schedule = await prisma.shiftSchedule.create({
        data: {
          employeeId: emp.id,
          validFrom: new Date(
            Math.max(validFrom.getTime(), startsByEmployee.get(emp.id)?.getTime() ?? 0),
          ),
          createdById: adminId,
          days: {
            create: getDemoScheduleDays(primaryShiftId, workingShiftIds[2], !!context.isFreshSeed),
          },
        },
      })

      shiftScheduleMap[emp.id] = schedule.id
      schedules.push(schedule)
    }

    console.log(`  Seeded ${schedules.length} shift schedules.`)

    return { shiftScheduleMap }
  }
}

registry.register(new ShiftSchedulesSeeder())

if (import.meta.main) {
  const seeder = new ShiftSchedulesSeeder()

  // Provide mock context for standalone execution
  const admin = await prisma.employee.findFirst({ where: { username: "admin" } })
  const emps = await prisma.employee.findMany({
    take: 10,
    select: { id: true, position: true, username: true },
  })
  const shifts = await prisma.workingShift.findMany({ take: 2 })

  const ctx = createEmptyContext()
  if (admin) ctx.adminId = admin.id
  ctx.employees = emps
  ctx.workingShiftIds = shifts.map((s) => s.id)

  await seeder.run(ctx)
  await prisma.$disconnect()
}
