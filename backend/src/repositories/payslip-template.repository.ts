import {
  ICreatePayslipTemplateDTO,
  IPayslipTemplateRepository,
  IUpdatePayslipTemplateDTO,
  PayslipTemplateWithComponents,
} from "@/types/payroll.types.ts"

import {
  EmployeeType,
  PayslipTemplate,
  Prisma,
  PrismaClient,
  WorkScheduleType,
} from "@prisma/client"

import { BaseRepository } from "./base.repository.ts"

const TEMPLATE_INCLUDE = {
  createdBy: { select: { fullName: true } },
  components: {
    include: { component: true },
    orderBy: { sortOrder: "asc" as const },
  },
} satisfies Prisma.PayslipTemplateInclude

/**
 * Prisma-backed repository managing payslip templates, ordered component bindings,
 * and default template lookup by employee/schedule type.
 *
 * @pattern Repository
 * @layer Repository
 */
export class PrismaPayslipTemplateRepository
  extends BaseRepository
  implements IPayslipTemplateRepository
{
  constructor(prisma: PrismaClient) {
    super(prisma)
  }

  async findAll(filter: { isActive?: boolean }): Promise<PayslipTemplateWithComponents[]> {
    return this.prisma.payslipTemplate.findMany({
      where: { ...filter, deletedAt: null },
      include: TEMPLATE_INCLUDE,
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    })
  }

  async findById(id: string): Promise<PayslipTemplateWithComponents | null> {
    return this.prisma.payslipTemplate.findFirst({
      where: { id, deletedAt: null },
      include: TEMPLATE_INCLUDE,
    })
  }

  async findDefaultForEmployee(filter: {
    employeeType?: EmployeeType
    workScheduleType?: WorkScheduleType
  }): Promise<PayslipTemplateWithComponents | null> {
    const candidates = await this.prisma.payslipTemplate.findMany({
      where: { isActive: true, deletedAt: null },
      include: TEMPLATE_INCLUDE,
      orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
    })

    if (candidates.length === 0) return null

    // Highest specificity: matches both employeeType & workScheduleType
    if (filter.employeeType && filter.workScheduleType) {
      const exact = candidates.find(
        (t) =>
          t.defaultForType === filter.employeeType &&
          t.defaultForSchedule === filter.workScheduleType,
      )
      if (exact) return exact
    }

    if (filter.workScheduleType) {
      const bySchedule = candidates.find((t) => t.defaultForSchedule === filter.workScheduleType)
      if (bySchedule) return bySchedule
    }

    if (filter.employeeType) {
      const byType = candidates.find((t) => t.defaultForType === filter.employeeType)
      if (byType) return byType
    }

    return candidates.find((t) => t.isDefault) ?? candidates[0]
  }

  async create(data: ICreatePayslipTemplateDTO, createdById: string): Promise<PayslipTemplate> {
    return this.prisma.payslipTemplate.create({
      data: {
        name: data.name,
        description: data.description,
        defaultForType: data.defaultForType ?? null,
        defaultForSchedule: data.defaultForSchedule ?? null,
        isDefault: data.isDefault ?? false,
        createdById,
        components: {
          create: data.components.map((c, idx) => ({
            componentId: c.componentId,
            displayName: c.displayName ?? null,
            overrideFormula: c.overrideFormula ?? null,
            sortOrder: c.sortOrder ?? (idx + 1) * 10,
          })),
        },
      },
    })
  }

  async update(id: string, data: IUpdatePayslipTemplateDTO): Promise<PayslipTemplate> {
    return this.prisma.$transaction(async (tx) => {
      if (data.components) {
        await tx.payslipTemplateComponent.deleteMany({
          where: { templateId: id },
        })

        if (data.components.length > 0) {
          await tx.payslipTemplateComponent.createMany({
            data: data.components.map((c, idx) => ({
              templateId: id,
              componentId: c.componentId,
              displayName: c.displayName ?? null,
              overrideFormula: c.overrideFormula ?? null,
              sortOrder: c.sortOrder ?? (idx + 1) * 10,
            })),
          })
        }
      }

      return tx.payslipTemplate.update({
        where: { id },
        data: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.description !== undefined ? { description: data.description } : {}),
          ...(data.defaultForType !== undefined ? { defaultForType: data.defaultForType } : {}),
          ...(data.defaultForSchedule !== undefined
            ? { defaultForSchedule: data.defaultForSchedule }
            : {}),
          ...(data.isDefault !== undefined ? { isDefault: data.isDefault } : {}),
          ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
        },
      })
    })
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.payslipTemplate.update({
      where: { id },
      data: { isActive: false, deletedAt: new Date() },
    })
  }
}
