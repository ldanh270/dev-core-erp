import { EMPLOYEE_STATUS } from "@/configs/entities/employee.config.ts"
import { PAYROLL_APPROVAL_PERMISSIONS } from "@/configs/entities/payroll.config.ts"
import { IPayrollRepository, IUpdatePayrollStatusDTO } from "@/types/payroll.types.ts"

import { Payroll, PayrollStatus, Prisma, PrismaClient } from "@prisma/client"

import { BaseRepository } from "./base.repository.ts"

/**
 * Prisma-backed repository for payroll runs, payslip generation records, and period queries.
 *
 * @pattern Repository
 * @layer Repository
 */
export class PrismaPayrollRepository extends BaseRepository implements IPayrollRepository {
  constructor(prisma: PrismaClient) {
    super(prisma)
  }

  async findByPeriod(month: number, year: number, name: string): Promise<Payroll | null> {
    return this.prisma.payroll.findFirst({
      where: {
        periodMonth: month,
        periodYear: year,
        name,
        deletedAt: null,
      },
    })
  }

  async findById(id: string): Promise<Payroll | null> {
    return this.prisma.payroll.findFirst({
      where: { id, deletedAt: null },
    })
  }

  /**
   * Finds active employees authorized to read and approve payroll, including administrators.
   */
  async findApproverIds(): Promise<string[]> {
    const active = { isActive: true, deletedAt: null } as const
    const permissionChecks = Object.values(PAYROLL_APPROVAL_PERMISSIONS).map(
      (code): Prisma.EmployeeWhereInput => ({
        employeeRoles: {
          some: {
            role: {
              ...active,
              permissions: { some: { permission: { code, ...active } } },
            },
          },
        },
      }),
    )
    const approvers = await this.prisma.employee.findMany({
      where: {
        status: EMPLOYEE_STATUS.ACTIVE,
        deletedAt: null,
        AND: permissionChecks,
      },
      select: { id: true },
    })
    return approvers.map(({ id }) => id)
  }

  async findAll(filter: {
    status?: PayrollStatus
    year?: number
    month?: number
  }): Promise<Payroll[]> {
    const where: Prisma.PayrollWhereInput = { deletedAt: null }
    if (filter.status) where.status = filter.status
    if (filter.year) where.periodYear = filter.year
    if (filter.month) where.periodMonth = filter.month

    return this.prisma.payroll.findMany({
      where,
      orderBy: [{ periodYear: "desc" }, { periodMonth: "desc" }, { createdAt: "desc" }],
    })
  }

  async updateStatus(id: string, data: IUpdatePayrollStatusDTO): Promise<Payroll> {
    return this.prisma.payroll.update({
      where: { id },
      data: {
        status: data.status,
        ...(data.approvedById !== undefined ? { approvedById: data.approvedById } : {}),
        ...(data.approvedAt !== undefined ? { approvedAt: data.approvedAt } : {}),
        ...(data.paidAt !== undefined ? { paidAt: data.paidAt } : {}),
        ...(data.rejectReason !== undefined ? { rejectReason: data.rejectReason } : {}),
        version: { increment: 1 },
      },
    })
  }
}
