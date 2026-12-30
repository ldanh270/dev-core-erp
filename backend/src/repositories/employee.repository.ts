import { EMPLOYEE_CODE_CONFIG, EMPLOYEE_STATUS } from "@/configs/entities/employee.config.ts"
import { ADMIN_LOCKOUT_GUARD_PERMISSIONS } from "@/configs/entities/permission.config.ts"
import { SORT_ORDER } from "@/configs/system/db.config.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  EmployeeStatus,
  IAppRole,
  ICreateEmployeeDto,
  IEmployee,
  IEmployeeListQuery,
  IEmployeeRepository,
  IPaginatedEmployeesDto,
  IUpdateEmployeeDto,
} from "@/types"
import { AppError } from "@/utils/error.util.ts"

import { Prisma, AppRole as PrismaAppRole, PrismaClient } from "@prisma/client"

import { BaseRepository } from "./base.repository.ts"

const EMPLOYEE_ROLE_SELECT = {
  where: {
    role: {
      deletedAt: null,
      isActive: true,
    },
  },
  select: {
    role: {
      select: {
        id: true,
        name: true,
      },
    },
  },
} as const

const EMPLOYEE_DOMAIN_SELECT = {
  id: true,
  employeeCode: true,
  fullName: true,
  username: true,
  email: true,
  phone: true,
  position: true,
  positionId: true,
  managerId: true,
  manager: {
    select: {
      id: true,
      fullName: true,
      email: true,
    },
  },
  employeeType: true,
  workScheduleType: true,
  status: true,
  dateOfBirth: true,
  nationalId: true,
  address: true,
  startDate: true,
  endDate: true,
  avatarUrl: true,
  avatarId: true,
  createdAt: true,
  updatedAt: true,
  version: true,
  authorizationVersion: true,
  lockedUntil: true,
  employeeRoles: EMPLOYEE_ROLE_SELECT,
} as const

type EmployeeWithRoles = Prisma.EmployeeGetPayload<{
  select: typeof EMPLOYEE_DOMAIN_SELECT
}>

/** Whitelist client sort fields → Prisma orderBy; unknown keys fall back to createdAt. */
function buildEmployeeOrderBy(
  sortBy: string,
  sortOrder: string,
): Prisma.EmployeeOrderByWithRelationInput {
  const direction = sortOrder === SORT_ORDER.ASC ? SORT_ORDER.ASC : SORT_ORDER.DESC

  switch (sortBy) {
    case "id":
      return { id: direction }
    case "employeeCode":
      return { employeeCode: direction }
    case "fullName":
      return { fullName: direction }
    case "username":
      return { username: direction }
    case "email":
      return { email: direction }
    case "phone":
      return { phone: direction }
    case "dateOfBirth":
      return { dateOfBirth: direction }
    case "position":
      return { position: direction }
    case "employeeType":
      return { employeeType: direction }
    case "workScheduleType":
      return { workScheduleType: direction }
    case "status":
      return { status: direction }
    case "startDate":
      return { startDate: direction }
    case "endDate":
      return { endDate: direction }
    case "updatedAt":
      return { updatedAt: direction }
    default:
      return { createdAt: direction }
  }
}

/**
 * Repository implementation for managing Employee data in PostgreSQL using Prisma.
 * Implements the IEmployeeRepository contract and extends BaseRepository.
 */
export class PrismaEmployeeRepository extends BaseRepository implements IEmployeeRepository {
  /**
   * Initializes the repository with the PrismaClient.
   * @param prisma The PrismaClient instance.
   */
  constructor(prisma: PrismaClient) {
    super(prisma)
  }

