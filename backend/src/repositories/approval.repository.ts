import { PASSWORD_RESET_STATUS } from "@/configs/auth/auth.config.ts"
import { APPLICATION_STATUS } from "@/configs/entities/attendance.config.ts"
import type {
  IApprovalRepository,
  IPendingApplicationQuery,
  IPendingApplicationRecord,
  IPendingPasswordResetRecord,
} from "@/types/approval.types.ts"

import type { PasswordResetStatus, PrismaClient } from "@prisma/client"

/**
 * Prisma-backed repository encapsulating approval-queue reads and password-reset mutations.
 * Keeps `ApprovalService` free of direct ORM queries (DIP).
 *
 * @pattern Repository
 * @layer Repository
 */
export class PrismaApprovalRepository implements IApprovalRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Checks whether the specified employee record exists.
   *
   * @param employeeId - CUID of the employee to verify.
   * @returns `true` if a matching employee row exists, otherwise `false`.
   */
  async employeeExists(employeeId: string): Promise<boolean> {
    const record = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      select: { id: true },
    })
    return record !== null
  }

  /**
   * Fetches pending applications matching the approver's RBAC scope and assignment filter.
   *
   * @param query - Subordinate filter list, processor ID, and global-approver flag.
   * @returns Pending application records with detail relations ordered newest first.
   */
  async findPendingApplications(
    query: IPendingApplicationQuery,
  ): Promise<IPendingApplicationRecord[]> {
    return this.prisma.application.findMany({
      where: {
        status: APPLICATION_STATUS.PENDING,
        ...(query.employeeIds ? { employeeId: { in: query.employeeIds } } : {}),
        ...(!query.isGlobalApprover
          ? {
              OR: [{ assignedToId: query.processorId }, { assignedToId: null }],
            }
          : {}),
      },
      include: {
        employee: { select: { fullName: true } },
        assignedTo: { select: { id: true, fullName: true } },
        shiftSwapDetail: {
          include: {
            swapWithEmployee: { select: { fullName: true } },
            employeeShift: { include: { shift: { select: { name: true } } } },
            swapWithShift: { include: { shift: { select: { name: true } } } },
            workingShift: { select: { name: true } },
          },
        },
        overtimeDetail: true,
        lateEarlyDetail: true,
        businessTripDetail: true,
        workFromHomeDetail: true,
        regimeDetail: true,
        leaveDetail: true,
      },
      orderBy: { createdAt: "desc" },
    })
  }

  /**
   * Fetches all pending password-reset requests ordered newest first.
   *
   * @returns Pending password-reset rows with applicant names.
   */
  async findPendingPasswordResets(): Promise<IPendingPasswordResetRecord[]> {
    return this.prisma.passwordResetRequest.findMany({
      where: { status: PASSWORD_RESET_STATUS.PENDING },
      include: { employee: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
    })
  }

  /**
   * Looks up a minimal application snapshot by ID for approval processing.
   *
   * @param id - CUID of the application.
   * @returns Application core fields, or `null` when not found.
   */
  async findApplicationById(id: string) {
    return this.prisma.application.findUnique({
      where: { id },
      select: {
        id: true,
        employeeId: true,
        type: true,
        status: true,
        startDate: true,
        endDate: true,
      },
    })
  }

  /**
   * Looks up a minimal password-reset request snapshot by ID.
   *
   * @param id - CUID of the password-reset request.
   * @returns Password-reset core fields, or `null` when not found.
   */
  async findPasswordResetById(id: string) {
    return this.prisma.passwordResetRequest.findUnique({
      where: { id },
      select: {
        id: true,
        employeeId: true,
        status: true,
      },
    })
  }

  /**
   * Persists the approval or rejection decision on a password-reset request.
   *
   * @param params - Target request ID, resulting status, approver ID, and optional rejection note.
   * @returns Updated password-reset record.
   */
  async updatePasswordResetDecision(params: {
    id: string
    status: PasswordResetStatus
    approvedById: string
    rejectReason?: string
  }): Promise<Record<string, unknown>> {
    return this.prisma.passwordResetRequest.update({
      where: { id: params.id },
      data: {
        status: params.status,
        approvedById: params.approvedById,
        ...(params.rejectReason && params.status === PASSWORD_RESET_STATUS.REJECTED
          ? { note: params.rejectReason }
          : {}),
      },
    }) as Promise<Record<string, unknown>>
  }

  /**
   * Updates an employee's stored password hash after an approved reset.
   *
   * @param employeeId - CUID of the employee whose password is being reset.
   * @param passwordHash - Argon2/bcrypt hashed replacement password.
   */
  async updateEmployeePasswordHash(employeeId: string, passwordHash: string): Promise<void> {
    await this.prisma.employee.update({
      where: { id: employeeId },
      data: { passwordHash },
    })
  }
}
