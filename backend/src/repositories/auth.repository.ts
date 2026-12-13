import { ACTIVITY_LOG_TTL, PASSWORD_RESET_STATUS } from "@/configs/auth/auth.config.ts"
import {
  IActivityLogItem,
  IActivityLogQuery,
  IAuthEmployeeDocument,
  IAuthRepository,
  ILockedAccountItem,
  IPaginatedActivityLogsDto,
  IRefreshTokenDocument,
  SecurityTimeRange,
} from "@/types/auth.types.ts"

import {
  ActivityAction,
  ActivityCategory,
  PasswordResetStatus,
  Prisma,
  PrismaClient,
} from "@prisma/client"

import { BaseRepository } from "./base.repository.ts"

/**
 * Prisma implementation of the Authentication Repository
 * Follows the Repository Pattern to decouple business logic from the database
 */
export class PrismaAuthRepository extends BaseRepository implements IAuthRepository {
  /**
   * Initializes auth repository with Prisma client.
   */
  constructor(prisma: PrismaClient) {
    super(prisma)
  }

  /**
   * Finds an employee by ID
   */
  async findById(id: string): Promise<IAuthEmployeeDocument | null> {
    const employee = await this.prisma.employee.findFirst({
      where: { id, deletedAt: null },
    })

    if (!employee) return null

    return {
      id: employee.id,
      username: employee.username,
      email: employee.email,
      fullName: employee.fullName,
      passwordHash: employee.passwordHash,
      status: employee.status,
      lockedUntil: employee.lockedUntil,
      failedLoginCount: employee.failedLoginCount,
      lastLoginAt: (employee as { lastLoginAt?: Date | null }).lastLoginAt,
    }
  }

  /**
   * Finds an employee by identifier (username or email)
   * Normalizes input by trimming and converting to lowercase
   */
  async findAuthByIdentifier(identifier: string): Promise<IAuthEmployeeDocument | null> {
    const normalizedIdentifier = identifier.trim().toLowerCase()
    const employee = await this.prisma.employee.findFirst({
      where: {
        OR: [{ username: normalizedIdentifier }, { email: normalizedIdentifier }],
        deletedAt: null,
      },
    })

    if (!employee) return null

    return {
      id: employee.id,
      username: employee.username,
      email: employee.email,
      fullName: employee.fullName,
      passwordHash: employee.passwordHash,
      status: employee.status,
      lockedUntil: employee.lockedUntil,
      failedLoginCount: employee.failedLoginCount,
      lastLoginAt: (employee as { lastLoginAt?: Date | null }).lastLoginAt,
    }
  }

  /**
   * Finds an employee by email
   */
  async findAuthByEmail(email: string): Promise<IAuthEmployeeDocument | null> {
    const normalizedEmail = email.trim().toLowerCase()
    const employee = await this.prisma.employee.findFirst({
      where: { email: normalizedEmail, deletedAt: null },
    })

    if (!employee) return null

    return {
      id: employee.id,
      username: employee.username,
      email: employee.email,
      fullName: employee.fullName,
      passwordHash: employee.passwordHash,
      status: employee.status,
      lockedUntil: employee.lockedUntil,
      failedLoginCount: employee.failedLoginCount,
      lastLoginAt: (employee as { lastLoginAt?: Date | null }).lastLoginAt,
    }
  }

  /**
   * Finds a pending password reset request by token
   */
  async findResetRequestByToken(token: string): Promise<unknown | null> {
    return this.prisma.passwordResetRequest.findFirst({
      where: {
        token,
        status: PasswordResetStatus.PENDING,
      },
    })
  }

  /**
   * Finds a pending password reset request by employee ID
   */
  async findPendingRequestByEmployeeId(employeeId: string): Promise<unknown | null> {
    return this.prisma.passwordResetRequest.findFirst({
      where: {
        employeeId,
        status: PasswordResetStatus.PENDING,
      },
    })
  }

  /**
   * Invalidates all pending password reset requests for a user
   */
  async invalidateAllPendingRequests(employeeId: string): Promise<void> {
    await this.prisma.passwordResetRequest.updateMany({
      where: {
        employeeId,
        status: PasswordResetStatus.PENDING,
      },
      data: {
        status: PasswordResetStatus.EXPIRED,
      },
    })
  }

  /**
   * Creates a new password reset request
   */
  async createResetRequest(data: {
    employeeId: string
    token: string
    expiresAt: Date
  }): Promise<void> {
    await this.prisma.passwordResetRequest.create({
      data: {
        employeeId: data.employeeId,
        token: data.token,
        status: PasswordResetStatus.PENDING,
        expiresAt: data.expiresAt,
      },
    })
  }

