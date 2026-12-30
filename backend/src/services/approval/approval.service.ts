import { PASSWORD_RESET_STATUS } from "@/configs/auth/auth.config.ts"
import { APPLICATION_STATUS } from "@/configs/entities/attendance.config.ts"
import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { APPLICATION_ERROR_MESSAGES } from "@/configs/messages/application.message.ts"
import { APPROVAL_CATEGORY, type RequestCategory } from "@/configs/rules/approval.config.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { notifyApplicationDecision } from "@/services/application-notification.service.ts"
import {
  ApprovalStrategyFactory,
  type IApprovalStrategy,
} from "@/services/approval/approval.strategy.ts"
import { authorizationService } from "@/services/authorization.service.ts"
import { subordinateResolver } from "@/services/subordinate-resolver.service.ts"
import type {
  IApprovalItem,
  IApprovalRepository,
  IApprovalService,
  IProcessApprovalDTO,
} from "@/types/approval.types.ts"
import type { IApplicationRepository } from "@/types/attendance.types.ts"
import { AppError } from "@/utils/error.util.ts"
import { HashUtil } from "@/utils/hash.util.ts"
import { PERMISSION_SCOPE, resolvePermissionScope } from "@/utils/scope-resolver.util.ts"

import crypto from "crypto"

/** Strategy contract for processing a specific approval category (Open/Closed). */
interface IApprovalCategoryProcessor {
  process(dto: IProcessApprovalDTO, strategy: IApprovalStrategy): Promise<unknown>
}

const TEMP_PASSWORD_CHARSETS = {
  UPPERCASE: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  LOWERCASE: "abcdefghijklmnopqrstuvwxyz",
  NUMBERS: "0123456789",
  SYMBOLS: "!@#$%^&*",
} as const

const TEMP_PASSWORD_EXTRA_LENGTH = 6

/**
 * Orchestrates pending approval aggregation and category-dispatched approval decisions.
 * Delegates persistence to `IApplicationRepository` and `IApprovalRepository`, and dispatches
 * category processing via an Open/Closed strategy registry.
 *
 * @pattern Strategy
 * @layer Service
 */
export class ApprovalService implements IApprovalService {
  private readonly categoryProcessors: ReadonlyMap<RequestCategory, IApprovalCategoryProcessor>

  constructor(
    private readonly appRepo: IApplicationRepository,
    private readonly approvalRepo: IApprovalRepository,
  ) {
    this.categoryProcessors = new Map<RequestCategory, IApprovalCategoryProcessor>([
      [
        APPROVAL_CATEGORY.APPLICATION,
        {
          process: (dto, strategy) => this.processApplicationApproval(dto, strategy),
        },
      ],
      [
        APPROVAL_CATEGORY.PASSWORD_RESET,
        {
          process: (dto, strategy) => this.processPasswordResetApproval(dto, strategy),
        },
      ],
    ])
  }