  /**
   * Maps a database Prisma employee record to the application domain Employee type.
   * Ensures encapsulation and decouples database schemas from domain models.
   * @param employee The PrismaEmployee record from database.
   * @returns The mapped Employee domain object.
   * @protected
   */
  protected mapToDomain(employee: EmployeeWithRoles): IEmployee {
    const roles = employee.employeeRoles?.map((employeeRole) => employeeRole.role.name) ?? []

    return {
      id: employee.id,
      employeeCode: employee.employeeCode ?? null,
      fullName: employee.fullName,
      username: employee.username,
      email: employee.email,
      phone: employee.phone,
      position: employee.position,
      positionId: employee.positionId,
      managerId: employee.managerId ?? null,
      manager: employee.manager ?? null,
      employeeType: employee.employeeType,
      workScheduleType: employee.workScheduleType,
      status: employee.status,
      dateOfBirth: employee.dateOfBirth,
      nationalId: employee.nationalId,
      address: employee.address,
      startDate: employee.startDate,
      endDate: employee.endDate,
      role: roles[0] ?? null,
      roles,
      avatar:
        employee.avatarUrl || employee.avatarId
          ? { url: employee.avatarUrl, id: employee.avatarId }
          : null,
      createdAt: employee.createdAt,
      updatedAt: employee.updatedAt,
      version: employee.version,
      authorizationVersion: employee.authorizationVersion,
      lockedUntil: employee.lockedUntil,
    }
  }

  /**
   * Retrieves a paginated and filtered list of employees.
   * Excludes soft-deleted employees and defaults to excluding terminated employees unless specified.
   * @param query Filtering and pagination parameters.
   * @returns A paginated result containing employee data list and metadata.
   */
  async listEmployeesPaginated(query: IEmployeeListQuery): Promise<IPaginatedEmployeesDto> {
    const {
      page = 1,
      limit = 50,
      search,
      status,
      type: employeeType,
      workSchedule,
      roleId,
      sortBy = "createdAt",
      sortOrder = SORT_ORDER.DESC,
    } = query

    const skip = (page - 1) * limit
    const statsWhere: Prisma.EmployeeWhereInput = { deletedAt: null }

    // Apply role filter if provided
    if (roleId) {
      statsWhere.employeeRoles = {
        some: {
          roleId,
        },
      }
    }

    // Apply text search on full name, email, username, or employeeCode (case-insensitive)
    if (search) {
      statsWhere.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { username: { contains: search, mode: "insensitive" } },
        { employeeCode: { contains: search, mode: "insensitive" } },
      ]
    }

    // Apply status filter if it is a dropdown filter (active, inactive, on_leave)
    // If it is 'locked' or 'terminated', it is a tab filter, so do not apply to statsWhere
    const isDropdownStatus = status && status !== "locked" && status !== EMPLOYEE_STATUS.TERMINATED
    if (isDropdownStatus) {
      statsWhere.status = status as EmployeeStatus
    }

    const where: Prisma.EmployeeWhereInput = { ...statsWhere }

    // Apply status filter, default to excluding terminated employees for the list query where
    if (status === "locked") {
      const now = new Date()
      where.AND = [{ OR: [{ lockedUntil: { gt: now } }, { failedLoginCount: { gte: 5 } }] }]
    } else if (status) {
      where.status = status as EmployeeStatus
    } else {
      where.status = { not: EMPLOYEE_STATUS.TERMINATED }
    }

    // Apply optional type/schedule filters to the query 'where' only, not statsWhere
    if (employeeType) where.employeeType = employeeType
    if (workSchedule) where.workScheduleType = workSchedule // part-time tab filter

    // Define ordering criteria dynamically
    const orderBy = buildEmployeeOrderBy(sortBy, sortOrder)

    const now = new Date()

    // Perform concurrent data fetching and grouped stats
    const baseStatsWhere: Prisma.EmployeeWhereInput = { deletedAt: null }
    if (statsWhere.employeeRoles) baseStatsWhere.employeeRoles = statsWhere.employeeRoles
    if (statsWhere.OR) baseStatsWhere.OR = statsWhere.OR

    const [data, total, groupedStats, lockedCount] = await Promise.all([
      this.prisma.employee.findMany({
        where,
        orderBy,
        select: EMPLOYEE_DOMAIN_SELECT,
        skip: Number(skip),
        take: Number(limit),
      }),
      this.prisma.employee.count({ where }),
      this.prisma.employee.groupBy({
        by: ["status", "employeeType"],
        where: baseStatsWhere,
        _count: { _all: true },
      }),
      this.prisma.employee.count({
        where: {
          ...baseStatsWhere,
          status: { not: EMPLOYEE_STATUS.TERMINATED },
          AND: [{ OR: [{ lockedUntil: { gt: now } }, { failedLoginCount: { gte: 5 } }] }],
        },
      }),
    ])

