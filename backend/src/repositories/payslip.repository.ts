import { IPayslipRepository, PayslipWithDetails } from "@/types/payroll.types.ts"

import { Payslip, PrismaClient } from "@prisma/client"

import { BaseRepository } from "./base.repository.ts"

/**
 * Prisma-backed repository providing read/write access to generated employee payslips,
 * item details, and advance deduction snapshots.
 *
 * @pattern Repository
 * @layer Repository
 */
export class PrismaPayslipRepository extends BaseRepository implements IPayslipRepository {
  constructor(prisma: PrismaClient) {
    super(prisma)
  }

  async findByPayroll(payrollId: string): Promise<PayslipWithDetails[]> {
    return this.prisma.payslip.findMany({
      where: { payrollId },
      include: {
        details: {
          orderBy: { payrollItem: { sortOrder: "asc" } },
        },
        advanceDeductions: {
          include: {
            advance: {
              select: {
                id: true,
                reason: true,
                source: true,
                amount: true,
                remainingAmount: true,
                status: true,
              },
            },
          },
        },
        salaryConfig: {
          select: {
            id: true,
            baseSalary: true,
            template: { select: { id: true, name: true } },
          },
        },
        employee: {
          select: {
            id: true,
            fullName: true,
            employeeCode: true,
            email: true,
            position: true,
            employeeType: true,
            workScheduleType: true,
          },
        },
      },
      orderBy: { employee: { fullName: "asc" } },
    }) as unknown as Promise<PayslipWithDetails[]>
  }

  async findByEmployee(employeeId: string): Promise<Payslip[]> {
    return this.prisma.payslip.findMany({
      where: {
        employeeId,
        payroll: { deletedAt: null },
      },
      include: {
        details: {
          orderBy: { payrollItem: { sortOrder: "asc" } },
        },
        advanceDeductions: {
          include: {
            advance: {
              select: {
                id: true,
                reason: true,
                source: true,
                amount: true,
                remainingAmount: true,
                status: true,
              },
            },
          },
        },
        payroll: true,
      },
      orderBy: [{ payroll: { periodYear: "desc" } }, { payroll: { periodMonth: "desc" } }],
    }) as unknown as Promise<Payslip[]>
  }

  async findOne(payrollId: string, employeeId: string): Promise<PayslipWithDetails | null> {
    return this.prisma.payslip.findUnique({
      where: {
        payrollId_employeeId: {
          payrollId,
          employeeId,
        },
      },
      include: {
        details: {
          orderBy: { payrollItem: { sortOrder: "asc" } },
        },
        advanceDeductions: {
          include: {
            advance: {
              select: {
                id: true,
                reason: true,
                source: true,
                amount: true,
                remainingAmount: true,
                status: true,
              },
            },
          },
        },
        salaryConfig: {
          select: {
            id: true,
            baseSalary: true,
            template: { select: { id: true, name: true } },
          },
        },
        employee: {
          select: {
            id: true,
            fullName: true,
            employeeCode: true,
            email: true,
            position: true,
            employeeType: true,
            workScheduleType: true,
          },
        },
      },
    }) as unknown as Promise<PayslipWithDetails | null>
  }
}