  /**
   * Updates the status of a password reset request
   */
  async updateResetRequestStatus(requestId: string, status: string): Promise<void> {
    let dbStatus: PasswordResetStatus
    if (status === PASSWORD_RESET_STATUS.USED) dbStatus = PasswordResetStatus.USED
    else if (status === PASSWORD_RESET_STATUS.EXPIRED) dbStatus = PasswordResetStatus.EXPIRED
    else if (status === PASSWORD_RESET_STATUS.APPROVED) dbStatus = PasswordResetStatus.APPROVED
    else if (status === PASSWORD_RESET_STATUS.REJECTED) dbStatus = PasswordResetStatus.REJECTED
    else dbStatus = PasswordResetStatus.PENDING

    await this.prisma.passwordResetRequest.update({
      where: { id: requestId },
      data: { status: dbStatus },
    })
  }

  /**
   * Creates a new refresh token
   */
  async createRefreshToken(data: {
    employeeId: string
    tokenHash: string
    expiresAt: Date
  }): Promise<void> {
    await this.prisma.refreshToken.create({
      data: {
        employeeId: data.employeeId,
        tokenHash: data.tokenHash,
        expiresAt: data.expiresAt,
      },
    })
  }

  /**
   * Finds a refresh token by hash
   */
  async findRefreshTokenByHash(tokenHash: string): Promise<IRefreshTokenDocument | null> {
    return this.prisma.refreshToken.findUnique({
      where: { tokenHash },
    })
  }

  /**
   * Revokes a specific refresh token
   */
  async revokeRefreshToken(id: string): Promise<void> {
    await this.prisma.refreshToken.update({
      where: { id },
      data: { revokedAt: new Date() },
    })
  }