    let fullTimeCount = 0
    let partTimeCount = 0
    let internCount = 0
    let contractorCount = 0
    let terminatedCount = 0
    let totalCount = 0

    for (const row of groupedStats) {
      const count = row._count._all
      if (row.status === EMPLOYEE_STATUS.TERMINATED) {
        terminatedCount += count
        continue
      }
      totalCount += count
      if (row.employeeType === "FULL_TIME") fullTimeCount += count
      else if (row.employeeType === "PART_TIME") partTimeCount += count
      else if (row.employeeType === "INTERN") internCount += count
      else if (row.employeeType === "CONTRACTOR") contractorCount += count
    }

    const stats = {
      total: totalCount,
      full_time: fullTimeCount,
      part_time: partTimeCount,
      intern: internCount,
      contractor: contractorCount,
      locked: lockedCount,
      terminated: terminatedCount,
    }

    return {
      data: data.map((employee) => this.mapToDomain(employee as EmployeeWithRoles)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      stats,
    }
  }

  /**
   * Finds an active employee by their unique ID.
   * Excludes soft-deleted records.
   * @param id The employee ID.
   * @returns The Employee domain object if found, otherwise null.
   */
  async findById(id: string): Promise<IEmployee | null> {
    const employee = await this.prisma.employee.findFirst({
      where: { id, deletedAt: null },
      select: EMPLOYEE_DOMAIN_SELECT,
    })
    if (!employee) return null
    return this.mapToDomain(employee)
  }

