import { APPLICATION_STATUS } from "@/configs/entities/attendance.config.ts"
import { RequestCategory } from "@/configs/rules/approval.config.ts"

import type { ApplicationStatus, PasswordResetStatus } from "@prisma/client"

/** Command DTO for approving or rejecting a pending workflow item. */
export interface IProcessApprovalDTO {
  id: string
  category: RequestCategory
  status: typeof APPLICATION_STATUS.APPROVED | typeof APPLICATION_STATUS.REJECTED
  processorId: string
  rejectReason?: string
}

/** Unified read model representing a pending approval item across categories. */
export interface IApprovalItem {
  id: string
  category: RequestCategory
  employeeId: string
  employeeName: string
  createdAt: Date
  details: Record<string, unknown>
  status: string
}

/** Query filter for pending applications visible to an approver. */
export interface IPendingApplicationQuery {
  employeeIds?: string[]
  processorId: string
  isGlobalApprover: boolean
}

/** Minimal pending application projection needed by the approval queue. */
export interface IPendingApplicationRecord {
  id: string
  employeeId: string
  type: string
  startDate: Date
  endDate: Date | null
  reason: string | null
  note: string | null
  status: ApplicationStatus
  assignedToId: string | null
  createdAt: Date
  employee: { fullName: string } | null
  assignedTo: { id: string; fullName: string } | null
  shiftSwapDetail: unknown
  overtimeDetail: unknown
  lateEarlyDetail: unknown
  businessTripDetail: unknown
  workFromHomeDetail: unknown
  regimeDetail: unknown
  leaveDetail: unknown
}

/** Minimal pending password-reset projection needed by the approval queue. */
export interface IPendingPasswordResetRecord {
  id: string
  employeeId: string
  status: PasswordResetStatus
  expiresAt: Date
  note: string | null
  createdAt: Date
  employee: { fullName: string } | null
}

/**
 * Persistence boundary for cross-category approval queue queries and password-reset updates.
 *
 * @pattern Repository
 * @layer Repository
 */
export interface IApprovalRepository {
  /** Returns `true` when an employee record exists for the given ID. */
  employeeExists(employeeId: string): Promise<boolean>

  /** Lists pending applications filtered by optional subordinate scope and assignment. */
  findPendingApplications(query: IPendingApplicationQuery): Promise<IPendingApplicationRecord[]>

  /** Lists all pending password-reset requests ordered newest first. */
  findPendingPasswordResets(): Promise<IPendingPasswordResetRecord[]>

  /** Looks up an application by primary ID for approval state validation. */
  findApplicationById(id: string): Promise<{
    id: string
    employeeId: string
    type: string
    status: ApplicationStatus
    startDate: Date
    endDate: Date | null
  } | null>

  /** Looks up a password-reset request by primary ID. */
  findPasswordResetById(id: string): Promise<{
    id: string
    employeeId: string
    status: PasswordResetStatus
  } | null>

  /** Updates password-reset status and optional rejection note. */
  updatePasswordResetDecision(params: {
    id: string
    status: PasswordResetStatus
    approvedById: string
    rejectReason?: string
  }): Promise<Record<string, unknown>>

  /** Replaces an employee's hashed password after approving a reset request. */
  updateEmployeePasswordHash(employeeId: string, passwordHash: string): Promise<void>
}

/**
 * Service contract for listing and processing pending approval items across workflow categories.
 *
 * @layer Service
 */
export interface IApprovalService {
  getPendingApprovals(processorId: string): Promise<IApprovalItem[]>
  processApproval(dto: IProcessApprovalDTO): Promise<unknown>
}
