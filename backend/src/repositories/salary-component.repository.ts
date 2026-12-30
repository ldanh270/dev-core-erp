import {
  COMPONENT_SOURCE,
  COMPONENT_TYPE,
  COMPONENT_VALUE_TYPE,
} from "@/configs/entities/payroll.config.ts"
import {
  ICreateSalaryComponentDTO,
  ISalaryComponentFilter,
  ISalaryComponentRepository,
  IUpdateSalaryComponentDTO,
} from "@/types/payroll.types.ts"

import { Prisma, PrismaClient, SalaryComponent } from "@prisma/client"

import { BaseRepository } from "./base.repository.ts"

/**
 * Prisma-backed repository for salary component catalog queries, usage counting, and soft deletion.
 *
 * @pattern Repository
 * @layer Repository
 */
export class PrismaSalaryComponentRepository
  extends BaseRepository
  implements ISalaryComponentRepository
{
  constructor(prisma: PrismaClient) {
    super(prisma)
  }

  async findAll(filter: ISalaryComponentFilter): Promise<SalaryComponent[]> {
    const where: Prisma.SalaryComponentWhereInput = { deletedAt: null }
    if (filter.type) where.type = filter.type
    if (filter.source) where.source = filter.source
    if (filter.isActive !== undefined) where.isActive = filter.isActive

    return this.prisma.salaryComponent.findMany({
      where,
      orderBy: [{ source: "asc" }, { type: "asc" }, { createdAt: "desc" }],
    })
  }

  async findById(id: string): Promise<SalaryComponent | null> {
    return this.prisma.salaryComponent.findFirst({
      where: { id, deletedAt: null },
    })
  }

  async findByCode(code: string): Promise<SalaryComponent | null> {
    return this.prisma.salaryComponent.findFirst({
      where: { code, deletedAt: null },
    })
  }

  async findActiveAll(): Promise<SalaryComponent[]> {
    return this.prisma.salaryComponent.findMany({
      where: { isActive: true, deletedAt: null },
      orderBy: [{ source: "asc" }, { code: "asc" }],
    })
  }

  async create(
    data: ICreateSalaryComponentDTO & { code: string; createdById: string },
  ): Promise<SalaryComponent> {
    return this.prisma.salaryComponent.create({
      data: {
        code: data.code,
        name: data.name,
        type: data.type,
        source: data.source ?? COMPONENT_SOURCE.FORMULA,
        valueType: data.valueType ?? COMPONENT_VALUE_TYPE.CURRENCY,
        formula: data.formula,
        isTaxable: data.isTaxable ?? data.type === COMPONENT_TYPE.ADDITION,
        isSystem: false,
        description: data.description,
        createdById: data.createdById,
      },
    })
  }

  async update(id: string, data: IUpdateSalaryComponentDTO): Promise<SalaryComponent> {
    return this.prisma.salaryComponent.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.type !== undefined ? { type: data.type } : {}),
        ...(data.source !== undefined ? { source: data.source } : {}),
        ...(data.valueType !== undefined ? { valueType: data.valueType } : {}),
        ...(data.formula !== undefined ? { formula: data.formula } : {}),
        ...(data.isTaxable !== undefined ? { isTaxable: data.isTaxable } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    })
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.salaryComponent.update({
      where: { id },
      data: { isActive: false, deletedAt: new Date() },
    })
  }

  async countUsages(componentId: string): Promise<{
    templateUsages: number
    payrollItemUsages: number
    payslipUsages: number
  }> {
    const [templateUsages, payrollItemUsages, payslipUsages] = await Promise.all([
      this.prisma.payslipTemplateComponent.count({ where: { componentId } }),
      this.prisma.payrollItem.count({ where: { componentId } }),
      this.prisma.payslipDetail.count({ where: { componentId } }),
    ])
    return { templateUsages, payrollItemUsages, payslipUsages }
  }
}
