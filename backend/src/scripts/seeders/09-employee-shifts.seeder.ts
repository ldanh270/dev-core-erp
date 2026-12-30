import { EMPLOYEE_SHIFT_STATUS } from "@/configs/entities/attendance.config.ts"
import { prisma } from "@/libs/database.ts"
import { getSeedEmployeeShiftDates } from "@/scripts/seeders/employee-shift-seed-dates.util.ts"
import { ISeedContext, createEmptyContext } from "@/scripts/seeders/seed-context.ts"
import { ISeeder } from "@/scripts/seeders/seeder.interface.ts"
import { registry } from "@/scripts/seeders/seeder.registry.ts"
import { getAttendanceDateOnly } from "@/utils/attendance/attendance-time-zone.util.ts"

const DEMO_SUNDAY_SHIFT_DATE = new Date("2026-08-02T00:00:00.000Z")
const DEMO_SUNDAY = 0
const DEMO_REFERENCE_WORKDAY = 1

/** Database seeder responsible for populating employee shifts reference and demo records. */
export class EmployeeShiftsSeeder implements ISeeder {
  readonly name = "EmployeeShifts"
  readonly order = 9

  async run(context: ISeedContext): Promise<Partial<ISeedContext>> {
    console.log("  Seeding employee shifts...")

    const adminId = context.adminId
    const employees = context.employees
    const shiftScheduleMap = context.shiftScheduleMap

    if (!adminId || employees.length === 0 || Object.keys(shiftScheduleMap).length === 0) {
      throw new Error("Missing required context (admin, employees, or shift schedules).")
    }

    const employeeShiftIds: string[] = []

    const now = new Date()
    const today = getAttendanceDateOnly(now)
    const dates = getSeedEmployeeShiftDates(now)

    // Fetch schedule days to know which shifts to assign on which days
    const schedules = await prisma.shiftSchedule.findMany({
      where: { id: { in: Object.values(shiftScheduleMap) } },
      include: { days: true },
    })

    const schedulesById = schedules.reduce<Record<string, (typeof schedules)[number]>>(
      (acc, sch) => {
        acc[sch.id] = sch
        return acc
      },
      {},
    )

    const shiftsToCreate = []

    for (const emp of employees) {
      const scheduleId = shiftScheduleMap[emp.id]
      if (!scheduleId) continue

      const schedule = schedulesById[scheduleId]
      if (!schedule) continue

      const dayMap = schedule.days.reduce<Record<number, string | null>>((acc, day) => {
        acc[day.dayOfWeek] = day.shiftId
        return acc
      }, {})

      // Store date-only UTC values for the Vietnamese calendar dates.
      for (const date of dates) {
        const dayOfWeek = date.getUTCDay()

        const shiftId = dayMap[dayOfWeek]
        if (shiftId) {
          // They have a shift on this day
          shiftsToCreate.push({
            employeeId: emp.id,
            shiftId,
            assignedDate: date,
            scheduleId,
            status: EMPLOYEE_SHIFT_STATUS.SCHEDULED,
            createdById: adminId,
          })
        }
      }
    }

    const adminEmployee = employees.find((employee) => employee.username === "admin")
    const adminScheduleId = adminEmployee ? shiftScheduleMap[adminEmployee.id] : null
    const adminSchedule = adminScheduleId ? schedulesById[adminScheduleId] : null
    const adminDemoShiftId =
      adminSchedule?.days.find(
        (day: { dayOfWeek: number }) => day.dayOfWeek === DEMO_REFERENCE_WORKDAY,
      )?.shiftId ??
      adminSchedule?.days.find((day: { dayOfWeek: number }) => day.dayOfWeek !== DEMO_SUNDAY)
        ?.shiftId

    if (adminEmployee && adminScheduleId && adminDemoShiftId && DEMO_SUNDAY_SHIFT_DATE <= today) {
      shiftsToCreate.push({
        employeeId: adminEmployee.id,
        shiftId: adminDemoShiftId,
        assignedDate: DEMO_SUNDAY_SHIFT_DATE,
        scheduleId: adminScheduleId,
        status: EMPLOYEE_SHIFT_STATUS.SCHEDULED,
        createdById: adminId,
      })
    }

    // Insert in chunks if too large, but for 15 employees * ~20 days = 300 records, single transaction is fine
    const result = await prisma.employeeShift.createMany({
      data: shiftsToCreate,
      skipDuplicates: true,
    })

    console.log(`  Seeded ${result.count} new employee shifts.`)

    const allShifts = await prisma.employeeShift.findMany({
      where: { employeeId: { in: employees.map((e) => e.id) } },
      select: { id: true },
    })

    return {
      employeeShiftIds: allShifts.map((s) => s.id),
    }
  }
}

registry.register(new EmployeeShiftsSeeder())

if (import.meta.main) {
  const seeder = new EmployeeShiftsSeeder()
  // Mock context
  const admin = await prisma.employee.findFirst({ where: { username: "admin" } })
  const emps = await prisma.employee.findMany({
    select: { id: true, position: true, username: true },
  })
  const schedules = await prisma.shiftSchedule.findMany()

  const ctx = createEmptyContext()
  if (admin) ctx.adminId = admin.id
  ctx.employees = emps
  schedules.forEach((s) => (ctx.shiftScheduleMap[s.employeeId] = s.id))

  await seeder.run(ctx)
  await prisma.$disconnect()
}
