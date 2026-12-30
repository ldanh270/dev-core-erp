import { HOLIDAY_SCOPE } from "@/configs/entities/attendance.config.ts"
import { prisma } from "@/libs/database.ts"
import { ISeedContext, createEmptyContext } from "@/scripts/seeders/seed-context.ts"
import { ISeeder } from "@/scripts/seeders/seeder.interface.ts"
import { registry } from "@/scripts/seeders/seeder.registry.ts"

import { HolidayType } from "@prisma/client"

/** Database seeder responsible for populating holiday calendars reference and demo records. */
export class HolidayCalendarsSeeder implements ISeeder {
  readonly name = "HolidayCalendars"
  readonly order = 3

  async run(context: ISeedContext): Promise<Partial<ISeedContext>> {
    console.log("  Seeding holiday calendars...")

    const adminId = context.adminId
    if (!adminId) throw new Error("Admin ID is missing in context.")

    const currentYear = new Date().getFullYear()

    const holidaysToCreate = [
      // Tet holidays
      {
        date: new Date(`${currentYear}-01-01`),
        name: "New Year",
        type: HolidayType.NATIONAL,
        createdById: adminId,
      },
      {
        date: new Date(`${currentYear}-02-10`),
        name: "Lunar New Year Eve",
        type: HolidayType.NATIONAL,
        createdById: adminId,
      },
      {
        date: new Date(`${currentYear}-02-11`),
        name: "Lunar New Year Day 1",
        type: HolidayType.NATIONAL,
        createdById: adminId,
      },
      {
        date: new Date(`${currentYear}-02-12`),
        name: "Lunar New Year Day 2",
        type: HolidayType.NATIONAL,
        createdById: adminId,
      },
      {
        date: new Date(`${currentYear}-02-13`),
        name: "Lunar New Year Day 3",
        type: HolidayType.NATIONAL,
        createdById: adminId,
      },
      // Other holidays
      {
        date: new Date(`${currentYear}-04-30`),
        name: "Reunification Day",
        type: HolidayType.NATIONAL,
        createdById: adminId,
      },
      {
        date: new Date(`${currentYear}-05-01`),
        name: "Labor Day",
        type: HolidayType.NATIONAL,
        createdById: adminId,
      },
      {
        date: new Date(`${currentYear}-09-02`),
        name: "National Day",
        type: HolidayType.NATIONAL,
        createdById: adminId,
      },
      // Company specific
      {
        date: new Date(`${currentYear}-08-15`),
        name: "Company Anniversary",
        type: HolidayType.COMPANY,
        createdById: adminId,
      },
    ]

    const createdHolidays = await prisma.$transaction(
      async (tx) => {
        const results = []
        for (const data of holidaysToCreate) {
          // Date is no longer globally unique, so seed only the company-wide row for that date.
          const existing = await tx.holidayCalendar.findFirst({
            where: { date: data.date, scope: HOLIDAY_SCOPE.ALL },
          })
          if (existing) {
            results.push(
              await tx.holidayCalendar.update({
                where: { id: existing.id },
                data: { name: data.name, type: data.type },
              }),
            )
          } else {
            results.push(
              await tx.holidayCalendar.create({
                data: { ...data, scope: HOLIDAY_SCOPE.ALL },
              }),
            )
          }
        }
        return results
      },
      { timeout: 120000 },
    )

    console.log(`  Seeded ${createdHolidays.length} holidays.`)
    return {}
  }
}

registry.register(new HolidayCalendarsSeeder())

if (import.meta.main) {
  const seeder = new HolidayCalendarsSeeder()
  const admin = await prisma.employee.findFirst({ where: { username: "admin" } })
  const ctx = createEmptyContext()
  if (admin) ctx.adminId = admin.id
  await seeder.run(ctx)
  await prisma.$disconnect()
}
