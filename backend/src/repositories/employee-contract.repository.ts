import {
  CONTRACT_STATUS,
  IContractStatus,
  IContractType,
} from "@/configs/entities/employee-contract.config.ts"
import { SORT_ORDER } from "@/configs/system/db.config.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  ContractStatus,
  ContractType,
  IContractListQuery,
  IContractStatusStats,
  ICreateContractDto,
  IEmployeeContract,
  IPaginatedContracts,
  ITerminateContractDto,
  IUpdateContractDto,
} from "@/types/employee-contract.types.ts"
import { AppError } from "@/utils/error.util.ts"

import { Prisma, PrismaClient } from "@prisma/client"

/**
 * Repository interface for Employee Contract data access.
 */
export interface IEmployeeContractRepository {
  findById(id: string): Promise<IEmployeeContract | null>
  findByEmployeeId(employeeId: string, includeInactive?: boolean): Promise<IEmployeeContract[]>
  findActiveByEmployeeId(employeeId: string): Promise<IEmployeeContract | null>
  findExpiring(days: number): Promise<IEmployeeContract[]>
  list(query: IContractListQuery): Promise<IPaginatedContracts>
  create(data: ICreateContractDto, createdById: string): Promise<IEmployeeContract>
  update(
    id: string,
    data: IUpdateContractDto,
    updatedById: string,
  ): Promise<IEmployeeContract | null>
  terminate(id: string, data: ITerminateContractDto): Promise<IEmployeeContract | null>
  renew(id: string, newData: ICreateContractDto, createdById: string): Promise<IEmployeeContract>
  softDelete(id: string): Promise<boolean>
}

/**
 * Prisma implementation of IEmployeeContractRepository.
 */