  /**
   * Revokes all refresh tokens for a user
   */
  async revokeAllUserRefreshTokens(employeeId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: {
        employeeId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    })
  }

  /**
   * Updates employee authentication fields
   */
  async updateAuthEmployee(empId: string, data: Partial<IAuthEmployeeDocument>): Promise<void> {
    await this.prisma.employee.update({
      where: { id: empId },
      data: {
        failedLoginCount: data.failedLoginCount,
        lockedUntil: data.lockedUntil,
        passwordHash: data.passwordHash,
        lastLoginAt: data.lastLoginAt,
      },
    })
  }

  /**
   * Records an authentication-related activity in the ActivityLog collection
   */
  async logActivity(data: {
    empId?: string
    category: "AUTH" | "ROLE" | "SECURITY"
    actionType:
      | "LOGIN"
      | "LOGOUT"
      | "FAILED_LOGIN"
      | "ROLE_ASSIGNED"
      | "ROLE_REVOKED"
      | "ACCOUNT_LOCKED"
      | "ACCOUNT_UNLOCKED"
      | "TOKEN_REUSE_DETECTED"
    ipAddress?: string
    timestamp: Date
    details?: string
  }): Promise<void> {
    const { empId, timestamp, actionType, ipAddress, details, category } = data

    await this.prisma.activityLog.create({
      data: {
        employeeId: empId,
        category: category as ActivityCategory,
        actionType: actionType as ActivityAction,
        ipAddress,
        createdAt: timestamp,
        expiresAt: new Date(timestamp.getTime() + ACTIVITY_LOG_TTL), // retention by config
        details: details
          ? (() => {
              try {
                return JSON.parse(details)
              } catch {
                return { message: details }
              }
            })()
          : undefined,
      },
    })
  }

  /**
   * Lists activity logs with pagination and filters
   */
  async listActivityLogs(query: IActivityLogQuery): Promise<IPaginatedActivityLogsDto> {
    const { page = 1, limit = 20, employeeId, category, actionType, fromDate, toDate } = query

    const skip = (page - 1) * limit
    const where: Prisma.ActivityLogWhereInput = {}

    if (employeeId) where.employeeId = employeeId
    if (category && Object.values(ActivityCategory).includes(category as ActivityCategory)) {
      where.category = category as ActivityCategory
    }
    if (actionType && Object.values(ActivityAction).includes(actionType as ActivityAction)) {
      where.actionType = actionType as ActivityAction
    }
    if (fromDate || toDate) {
      where.createdAt = {}
      if (fromDate) where.createdAt.gte = fromDate
      if (toDate) where.createdAt.lte = toDate
    }

    const [logs, total] = await Promise.all([
      this.prisma.activityLog.findMany({
        where,
        include: {
          employee: {
            select: {
              fullName: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),
      this.prisma.activityLog.count({ where }),
    ])

    const data: IActivityLogItem[] = logs.map((log) => ({
      id: log.id,
      employeeId: log.employeeId,
      employeeName: log.employee?.fullName,
      category: log.category,
      actionType: log.actionType,
      ipAddress: log.ipAddress,
      details: (log.details ?? undefined) as Record<string, unknown> | undefined,
      createdAt: log.createdAt,
    }))

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    }
  }

  /**
   * Gets a single activity log by ID
   */
  async getActivityLogById(id: string): Promise<IActivityLogItem | null> {
    const log = await this.prisma.activityLog.findUnique({
      where: { id },
      include: {
        employee: {
          select: {
            fullName: true,
          },
        },
      },
    })

    if (!log) return null

    return {
      id: log.id,
      employeeId: log.employeeId,
      employeeName: log.employee?.fullName,
      category: log.category,
      actionType: log.actionType,
      ipAddress: log.ipAddress,
      details: (log.details ?? undefined) as Record<string, unknown> | undefined,
      createdAt: log.createdAt,
    }
  }

  /**
   * Retrieves a single activity log by ID for a specific employee.
   */
  async getActivityLogByIdForEmployee(
    id: string,
    employeeId: string,
  ): Promise<IActivityLogItem | null> {
    const log = await this.prisma.activityLog.findFirst({
      where: {
        id,
        employeeId,
      },
      include: {
        employee: {
          select: {
            fullName: true,
          },
        },
      },
    })

    if (!log) return null

    return {
      id: log.id,
      employeeId: log.employeeId,
      employeeName: log.employee?.fullName,
      category: log.category,
      actionType: log.actionType,
      ipAddress: log.ipAddress,
      details: (log.details ?? undefined) as Record<string, unknown> | undefined,
      createdAt: log.createdAt,
    }
  }

  /**
   * Gets all currently locked employees
   */
  async getLockedEmployees(): Promise<ILockedAccountItem[]> {
    const now = new Date()
    const employees = await this.prisma.employee.findMany({
      where: {
        OR: [{ lockedUntil: { gt: now } }, { failedLoginCount: { gte: 5 } }],
        deletedAt: null,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        failedLoginCount: true,
        lockedUntil: true,
      },
    })

    return employees.map((emp) => ({
      employeeId: emp.id,
      employeeName: emp.fullName,
      email: emp.email,
      failedLoginCount: emp.failedLoginCount,
      lockedUntil: emp.lockedUntil,
    }))
  }

  /**
   * Unlocks an employee account
   */
  async unlockEmployee(empId: string): Promise<void> {
    await this.prisma.employee.update({
      where: { id: empId },
      data: {
        failedLoginCount: 0,
        lockedUntil: null,
      },
    })
  }

  /**
   * Counts logs by type within a time range
   */
  async countActivityLogs(
    category: "AUTH" | "ROLE" | "SECURITY",
    actionType: string,
    timeRange: SecurityTimeRange = "today",
  ): Promise<number> {
    let gteDate: Date | undefined

    if (timeRange === "today") {
      gteDate = new Date()
      gteDate.setHours(0, 0, 0, 0)
    } else if (timeRange === "7days") {
      gteDate = new Date()
      gteDate.setDate(gteDate.getDate() - 7)
    } else if (timeRange === "30days") {
      gteDate = new Date()
      gteDate.setDate(gteDate.getDate() - 30)
    }

    return this.prisma.activityLog.count({
      where: {
        category: category as ActivityCategory,
        actionType: actionType as ActivityAction,
        ...(gteDate ? { createdAt: { gte: gteDate } } : {}),
      },
    })
  }

  /**
   * Gets recent activity logs by category
   */
  async getRecentLogsByCategory(
    category: "AUTH" | "ROLE" | "SECURITY",
    limit: number,
  ): Promise<IActivityLogItem[]> {
    const logs = await this.prisma.activityLog.findMany({
      where: {
        category: category as ActivityCategory,
      },
      include: {
        employee: {
          select: {
            fullName: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: limit,
    })

    return logs.map((log) => ({
      id: log.id,
      employeeId: log.employeeId,
      employeeName: log.employee?.fullName,
      category: log.category,
      actionType: log.actionType,
      ipAddress: log.ipAddress,
      details: (log.details ?? undefined) as Record<string, unknown> | undefined,
      createdAt: log.createdAt,
    }))
  }
}