  /** Lightweight auth guard lookup — avoids role joins and non-status columns. */
  async findAuthStatusById(id: string): Promise<{ id: string; status: EmployeeStatus } | null> {
    return this.prisma.employee.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, status: true },
    })
  }

  /** Minimal active employee projection for payroll batch generation. */
  async listActiveForPayroll(): Promise<
    Array<Pick<IEmployee, "id" | "employeeType" | "workScheduleType">>
  > {
    return this.prisma.employee.findMany({
      where: { status: EMPLOYEE_STATUS.ACTIVE, deletedAt: null },
      select: {
        id: true,
        employeeType: true,
        workScheduleType: true,
      },
    })
  }

  /**
   * Computes the next sequential employee code (`Emp0001`, `Emp0002`, ...) from existing records.
   *
   * @param tx - Optional transaction client for atomic code allocation.
   * @returns Formatted next employee code string.
   */
  async getNextEmployeeCode(tx?: Prisma.TransactionClient): Promise<string> {
    const client = tx ?? this.prisma
    const rows = await client.$queryRaw<Array<{ max_num: number | null }>>`
      SELECT MAX((SUBSTRING("employeeCode" FROM '^Emp([0-9]+)$'))::int) AS max_num
      FROM "Employee"
      WHERE "employeeCode" ~ '^Emp[0-9]+$'
    `
    const nextNum = (Number(rows[0]?.max_num ?? 0) || 0) + 1
    return `${EMPLOYEE_CODE_CONFIG.PREFIX}${String(nextNum).padStart(EMPLOYEE_CODE_CONFIG.PAD_LENGTH, "0")}`
  }

  /**
   * Persists a new employee record in the database.
   * @param data DTO containing the initial employee details along with their password hash.
   * @returns The newly created Employee domain object.
   */
  async createEmployee(data: ICreateEmployeeDto & { passwordHash: string }): Promise<IEmployee> {
    const resolvedCode = data.employeeCode?.trim() || (await this.getNextEmployeeCode())
    const employee = await this.prisma.employee.create({
      data: {
        employeeCode: resolvedCode,
        fullName: data.fullName,
        email: data.email,
        username: data.username,
        passwordHash: data.passwordHash,
        phone: data.phone,
        position: data.position,
        positionId: data.positionId,
        managerId: data.managerId ?? null,
        employeeType: data.employeeType,
        workScheduleType: data.workScheduleType,
        status: data.status,
        dateOfBirth:
          data.dateOfBirth !== undefined
            ? data.dateOfBirth === null
              ? null
              : new Date(data.dateOfBirth)
            : undefined,
        nationalId: data.nationalId,
        address: data.address,
        startDate:
          data.startDate !== undefined
            ? data.startDate === null
              ? null
              : new Date(data.startDate)
            : undefined,
        employeeRoles: data.roleId
          ? {
              create: {
                roleId: data.roleId,
              },
            }
          : undefined,
      },
      select: EMPLOYEE_DOMAIN_SELECT,
    })
    return this.mapToDomain(employee)
  }

  /**
   * Updates an existing employee's details.
   * @param id The ID of the employee to update.
   * @param data DTO containing partial updates.
   * @returns The updated Employee domain object, or null if update fails.
   */
  async updateEmployee(
    id: string,
    data: Omit<IUpdateEmployeeDto, "password"> & { passwordHash?: string },
  ): Promise<IEmployee | null> {
    const updateData: Prisma.EmployeeUncheckedUpdateInput = {
      fullName: data.fullName,
      email: data.email,
      username: data.username,
      passwordHash: data.passwordHash,
      phone: data.phone,
      position: data.position,
      positionId: data.positionId,
      ...(data.employeeCode !== undefined ? { employeeCode: data.employeeCode } : {}),
      ...(data.managerId !== undefined ? { managerId: data.managerId } : {}),
      employeeType: data.employeeType,
      workScheduleType: data.workScheduleType,
      status: data.status,
      dateOfBirth:
        data.dateOfBirth !== undefined
          ? data.dateOfBirth === null
            ? null
            : new Date(data.dateOfBirth)
          : undefined,
      nationalId: data.nationalId,
      address: data.address,
      startDate:
        data.startDate !== undefined
          ? data.startDate === null
            ? null
            : new Date(data.startDate)
          : undefined,
      endDate:
        data.endDate !== undefined
          ? data.endDate === null
            ? null
            : new Date(data.endDate)
          : undefined,
    }

    const employee = await this.prisma.employee.update({
      where: { id },
      data: updateData,
      select: EMPLOYEE_DOMAIN_SELECT,
    })
    return this.mapToDomain(employee)
  }

  /**
   * Updates the status of an employee (e.g. active, inactive, on_leave).
   * @param id The ID of the employee.
   * @param status The new status value.
   * @returns The updated Employee domain object, or null if employee not found.
   */
  async updateStatus(id: string, status: EmployeeStatus): Promise<IEmployee | null> {
    const employee = await this.prisma.employee.update({
      where: { id },
      data: { status },
      select: EMPLOYEE_DOMAIN_SELECT,
    })
    return this.mapToDomain(employee)
  }

  /**
   * Performs a soft delete on an employee record.
   * Marks the employee's status as terminated and records the deletion timestamp.
   * Partial unique indexes on active records preserve original identifiers for audit.
   * @param id The ID of the employee to delete.
   * @returns A boolean representing whether the soft delete succeeded.
   */
  async deleteEmployee(id: string): Promise<boolean> {
    const record = await this.prisma.employee.findFirst({
      where: { id, deletedAt: null },
      select: { id: true },
    })
    if (!record) return false

    await this.prisma.employee.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: EMPLOYEE_STATUS.TERMINATED,
      },
    })
    return true
  }

  /**
   * Maps a Prisma role record to the application AppRole type.
   */
  private mapRoleToDomain(role: PrismaAppRole): IAppRole {
    return {
      id: role.id,
      name: role.name,
      description: role.description,
      isSystem: role.isSystem,
      isActive: role.isActive,
      isDefault: role.isDefault,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
      createdBy: role.createdBy,
      updatedBy: role.updatedBy,
      deletedAt: role.deletedAt,
    }
  }

  /**
   * Retrieves all active roles assigned to a specific employee.
   */
  async findRolesByEmployeeId(employeeId: string): Promise<IAppRole[]> {
    const employeeRoles = await this.prisma.employeeRole.findMany({
      where: {
        employeeId,
        role: {
          deletedAt: null,
        },
      },
      include: {
        role: true,
      },
    })
    return employeeRoles.map((er) => this.mapRoleToDomain(er.role))
  }

  /**
   * Assigns a role to an employee if assignment does not already exist.
   */
  async assignRole(
    employeeId: string,
    roleId: string,
    actorId?: string,
  ): Promise<{ success: boolean; created: boolean }> {
    const existing = await this.prisma.employeeRole.findUnique({
      where: {
        employeeId_roleId: {
          employeeId,
          roleId,
        },
      },
    })
    if (existing) {
      return { success: true, created: false }
    }
    await this.prisma.employeeRole.create({
      data: {
        employeeId,
        roleId,
        assignedBy: actorId,
      },
    })
    return { success: true, created: true }
  }

  /**
   * Revokes an existing role assignment from an employee.
   */
  async revokeRole(employeeId: string, roleId: string): Promise<boolean> {
    const existing = await this.prisma.employeeRole.findUnique({
      where: {
        employeeId_roleId: {
          employeeId,
          roleId,
        },
      },
    })
    if (!existing) {
      return false
    }
    await this.prisma.employeeRole.delete({
      where: {
        employeeId_roleId: {
          employeeId,
          roleId,
        },
      },
    })
    return true
  }

  /**
   * Replaces all role assignments for an employee using optimistic concurrency.
   */
  async updateRoles(
    employeeId: string,
    roleIds: string[],
    version: number,
    actorId?: string,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      // Acquire AdminStateLock row for update
      await tx.$executeRaw`
        INSERT INTO admin_state_lock (id) VALUES (1) ON CONFLICT (id) DO NOTHING
      `
      await tx.$executeRaw`
        SELECT id FROM admin_state_lock WHERE id = 1 FOR UPDATE
      `

      // Verify employee matching version concurrency
      const emp = await tx.employee.findFirst({
        where: { id: employeeId, version, deletedAt: null },
      })
      if (!emp) {
        throw new AppError(
          "CONCURRENT_MODIFICATION",
          HttpStatusCode.CONFLICT,
          ErrorLayer.REPOSITORY,
          "CONCURRENT_MODIFICATION",
        )
      }

      // Mutate mappings: Delete existing and insert new
      await tx.employeeRole.deleteMany({
        where: { employeeId },
      })

      if (roleIds.length > 0) {
        await tx.employeeRole.createMany({
          data: roleIds.map((roleId) => ({
            employeeId,
            roleId,
            assignedBy: actorId,
          })),
        })
      }

      // Increment employee version
      await tx.employee.update({
        where: { id: employeeId },
        data: {
          version: { increment: 1 },
        },
      })

      // Count active governance keyholders (employees holding all ADMIN_LOCKOUT_GUARD_PERMISSIONS)
      const adminCount = await this.countActiveAdmins(tx)

      if (adminCount === 0) {
        throw new AppError(
          "CANNOT_REMOVE_LAST_ADMIN",
          HttpStatusCode.CONFLICT,
          ErrorLayer.REPOSITORY,
        )
      }
    })
  }

  /**
   * Counts active employees holding all governance lockout-guard permissions
   * (`role.permission.update`, `employee.role.update`, `security.update`).
   */
  async countActiveAdmins(tx?: Prisma.TransactionClient): Promise<number> {
    const client = tx || this.prisma
    return client.employee.count({
      where: {
        status: "ACTIVE",
        deletedAt: null,
        AND: ADMIN_LOCKOUT_GUARD_PERMISSIONS.map((code) => ({
          employeeRoles: {
            some: {
              role: {
                isActive: true,
                deletedAt: null,
                permissions: {
                  some: {
                    permission: {
                      code,
                      isActive: true,
                      deletedAt: null,
                    },
                  },
                },
              },
            },
          },
        })),
      },
    })
  }
}