  /**
   * Aggregates all pending requests across supported categories that the processor is authorized to review.
   *
   * @param processorId - CUID of the employee inspecting their approval queue.
   * @returns Combined pending approval items sorted newest first.
   */
  async getPendingApprovals(processorId: string): Promise<IApprovalItem[]> {
    const [strategy, authContext] = await Promise.all([
      ApprovalStrategyFactory.getStrategyForEmployee(processorId),
      authorizationService.getAuthorizationContext(processorId),
    ])

    const [applicationItems, passwordResetItems] = await Promise.all([
      this.collectPendingApplicationItems(processorId, strategy, authContext),
      this.collectPendingPasswordResetItems(processorId, strategy, authContext),
    ])

    return [...applicationItems, ...passwordResetItems].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    )
  }

  /**
   * Validates processor eligibility and delegates an approval/rejection decision to the registered category strategy.
   *
   * @param dto - Request category, target ID, decision status, processor ID, and optional rejection reason.
   * @returns Updated domain record (plus `tempPassword` when a password reset is approved).
   * @throws {AppError} When the processor is missing, the category is unsupported, or authorization/state checks fail.
   */
  async processApproval(dto: IProcessApprovalDTO): Promise<unknown> {
    const processorExists = await this.approvalRepo.employeeExists(dto.processorId)
    if (!processorExists) {
      throw new AppError(
        "Processor employee not found",
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }

    const processor = this.categoryProcessors.get(dto.category)
    if (!processor) {
      throw new AppError("Invalid request category", HttpStatusCode.BAD_REQUEST, ErrorLayer.SERVICE)
    }

    const strategy = await ApprovalStrategyFactory.getStrategyForEmployee(dto.processorId)
    return processor.process(dto, strategy)
  }

  /**
   * Collects pending attendance/leave/workflow applications visible to the processor's RBAC scope.
   */
  private async collectPendingApplicationItems(
    processorId: string,
    strategy: IApprovalStrategy,
    authContext: Awaited<ReturnType<typeof authorizationService.getAuthorizationContext>>,
  ): Promise<IApprovalItem[]> {
    const approveScope = resolvePermissionScope(authContext, PERMISSION_CODE.APPLICATION_APPROVE)
    if (approveScope === PERMISSION_SCOPE.NONE) {
      return []
    }

    const isGlobalApprover = approveScope === PERMISSION_SCOPE.ALL
    const employeeIds =
      approveScope === PERMISSION_SCOPE.SUBORDINATES
        ? await subordinateResolver.getSubordinateIds(processorId)
        : undefined

    const apps = await this.approvalRepo.findPendingApplications({
      employeeIds,
      processorId,
      isGlobalApprover,
    })

    const items: IApprovalItem[] = []
    for (const app of apps) {
      const isAssignedToSelf = app.assignedToId === processorId || app.assignedToId === null
      if (!isGlobalApprover && !isAssignedToSelf) continue

      const canApprove = await strategy.canApprove(
        APPROVAL_CATEGORY.APPLICATION,
        app.employeeId,
        processorId,
      )
      if (!canApprove) continue

      items.push({
        id: app.id,
        category: APPROVAL_CATEGORY.APPLICATION,
        employeeId: app.employeeId,
        employeeName: app.employee?.fullName || "N/A",
        createdAt: app.createdAt,
        status: app.status,
        details: {
          type: app.type,
          startDate: app.startDate,
          endDate: app.endDate,
          reason: app.reason,
          note: app.note,
          assignedToId: app.assignedToId,
          assignedTo: app.assignedTo,
          shiftSwapDetail: app.shiftSwapDetail,
          overtimeDetail: app.overtimeDetail,
          lateEarlyDetail: app.lateEarlyDetail,
          businessTripDetail: app.businessTripDetail,
          workFromHomeDetail: app.workFromHomeDetail,
          regimeDetail: app.regimeDetail,
          leaveDetail: app.leaveDetail,
        },
      })
    }

    return items
  }

  /**
   * Collects pending password-reset requests when the processor holds `security.update`.
   */
  private async collectPendingPasswordResetItems(
    processorId: string,
    strategy: IApprovalStrategy,
    authContext: Awaited<ReturnType<typeof authorizationService.getAuthorizationContext>>,
  ): Promise<IApprovalItem[]> {
    if (!authContext.permissions.has(PERMISSION_CODE.SECURITY_UPDATE)) {
      return []
    }

    const resetRequests = await this.approvalRepo.findPendingPasswordResets()
    const items: IApprovalItem[] = []

    for (const req of resetRequests) {
      const canApprove = await strategy.canApprove(
        APPROVAL_CATEGORY.PASSWORD_RESET,
        req.employeeId,
        processorId,
      )
      if (!canApprove) continue

      items.push({
        id: req.id,
        category: APPROVAL_CATEGORY.PASSWORD_RESET,
        employeeId: req.employeeId,
        employeeName: req.employee?.fullName || "N/A",
        createdAt: req.createdAt,
        status: req.status,
        details: {
          expiresAt: req.expiresAt,
          note: req.note,
        },
      })
    }

    return items
  }

  /**
   * Processes an application approval or rejection and dispatches the applicant notification.
   */
  private async processApplicationApproval(
    dto: IProcessApprovalDTO,
    strategy: IApprovalStrategy,
  ): Promise<unknown> {
    const app = await this.approvalRepo.findApplicationById(dto.id)
    if (!app) {
      throw new AppError("Application not found", HttpStatusCode.NOT_FOUND, ErrorLayer.SERVICE)
    }

    if (app.status !== APPLICATION_STATUS.PENDING) {
      throw new AppError(
        "Request has already been processed",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    await this.assertCanApprove(strategy, dto.category, app.employeeId, dto.processorId)

    if (dto.status === APPLICATION_STATUS.APPROVED) {
      const result = await this.appRepo.approve(dto.id, dto.processorId)
      if (!result) {
        throw new AppError(
          "Failed to approve application",
          HttpStatusCode.INTERNAL_SERVER_ERROR,
          ErrorLayer.SERVICE,
        )
      }
      notifyApplicationDecision(app, APPLICATION_STATUS.APPROVED)
      return result
    }

    const result = await this.appRepo.reject(dto.id, dto.processorId, dto.rejectReason ?? "")
    if (!result) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.REJECT_FAILED,
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
      )
    }
    notifyApplicationDecision(app, APPLICATION_STATUS.REJECTED)
    return result
  }

  /**
   * Processes a password-reset approval or rejection, rotating the user's password hash on approval.
   */
  private async processPasswordResetApproval(
    dto: IProcessApprovalDTO,
    strategy: IApprovalStrategy,
  ): Promise<unknown> {
    const req = await this.approvalRepo.findPasswordResetById(dto.id)
    if (!req) {
      throw new AppError(
        "Password Reset Request not found",
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }

    if (req.status !== PASSWORD_RESET_STATUS.PENDING) {
      throw new AppError(
        "Request has already been processed",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    await this.assertCanApprove(strategy, dto.category, req.employeeId, dto.processorId)

    const isApproved = dto.status === APPLICATION_STATUS.APPROVED
    const updatedReq = await this.approvalRepo.updatePasswordResetDecision({
      id: dto.id,
      status: isApproved ? PASSWORD_RESET_STATUS.APPROVED : PASSWORD_RESET_STATUS.REJECTED,
      approvedById: dto.processorId,
      rejectReason: dto.rejectReason,
    })

    let tempPassword = ""
    if (isApproved) {
      tempPassword = this.generateSecureTempPassword()
      await this.approvalRepo.updateEmployeePasswordHash(
        req.employeeId,
        await HashUtil.hash(tempPassword),
      )
    }

    return { ...updatedReq, tempPassword: tempPassword || undefined }
  }

  /**
   * Asserts that the active strategy authorizes the processor to decide on the applicant's request.
   *
   * @throws {AppError} With `403 Forbidden` when approval is denied.
   */
  private async assertCanApprove(
    strategy: IApprovalStrategy,
    category: RequestCategory,
    applicantId: string,
    processorId: string,
  ): Promise<void> {
    const canApprove = await strategy.canApprove(category, applicantId, processorId)
    if (!canApprove) {
      throw new AppError(
        "Forbidden: You do not have permission to approve this request",
        HttpStatusCode.FORBIDDEN,
        ErrorLayer.SERVICE,
      )
    }
  }

  /**
   * Generates a cryptographically random 10-character temporary password containing all four character classes.
   * Uses `crypto.randomInt` with Fisher-Yates shuffling instead of `Math.random`.
   *
   * @returns Secure temporary password string.
   */
  private generateSecureTempPassword(): string {
    const { UPPERCASE, LOWERCASE, NUMBERS, SYMBOLS } = TEMP_PASSWORD_CHARSETS
    const allChars = UPPERCASE + LOWERCASE + NUMBERS + SYMBOLS

    const chars = [
      UPPERCASE[crypto.randomInt(UPPERCASE.length)],
      LOWERCASE[crypto.randomInt(LOWERCASE.length)],
      NUMBERS[crypto.randomInt(NUMBERS.length)],
      SYMBOLS[crypto.randomInt(SYMBOLS.length)],
    ]

    for (let i = 0; i < TEMP_PASSWORD_EXTRA_LENGTH; i++) {
      chars.push(allChars[crypto.randomInt(allChars.length)])
    }

    for (let i = chars.length - 1; i > 0; i--) {
      const swapIndex = crypto.randomInt(i + 1)
      const current = chars[i]
      chars[i] = chars[swapIndex]
      chars[swapIndex] = current
    }

    return chars.join("")
  }
}
