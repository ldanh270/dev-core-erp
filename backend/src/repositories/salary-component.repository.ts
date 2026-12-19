import {
  ICreateSalaryComponentDTO,
  ISalaryComponentRepository,
  IUpdateSalaryComponentDTO,
} from "@/types/payroll.types.ts"

import { ComponentType, PrismaClient, SalaryComponent } from "@prisma/client"

import { BaseRepository } from "./base.repository.ts"

export class PrismaSalaryComponentRepository
  extends BaseRepository
  implements ISalaryComponentRepository
{
  constructor(prisma: PrismaClient) {
    super(prisma)
  }

  async findAll(filter: { type?: ComponentType; isActive?: boolean }): Promise<SalaryComponent[]> {
    return this.prisma.salaryComponent.findMany({
      where: filter,
      orderBy: { createdAt: "desc" },
    })
  }

  async findById(id: string): Promise<SalaryComponent | null> {
    return this.prisma.salaryComponent.findUnique({
      where: { id },
    })
  }

  async create(
    data: ICreateSalaryComponentDTO & { createdById: string },
  ): Promise<SalaryComponent> {
    return this.prisma.salaryComponent.create({
      data: {
        ...(data.code ? { code: data.code } : {}),
        name: data.name,
        type: data.type,
        ...(data.valueType ? { valueType: data.valueType } : {}),
        formula: data.formula,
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
        ...(data.valueType !== undefined ? { valueType: data.valueType } : {}),
        ...(data.formula !== undefined ? { formula: data.formula } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    })
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.salaryComponent.delete({
      where: { id },
    })
  }

  /** Counts template and payslip references preventing deletion of a salary component. */
  async countUsages(
    componentId: string,
  ): Promise<{ templateUsages: number; payslipUsages: number }> {
    const [templateUsages, payslipUsages] = await Promise.all([
      this.prisma.payslipTemplateComponent.count({ where: { componentId } }),
      this.prisma.payslipDetail.count({ where: { componentId } }),
    ])
    return { templateUsages, payslipUsages }
  }

  /** Returns active global salary variables used during formula validation. */
  async findActiveVariables(): Promise<Array<{ code: string; value: unknown }>> {
    return this.prisma.salaryVariable.findMany({
      where: { isActive: true },
      select: { code: true, value: true },
    })
  }
}