export class PrismaEmployeeContractRepository implements IEmployeeContractRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private mapToDomain(contract: Prisma.EmployeeContractGetPayload<object>): IEmployeeContract {
    return {
      id: contract.id,
      employeeId: contract.employeeId,
      contractType: contract.contractType as ContractType,
      contractNumber: contract.contractNumber,
      title: contract.title,
      signedDate: contract.signedDate?.toISOString() ?? null,
      startDate: contract.startDate.toISOString(),
      endDate: contract.endDate?.toISOString() ?? null,
      trialEndDate: contract.trialEndDate?.toISOString() ?? null,
      salary: Number(contract.salary),
      currency: contract.currency,
      allowances: (contract.allowances ?? []) as unknown as IEmployeeContract["allowances"],
      attachments: contract.attachments ?? [],
      status: contract.status as ContractStatus,
      terminationReason: contract.terminationReason,
      terminationDate: contract.terminationDate?.toISOString() ?? null,
      probationSalary: contract.probationSalary ? Number(contract.probationSalary) : null,
      probationSalaryRate: contract.probationSalaryRate
        ? Number(contract.probationSalaryRate)
        : null,
      createdById: contract.createdById,
      updatedById: contract.updatedById,
      note: contract.note,
      renewedFromId: contract.renewedFromId,
      createdAt: contract.createdAt.toISOString(),
      updatedAt: contract.updatedAt.toISOString(),
    }
  }

  async findById(id: string): Promise<IEmployeeContract | null> {
    const contract = await this.prisma.employeeContract.findFirst({
      where: { id, deletedAt: null },
    })
    return contract ? this.mapToDomain(contract) : null
  }

  async findByEmployeeId(
    employeeId: string,
    includeInactive = false,
  ): Promise<IEmployeeContract[]> {
    const contracts = await this.prisma.employeeContract.findMany({
      where: {
        employeeId,
        deletedAt: null,
        ...(includeInactive
          ? {}
          : { status: { notIn: [CONTRACT_STATUS.EXPIRED, CONTRACT_STATUS.TERMINATED] } }),
      },
      orderBy: { startDate: SORT_ORDER.DESC },
    })
    return contracts.map((c) => this.mapToDomain(c))
  }

  async findActiveByEmployeeId(employeeId: string): Promise<IEmployeeContract | null> {
    const contract = await this.prisma.employeeContract.findFirst({
      where: {
        employeeId,
        deletedAt: null,
        status: { in: [CONTRACT_STATUS.ACTIVE, CONTRACT_STATUS.PENDING_SIGNATURE] },
      },
      orderBy: { startDate: SORT_ORDER.DESC },
    })
    return contract ? this.mapToDomain(contract) : null
  }

  async findExpiring(days: number): Promise<IEmployeeContract[]> {
    const now = new Date()
    const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000)

    const contracts = await this.prisma.employeeContract.findMany({
      where: {
        deletedAt: null,
        status: CONTRACT_STATUS.ACTIVE,
        endDate: {
          not: null,
          gte: now,
          lte: future,
        },
      },
      orderBy: { endDate: SORT_ORDER.ASC },
    })
    return contracts.map((c) => this.mapToDomain(c))
  }

  async list(query: IContractListQuery): Promise<IPaginatedContracts> {
    const { employeeId, status, type, search, page = 1, limit = 50 } = query
    const skip = (page - 1) * limit

    const statsWhere: Prisma.EmployeeContractWhereInput = { deletedAt: null }
    if (employeeId) statsWhere.employeeId = employeeId
    if (type) statsWhere.contractType = type

    const where: Prisma.EmployeeContractWhereInput = { ...statsWhere }
    if (status) where.status = status
    if (search) {
      where.OR = [
        { contractNumber: { contains: search, mode: "insensitive" } },
        { title: { contains: search, mode: "insensitive" } },
      ]
    }

    const [data, total, groupedCounts] = await this.prisma.$transaction([
      this.prisma.employeeContract.findMany({
        where,
        orderBy: { createdAt: SORT_ORDER.DESC },
        skip,
        take: limit,
      }),
      this.prisma.employeeContract.count({ where }),
      this.prisma.employeeContract.groupBy({
        by: ["status"],
        where: statsWhere,
        _count: { _all: true },
        orderBy: { status: SORT_ORDER.ASC },
      }),
    ])

    const stats: IContractStatusStats = {
      total: 0,
      [CONTRACT_STATUS.DRAFT]: 0,
      [CONTRACT_STATUS.PENDING_SIGNATURE]: 0,
      [CONTRACT_STATUS.ACTIVE]: 0,
      [CONTRACT_STATUS.EXPIRED]: 0,
      [CONTRACT_STATUS.TERMINATED]: 0,
      [CONTRACT_STATUS.RENEWED]: 0,
    }

    for (const row of groupedCounts) {
      const count = typeof row._count === "object" && row._count ? (row._count._all ?? 0) : 0
      stats.total += count
      switch (row.status) {
        case CONTRACT_STATUS.DRAFT:
          stats.DRAFT = count
          break
        case CONTRACT_STATUS.PENDING_SIGNATURE:
          stats.PENDING_SIGNATURE = count
          break
        case CONTRACT_STATUS.ACTIVE:
          stats.ACTIVE = count
          break
        case CONTRACT_STATUS.EXPIRED:
          stats.EXPIRED = count
          break
        case CONTRACT_STATUS.TERMINATED:
          stats.TERMINATED = count
          break
        case CONTRACT_STATUS.RENEWED:
          stats.RENEWED = count
          break
      }
    }

    return {
      data: data.map((c) => this.mapToDomain(c)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      stats,
    }
  }

  async create(data: ICreateContractDto, createdById: string): Promise<IEmployeeContract> {
    const contract = await this.prisma.employeeContract.create({
      data: {
        employeeId: data.employeeId,
        contractType: data.contractType as IContractType,
        contractNumber: data.contractNumber,
        title: data.title,
        signedDate: data.signedDate ? new Date(data.signedDate) : null,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        trialEndDate: data.trialEndDate ? new Date(data.trialEndDate) : null,
        salary: data.salary,
        currency: data.currency || "VND",
        allowances: (data.allowances || []) as unknown as Prisma.InputJsonValue,
        attachments: data.attachments || [],
        probationSalary: data.probationSalary,
        probationSalaryRate: data.probationSalaryRate,
        note: data.note,
        createdById,
      },
    })
    return this.mapToDomain(contract)
  }

  async update(
    id: string,
    data: IUpdateContractDto,
    updatedById: string,
  ): Promise<IEmployeeContract | null> {
    const existing = await this.prisma.employeeContract.findFirst({
      where: { id, deletedAt: null },
      select: { id: true },
    })
    if (!existing) return null

    const updateData: Prisma.EmployeeContractUpdateInput = {
      updatedBy: { connect: { id: updatedById } },
      note: data.note,
    }

    if (data.contractType) updateData.contractType = data.contractType as IContractType
    if (data.contractNumber) updateData.contractNumber = data.contractNumber
    if (data.title !== undefined) updateData.title = data.title
    if (data.signedDate !== undefined)
      updateData.signedDate = data.signedDate ? new Date(data.signedDate) : null
    if (data.startDate) updateData.startDate = new Date(data.startDate)
    if (data.endDate !== undefined)
      updateData.endDate = data.endDate ? new Date(data.endDate) : null
    if (data.trialEndDate !== undefined)
      updateData.trialEndDate = data.trialEndDate ? new Date(data.trialEndDate) : null
    if (data.salary !== undefined) updateData.salary = data.salary
    if (data.currency) updateData.currency = data.currency
    if (data.allowances !== undefined)
      updateData.allowances = data.allowances as unknown as Prisma.InputJsonValue
    if (data.attachments !== undefined) updateData.attachments = data.attachments
    if (data.probationSalary !== undefined) updateData.probationSalary = data.probationSalary
    if (data.probationSalaryRate !== undefined)
      updateData.probationSalaryRate = data.probationSalaryRate
    if (data.status) updateData.status = data.status

    const contract = await this.prisma.employeeContract.update({
      where: { id },
      data: updateData,
    })
    return this.mapToDomain(contract)
  }

  async terminate(id: string, data: ITerminateContractDto): Promise<IEmployeeContract | null> {
    const existing = await this.prisma.employeeContract.findFirst({
      where: { id, deletedAt: null },
      select: { id: true },
    })
    if (!existing) return null

    const contract = await this.prisma.employeeContract.update({
      where: { id },
      data: {
        status: CONTRACT_STATUS.TERMINATED,
        terminationReason: data.terminationReason,
        terminationDate: data.terminationDate ? new Date(data.terminationDate) : new Date(),
      },
    })
    return this.mapToDomain(contract)
  }

  async renew(
    _id: string,
    newData: ICreateContractDto,
    createdById: string,
  ): Promise<IEmployeeContract> {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.employeeContract.findFirst({
        where: { id: _id, deletedAt: null },
        select: { id: true },
      })
      if (!existing) {
        throw new AppError("Contract not found", HttpStatusCode.NOT_FOUND, ErrorLayer.REPOSITORY)
      }

      // Mark old as renewed
      await tx.employeeContract.update({
        where: { id: _id },
        data: { status: CONTRACT_STATUS.RENEWED },
      })

      // Create new contract
      const newContract = await tx.employeeContract.create({
        data: {
          employeeId: newData.employeeId,
          contractType: newData.contractType as IContractType,
          contractNumber: newData.contractNumber,
          title: newData.title,
          signedDate: newData.signedDate ? new Date(newData.signedDate) : null,
          startDate: new Date(newData.startDate),
          endDate: newData.endDate ? new Date(newData.endDate) : null,
          trialEndDate: newData.trialEndDate ? new Date(newData.trialEndDate) : null,
          salary: newData.salary,
          currency: newData.currency || "VND",
          allowances: (newData.allowances || []) as unknown as Prisma.InputJsonValue,
          attachments: newData.attachments || [],
          probationSalary: newData.probationSalary,
          probationSalaryRate: newData.probationSalaryRate,
          note: newData.note,
          renewedFromId: _id,
          createdById,
        },
      })

      return this.mapToDomain(newContract)
    })
  }

  async softDelete(id: string): Promise<boolean> {
    const existing = await this.prisma.employeeContract.findFirst({
      where: { id, deletedAt: null },
      select: { id: true },
    })
    if (!existing) return false

    await this.prisma.employeeContract.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    })
    return true
  }
}
