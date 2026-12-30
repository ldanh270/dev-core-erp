import { PART_TIME_PROJECT_PAY_COMPONENT } from "@/configs/entities/payroll.config.ts"
import { prisma } from "@/libs/database.ts"
import { ISeedContext, createEmptyContext } from "@/scripts/seeders/seed-context.ts"
import { ISeeder } from "@/scripts/seeders/seeder.interface.ts"
import { registry } from "@/scripts/seeders/seeder.registry.ts"

import { WorkScheduleType } from "@prisma/client"

const FULL_TIME_TEMPLATE_CODES = [
  "actualBaseSalary",
  "mealAllowance",
  "transportAllowance",
  "overtimePay",
  "bhxh",
  "bhyt",
  "bhtn",
  "pit",
  "lateEarlyPenalty",
] as const

const PART_TIME_TEMPLATE_CODES = [PART_TIME_PROJECT_PAY_COMPONENT.CODE] as const

/** Database seeder responsible for populating payslip templates reference and demo records. */
export class PayslipTemplatesSeeder implements ISeeder {
  readonly name = "PayslipTemplates"
  readonly order = 6

  async run(context: ISeedContext): Promise<Partial<ISeedContext>> {
    console.log("  Seeding payslip templates (Full-Time & Part-Time defaults)...")

    const adminId = context.adminId
    if (!adminId) {
      throw new Error("Missing required context (admin).")
    }

    const allComponents = await prisma.salaryComponent.findMany({
      where: { isActive: true, deletedAt: null },
      select: { id: true, code: true },
    })
    const componentIdByCode = new Map(allComponents.map((c) => [c.code, c.id] as const))

    const standardFullTime = await prisma.payslipTemplate.upsert({
      where: { name: "Standard Full-Time" },
      update: {
        description: "Mẫu phiếu lương chuẩn cho nhân viên Full-time (có BHXH, Thuế TNCN lũy tiến)",
        defaultForSchedule: WorkScheduleType.FULL_TIME,
        isDefault: true,
        isActive: true,
        deletedAt: null,
      },
      create: {
        name: "Standard Full-Time",
        description: "Mẫu phiếu lương chuẩn cho nhân viên Full-time (có BHXH, Thuế TNCN lũy tiến)",
        defaultForSchedule: WorkScheduleType.FULL_TIME,
        isDefault: true,
        createdById: adminId,
      },
    })

    const standardPartTime = await prisma.payslipTemplate.upsert({
      where: { name: "Standard Part-Time" },
      update: {
        description: "Mẫu phiếu lương chuẩn cho nhân viên Part-time tính theo giờ dự án đã duyệt",
        defaultForSchedule: WorkScheduleType.PART_TIME,
        isDefault: true,
        isActive: true,
        deletedAt: null,
      },
      create: {
        name: "Standard Part-Time",
        description: "Mẫu phiếu lương chuẩn cho nhân viên Part-time tính theo giờ dự án đã duyệt",
        defaultForSchedule: WorkScheduleType.PART_TIME,
        isDefault: true,
        createdById: adminId,
      },
    })

    const linkComponents = async (templateId: string, codes: readonly string[]) => {
      const validLinks = codes
        .map((code, idx) => ({
          componentId: componentIdByCode.get(code),
          sortOrder: (idx + 1) * 10,
        }))
        .filter((item): item is { componentId: string; sortOrder: number } =>
          Boolean(item.componentId),
        )

      await prisma.$transaction([
        prisma.payslipTemplateComponent.deleteMany({ where: { templateId } }),
        prisma.payslipTemplateComponent.createMany({
          data: validLinks.map(({ componentId, sortOrder }) => ({
            templateId,
            componentId,
            sortOrder,
          })),
        }),
      ])
    }

    await linkComponents(standardFullTime.id, FULL_TIME_TEMPLATE_CODES)
    await linkComponents(standardPartTime.id, PART_TIME_TEMPLATE_CODES)

    console.log("  Seeded 2 default payslip templates (Standard Full-Time, Standard Part-Time).")

    return {
      payslipTemplateIds: [standardFullTime.id, standardPartTime.id],
    }
  }
}

registry.register(new PayslipTemplatesSeeder())

if (import.meta.main) {
  const seeder = new PayslipTemplatesSeeder()
  const admin = await prisma.employee.findFirst({ where: { username: "admin" } })
  const ctx = createEmptyContext()
  if (admin) ctx.adminId = admin.id
  await seeder.run(ctx)
  await prisma.$disconnect()
}
