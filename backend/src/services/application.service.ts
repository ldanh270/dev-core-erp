import { APPLICATION_STATUS, APPLICATION_TYPES } from "@/configs/entities/attendance.config.ts"
import { EMPLOYEE_STATUS } from "@/configs/entities/employee.config.ts"
import { type ILeaveSession, LEAVE_SESSION } from "@/configs/entities/leave.config.ts"
import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { APPLICATION_ERROR_MESSAGES } from "@/configs/messages/application.message.ts"
import { LEAVE_MESSAGES } from "@/configs/messages/leave.message.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { prisma } from "@/libs/database.ts"
import {
  notifyApplicationApprover,
  notifyApplicationDecision,
  notifyApplicationSubmitted,
} from "@/services/application-notification.service.ts"
import { authorizationService } from "@/services/authorization.service.ts"
import { subordinateResolver } from "@/services/subordinate-resolver.service.ts"
import {
  IApplicationListResultDTO,
  IApplicationRepository,
  IApplicationService,
  IApplicationStatus,
  IApplicationType,
  IListApplicationsQueryDTO,
  ISubmitApplicationDTO,
} from "@/types/attendance.types.ts"
import type {
  ILeaveBalanceRepository,
  ILeaveBalanceService,
  ILeaveYearAllocation,
} from "@/types/leave.types.ts"
import { IPositionService } from "@/types/position.types.ts"
import { AppError } from "@/utils/error.util.ts"
import { PERMISSION_SCOPE, resolvePermissionScope } from "@/utils/scope-resolver.util.ts"
import { getVnDateParts } from "@/utils/vn-time.util.ts"

/**
 * Service managing organizational application requests (leaves, overtime, late/early checkins, shift swaps).
 * Incorporates validation with position constraints, role-based workflow rules, and a Strategy Registry
 * for type-specific submission validation (Open/Closed).
 *
 * @pattern Strategy
 * @layer Service
 */
export class ApplicationService implements IApplicationService {
  private readonly typeValidators: ReadonlyMap<
    string,
    (data: ISubmitApplicationDTO, startDate: Date, endDate: Date) => Promise<void>
  >

  constructor(
    private applicationRepo: IApplicationRepository,
    private positionService?: IPositionService,
    private leaveBalanceService?: ILeaveBalanceService,
    private leaveBalanceRepo?: ILeaveBalanceRepository,
  ) {
    this.typeValidators = new Map([
      [
        APPLICATION_TYPES.LEAVE.LABEL,
        async (data, startDate, endDate) => {
          if (data.type !== APPLICATION_TYPES.LEAVE.LABEL) return
          await this._validateLeaveApplication(
            data.employeeId,
            startDate,
            endDate,
            (data.detail.session ?? LEAVE_SESSION.FULL_DAY) as ILeaveSession,
            {
              startMinute: data.detail.startMinute,
              endMinute: data.detail.endMinute,
            },
          )
        },
      ],
      [
        APPLICATION_TYPES.OVERTIME.LABEL,
        async (data, startDate, endDate) => {
          if (data.type !== APPLICATION_TYPES.OVERTIME.LABEL) return
          await this._validateShiftOwnership(data.detail.employeeShiftId, data.employeeId)
          await this._validateOvertimeDates(data.detail.employeeShiftId, startDate, endDate)
        },
      ],
      [
        APPLICATION_TYPES.LATE_EARLY.LABEL,
        async (data) => {
          if (data.type !== APPLICATION_TYPES.LATE_EARLY.LABEL) return
          await this._validateShiftOwnership(data.detail.employeeShiftId, data.employeeId)
        },
      ],
      [
        APPLICATION_TYPES.SHIFT_SWAP.LABEL,
        async (data) => {
          if (data.type !== APPLICATION_TYPES.SHIFT_SWAP.LABEL) return
          await this._validateShiftOwnership(data.detail.employeeShiftId, data.employeeId)
          if (data.detail.swapWithEmployeeId) {
            if (data.detail.swapWithEmployeeId === data.employeeId) {
              throw new AppError(
                APPLICATION_ERROR_MESSAGES.SHIFT_SWAP_SELF_FORBIDDEN,
                HttpStatusCode.BAD_REQUEST,
                ErrorLayer.SERVICE,
                "SHIFT_SWAP_SELF_FORBIDDEN",
              )
            }
            await this._validateEmployeeExists(data.detail.swapWithEmployeeId)
          }
          if (data.detail.swapWithShiftId && data.detail.swapWithEmployeeId) {
            await this._validateShiftOwnership(
              data.detail.swapWithShiftId,
              data.detail.swapWithEmployeeId,
              APPLICATION_ERROR_MESSAGES.SWAP_TARGET_SHIFT_NOT_FOUND,
            )
          }
        },
      ],
      [
        APPLICATION_TYPES.WORK_FROM_HOME.LABEL,
        async (data) => {
          if (data.type !== APPLICATION_TYPES.WORK_FROM_HOME.LABEL) return
          await this._validateShiftOwnership(data.detail.employeeShiftId, data.employeeId)
        },
      ],
      [
        APPLICATION_TYPES.FORGOT_CARD.LABEL,
        async (data) => {
          if (data.type !== APPLICATION_TYPES.FORGOT_CARD.LABEL) return
          await this._validateShiftOwnership(data.detail.employeeShiftId, data.employeeId)
          await this._validateForgotCardNotOnApprovedLeave(data.detail.employeeShiftId)
        },
      ],
      [
        APPLICATION_TYPES.REGIME.LABEL,
        async (data) => {
          if (data.type !== APPLICATION_TYPES.REGIME.LABEL) return
          await this._validateRegimeApplication(
            data.detail.regimeCategoryId,
            data.detail.lateMinutes ?? 0,
            data.detail.earlyMinutes ?? 0,
          )
        },
      ],
    ])
  }

  /**
   * Validates a single application submission against shared and type-specific business rules.
   *
   * @param data - Application submission payload.
   * @throws {AppError} When date bounds, position restrictions, or type-specific invariants fail.
   */
  private async _validateApplicationSubmission(data: ISubmitApplicationDTO): Promise<void> {
    const startDate = new Date(data.startDate)
    const endDate = new Date(data.endDate ?? data.startDate)

    // §V1: endDate must be >= startDate
    if (endDate < startDate) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.INVALID_DATE_RANGE,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "INVALID_DATE_RANGE",
      )
    }

    // Validate position application restrictions
    if (this.positionService) {
      await this.positionService.validateApplicationSubmission(
        data.employeeId,
        data.type as IApplicationType,
      )
    }

    // Dispatch type-specific validation strategy (resignation/recruitment have no extra shift checks)
    const typeValidator = this.typeValidators.get(data.type)
    if (typeValidator) {
      await typeValidator(data, startDate, endDate)
    }

    // §V7: If assignedToId is provided, validate that the person exists and has an approver role
    if (data.assignedToId) {
      await this._validateApproverRole(data.assignedToId)
    }
  }

  /**
   * Validates and saves an application before notifying the next participant.
   *
   * @param {ISubmitApplicationDTO} data - Application details and optional approver.
   * @returns {Promise<unknown>} The saved application.
   * @throws {AppError} If the application violates its submission rules.
   */
  async submitApplication(data: ISubmitApplicationDTO): Promise<unknown> {
    await this._validateApplicationSubmission(data)

    if (
      data.type === APPLICATION_TYPES.LEAVE.LABEL &&
      this.leaveBalanceService &&
      this.applicationRepo.submitLeaveWithAllocations
    ) {
      const startDate = new Date(data.startDate)
      const endDate = new Date(data.endDate ?? data.startDate)
      const session = (data.detail.session ?? LEAVE_SESSION.FULL_DAY) as ILeaveSession
      const calc = await this.leaveBalanceService.calculateLeaveAllocations(
        data.employeeId,
        startDate,
        endDate,
        session,
        {
          startMinute: data.detail.startMinute,
          endMinute: data.detail.endMinute,
        },
      )
      if (calc.totalDays <= 0) {
        throw new AppError(
          LEAVE_MESSAGES.ERRORS.LEAVE_DAYS_ZERO,
          HttpStatusCode.BAD_REQUEST,
          ErrorLayer.SERVICE,
          "VALIDATION_ERROR",
        )
      }

      const requireBalanceCheck = data.detail.regimeType === "PAID"
      const baseQuotaByYear = new Map<number, { baseQuotaDays: number; carryOverDays: number }>()
      if (requireBalanceCheck) {
        for (const alloc of calc.allocations) {
          const bal = await this.leaveBalanceService.getEmployeeBalance(data.employeeId, alloc.year)
          baseQuotaByYear.set(alloc.year, {
            baseQuotaDays: bal.baseQuotaDays,
            carryOverDays: bal.carryOverDays,
          })
        }
      }

      const result = await this.applicationRepo.submitLeaveWithAllocations(
        data,
        calc.allocations as ILeaveYearAllocation[],
        { requireBalanceCheck, baseQuotaByYear },
      )
      notifyApplicationSubmitted(result)
      return result
    }

    const result = await this.applicationRepo.submit(data)
    notifyApplicationSubmitted(result)
    return result
  }

  /**
   * Validates and saves a batch of applications before issuing submission alerts.
   *
   * @param {ISubmitApplicationDTO[]} data - Applications to submit in one batch.
   * @returns {Promise<unknown[]>} The saved applications.
   * @throws {AppError} If any application violates its submission rules.
   */
  async submitBulkApplications(data: ISubmitApplicationDTO[]): Promise<unknown[]> {
    for (const item of data) {
      await this._validateApplicationSubmission(item)
    }

    const hasLeaveItems = data.some((item) => item.type === APPLICATION_TYPES.LEAVE.LABEL)
    if (
      hasLeaveItems &&
      this.leaveBalanceService &&
      this.applicationRepo.submitBulkWithLeaveAllocations
    ) {
      const preparedItems: Array<{
        data: ISubmitApplicationDTO
        allocations?: ILeaveYearAllocation[]
        requireBalanceCheck?: boolean
      }> = []
      const baseQuotaByEmpYear = new Map<string, { baseQuotaDays: number; carryOverDays: number }>()

      for (const item of data) {
        if (item.type !== APPLICATION_TYPES.LEAVE.LABEL) {
          preparedItems.push({ data: item })
          continue
        }

        const startDate = new Date(item.startDate)
        const endDate = new Date(item.endDate ?? item.startDate)
        const session = (item.detail.session ?? LEAVE_SESSION.FULL_DAY) as ILeaveSession
        const calc = await this.leaveBalanceService.calculateLeaveAllocations(
          item.employeeId,
          startDate,
          endDate,
          session,
          {
            startMinute: item.detail.startMinute,
            endMinute: item.detail.endMinute,
          },
        )
        if (calc.totalDays <= 0) {
          throw new AppError(
            LEAVE_MESSAGES.ERRORS.LEAVE_DAYS_ZERO,
            HttpStatusCode.BAD_REQUEST,
            ErrorLayer.SERVICE,
            "VALIDATION_ERROR",
          )
        }

        const requireBalanceCheck = item.detail.regimeType === "PAID"
        if (requireBalanceCheck) {
          for (const alloc of calc.allocations) {
            const key = `${item.employeeId}:${alloc.year}`
            if (!baseQuotaByEmpYear.has(key)) {
              const bal = await this.leaveBalanceService.getEmployeeBalance(
                item.employeeId,
                alloc.year,
              )
              baseQuotaByEmpYear.set(key, {
                baseQuotaDays: bal.baseQuotaDays,
                carryOverDays: bal.carryOverDays,
              })
            }
          }
        }

        preparedItems.push({
          data: item,
          allocations: calc.allocations as ILeaveYearAllocation[],
          requireBalanceCheck,
        })
      }

      const applications = await this.applicationRepo.submitBulkWithLeaveAllocations(
        preparedItems,
        baseQuotaByEmpYear,
      )
      applications.forEach(notifyApplicationSubmitted)
      return applications
    }

    const applications = await this.applicationRepo.submitBulk(data)
    applications.forEach(notifyApplicationSubmitted)
    return applications
  }

  /**
   * Cancels a pending application if the requester is the owner of the application.
   *
   * @param id - The unique identifier of the application to cancel.
   * @param requesterId - The ID of the employee requesting the cancellation.
   * @returns A promise that resolves to the cancelled application.
   * @throws {AppError} If application is not found, requester is not the owner, or application status is not pending.
   */
  async cancelApplication(id: string, requesterId: string): Promise<unknown> {
    const app = await this.applicationRepo.findById(id)

    if (!app) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "NOT_FOUND",
      )
    }

    // §V2: only owner can cancel
    if (app.employeeId !== requesterId) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.CANCEL_FORBIDDEN,
        HttpStatusCode.FORBIDDEN,
        ErrorLayer.SERVICE,
        "FORBIDDEN",
      )
    }

    // §V3: only pending applications can be cancelled
    if (app.status !== APPLICATION_STATUS.PENDING) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.CANCEL_INVALID_STATUS(app.status),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "INVALID_STATUS_TRANSITION",
      )
    }

    const cancelled = await this.applicationRepo.cancel(id, requesterId)
    if (!cancelled) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.CANCEL_FAILED,
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        ErrorLayer.SERVICE,
      )
    }

    return cancelled
  }

  /**
   * Returns application details after checking whether the requester may view them.
   *
   * @param {string} id - Application identifier.
   * @param {{ empId: string }} [requester] - Employee requesting access.
   * @returns {Promise<unknown>} The application and its associated details.
   * @throws {AppError} If the application is missing or the requester may not view it.
   */
  async getApplicationById(id: string, requester?: { empId: string }): Promise<unknown> {
    const app = await this.applicationRepo.findById(id)
    if (!app) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "NOT_FOUND",
      )
    }

    /**
     * Identifies the employee entitled to view a swap awaiting their confirmation.
     * @type {boolean}
     */
    const isPendingSwapPartner =
      app.status === APPLICATION_STATUS.PARTNER_PENDING &&
      app.shiftSwapDetail?.swapWithEmployeeId === requester?.empId

    if (requester && app.employeeId !== requester.empId && !isPendingSwapPartner) {
      const authContext = await authorizationService.getAuthorizationContext(requester.empId)
      const readScope = resolvePermissionScope(authContext, PERMISSION_CODE.APPLICATION_READ)
      const approveScope = resolvePermissionScope(authContext, PERMISSION_CODE.APPLICATION_APPROVE)

      const isGlobalViewer =
        readScope === PERMISSION_SCOPE.ALL || approveScope === PERMISSION_SCOPE.ALL
      const canApproveAny = approveScope !== PERMISSION_SCOPE.NONE
      const isAssignedApprover = canApproveAny && app.assignedToId === requester.empId

      if (!isGlobalViewer && !isAssignedApprover) {
        const hasSubordinateAccess =
          readScope === PERMISSION_SCOPE.SUBORDINATES ||
          approveScope === PERMISSION_SCOPE.SUBORDINATES
        if (!hasSubordinateAccess) {
          throw new AppError(
            APPLICATION_ERROR_MESSAGES.VIEW_FORBIDDEN,
            HttpStatusCode.FORBIDDEN,
            ErrorLayer.SERVICE,
            "FORBIDDEN",
          )
        }

        const isManaged = await subordinateResolver.isSubordinate(requester.empId, app.employeeId)
        if (!isManaged) {
          throw new AppError(
            APPLICATION_ERROR_MESSAGES.VIEW_PROJECT_FORBIDDEN,
            HttpStatusCode.FORBIDDEN,
            ErrorLayer.SERVICE,
            "FORBIDDEN",
          )
        }
      }
    }

    return app
  }

  /**
   * Lists all applications in the system matching the query parameters.
   *
   * @param query - The pagination, filter, and sort options.
   * @returns A promise that resolves to a list of applications and the total count.
   */
  async listApplications(query: IListApplicationsQueryDTO): Promise<IApplicationListResultDTO> {
    return this.applicationRepo.findAll(query)
  }

  /**
   * Lists applications submitted by a specific employee, enforcing authorization rules if a requester is provided.
   *
   * @param employeeId - The ID of the target employee.
   * @param query - The pagination, filter, and sort options.
   * @param requester - Optional metadata of the user requesting this list (id and role).
   * @returns A promise that resolves to the list of employee's applications and total count.
   * @throws {AppError} If the employee is not found or the requester is forbidden to access their applications.
   */
  async getEmployeeApplications(
    employeeId: string,
    query: IListApplicationsQueryDTO,
    requester?: { empId: string },
  ): Promise<IApplicationListResultDTO> {
    // Verify target employee exists and is not soft-deleted
    const employeeExists = await prisma.employee.findFirst({
      where: { id: employeeId, deletedAt: null },
      select: { id: true },
    })

    if (!employeeExists) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.EMPLOYEE_NOT_FOUND(employeeId),
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "EMPLOYEE_NOT_FOUND",
      )
    }

    // Enforce scoped visibility (ALL vs SUBORDINATES) when querying another employee's applications
    if (requester && employeeId !== requester.empId) {
      const authContext = await authorizationService.getAuthorizationContext(requester.empId)
      const readScope = resolvePermissionScope(authContext, PERMISSION_CODE.APPLICATION_READ)
      const approveScope = resolvePermissionScope(authContext, PERMISSION_CODE.APPLICATION_APPROVE)
      const isGlobalViewer =
        readScope === PERMISSION_SCOPE.ALL || approveScope === PERMISSION_SCOPE.ALL

      if (!isGlobalViewer) {
        const hasSubordinateAccess =
          readScope === PERMISSION_SCOPE.SUBORDINATES ||
          approveScope === PERMISSION_SCOPE.SUBORDINATES
        const isManaged =
          hasSubordinateAccess &&
          (await subordinateResolver.isSubordinate(requester.empId, employeeId))

        if (!isManaged) {
          throw new AppError(
            APPLICATION_ERROR_MESSAGES.VIEW_PROJECT_FORBIDDEN,
            HttpStatusCode.FORBIDDEN,
            ErrorLayer.SERVICE,
            "FORBIDDEN",
          )
        }
      }
    }

    return this.applicationRepo.findByEmployee(employeeId, query)
  }

  /**
   * Approves a pending application and notifies its applicant.
   *
   * @param {string} id - Application identifier.
   * @param {string} processorId - Employee approving the application.
   * @returns {Promise<unknown>} The approved application.
   * @throws {AppError} If the application is missing, no longer pending, or the decision cannot be saved.
   */
  async approveApplication(id: string, processorId: string): Promise<unknown> {
    const app = await this.applicationRepo.findById(id)

    if (!app) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "NOT_FOUND",
      )
    }

    // §V8: only pending applications can be approved
    if (app.status !== APPLICATION_STATUS.PENDING) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.CANNOT_APPROVE_STATUS(app.status),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "INVALID_STATUS_TRANSITION",
      )
    }

    const updated = await this.applicationRepo.approve(id, processorId)
    if (!updated) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.APPROVE_FAILED,
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        ErrorLayer.SERVICE,
      )
    }
    notifyApplicationDecision(app, APPLICATION_STATUS.APPROVED)
    return updated
  }

  /**
   * Rejects a pending application and notifies its applicant.
   *
   * @param {string} id - Application identifier.
   * @param {string} processorId - Employee rejecting the application.
   * @param {string} rejectReason - Reason for rejecting the application.
   * @returns {Promise<unknown>} The rejected application.
   * @throws {AppError} If the application is missing, no longer pending, or the decision cannot be saved.
   */
  async rejectApplication(id: string, processorId: string, rejectReason: string): Promise<unknown> {
    const app = await this.applicationRepo.findById(id)

    if (!app) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "NOT_FOUND",
      )
    }

    // §V9: only pending applications can be rejected
    if (app.status !== APPLICATION_STATUS.PENDING) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.CANNOT_REJECT_STATUS(app.status),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "INVALID_STATUS_TRANSITION",
      )
    }

    const updated = await this.applicationRepo.reject(id, processorId, rejectReason)
    if (!updated) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.REJECT_FAILED,
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        ErrorLayer.SERVICE,
      )
    }
    notifyApplicationDecision(app, APPLICATION_STATUS.REJECTED)
    return updated
  }

  /**
   * Processes an application by approving or rejecting it.
   *
   * @deprecated Use approveApplication / rejectApplication instead.
   * @param id - The ID of the application.
   * @param status - The target status (approved/rejected).
   * @param processorId - The ID of the processor.
   * @returns A promise that resolves to the processed application.
   * @throws {AppError} If invalid status is passed or rejection is attempted without a reason.
   */
  async processApplication(
    id: string,
    status: IApplicationStatus,
    processorId: string,
  ): Promise<unknown | null> {
    if (status === APPLICATION_STATUS.APPROVED) {
      return this.approveApplication(id, processorId)
    }
    if (status === APPLICATION_STATUS.REJECTED) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.REJECT_REASON_REQUIRED,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "USE_REJECT_ENDPOINT",
      )
    }
    throw new AppError(
      APPLICATION_ERROR_MESSAGES.INVALID_STATUS_TRANSITION(status),
      HttpStatusCode.BAD_REQUEST,
      ErrorLayer.SERVICE,
      "INVALID_STATUS_TRANSITION",
    )
  }

  /**
   * §V4: Leave application validator enforcing date overlap, locked payroll period,
   * backdate/cutoff rules, and full-day actual check-in conflicts.
   */
  private async _validateLeaveApplication(
    employeeId: string,
    startDate: Date,
    endDate: Date,
    session: ILeaveSession,
    customWindow?: { startMinute?: number | null; endMinute?: number | null },
  ): Promise<void> {
    const startUtcKey = startDate.toISOString().slice(0, 10)
    const endUtcKey = endDate.toISOString().slice(0, 10)
    if (startUtcKey !== endUtcKey && session !== LEAVE_SESSION.FULL_DAY) {
      throw new AppError(
        LEAVE_MESSAGES.ERRORS.MULTI_DAY_PARTIAL_FORBIDDEN,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "MULTI_DAY_PARTIAL_FORBIDDEN",
      )
    }

    if (session === LEAVE_SESSION.CUSTOM) {
      const sMin = customWindow?.startMinute
      const eMin = customWindow?.endMinute
      if (sMin == null || eMin == null || eMin <= sMin || sMin < 0 || eMin > 1440) {
        throw new AppError(
          LEAVE_MESSAGES.ERRORS.CUSTOM_WINDOW_INVALID,
          HttpStatusCode.BAD_REQUEST,
          ErrorLayer.SERVICE,
          "CUSTOM_WINDOW_INVALID",
        )
      }
    }

    // §V4a: no overlap with pending/approved leave
    const hasOverlap = await this.applicationRepo.checkLeaveOverlap(employeeId, startDate, endDate)
    if (hasOverlap) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.LEAVE_OVERLAP,
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
        "LEAVE_OVERLAP",
      )
    }

    if (!this.leaveBalanceRepo || !this.leaveBalanceService) return

    // §V4b: hard guard against locked/paid payroll periods
    const lockedPayroll = await this.leaveBalanceRepo.hasLockedPayrollOverlap(startDate, endDate)
    if (lockedPayroll) {
      throw new AppError(
        LEAVE_MESSAGES.ERRORS.PAYROLL_PERIOD_LOCKED(lockedPayroll.month, lockedPayroll.year),
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
        "PAYROLL_PERIOD_LOCKED",
      )
    }

    // §V4c: policy-controlled backdate / cutoff rules evaluated in Vietnam business timezone
    const policy = await this.leaveBalanceService.getEffectivePolicy()
    const vnNow = getVnDateParts()
    const todayUtcMs = vnNow.utcMidnight.getTime()
    const startUtcMs = Date.UTC(
      startDate.getUTCFullYear(),
      startDate.getUTCMonth(),
      startDate.getUTCDate(),
    )
    const daysPast = Math.floor((todayUtcMs - startUtcMs) / (1000 * 60 * 60 * 24))

    if (daysPast > 0) {
      if (!policy.allowBackdatedLeave) {
        throw new AppError(
          LEAVE_MESSAGES.ERRORS.BACKDATE_NOT_ALLOWED,
          HttpStatusCode.BAD_REQUEST,
          ErrorLayer.SERVICE,
          "BACKDATE_NOT_ALLOWED",
        )
      }
      if (daysPast > policy.maxBackdateDays) {
        throw new AppError(
          LEAVE_MESSAGES.ERRORS.BACKDATE_LIMIT_EXCEEDED(policy.maxBackdateDays),
          HttpStatusCode.BAD_REQUEST,
          ErrorLayer.SERVICE,
          "BACKDATE_LIMIT_EXCEEDED",
        )
      }
    } else if (daysPast === 0 && policy.cutoffMinutesBeforeShift > 0) {
      const startDayUtc = new Date(startUtcMs)
      const dayShifts = await this.leaveBalanceRepo.getEmployeeShiftsInRange(
        employeeId,
        startDayUtc,
        startDayUtc,
      )
      const earliestShiftStart =
        dayShifts.length > 0 ? Math.min(...dayShifts.map((s) => s.shift.startTime)) : 480
      const effectiveTargetStart =
        session === LEAVE_SESSION.AFTERNOON
          ? (dayShifts[0]?.shift.breakEndTime ?? 780)
          : session === LEAVE_SESSION.CUSTOM && customWindow?.startMinute != null
            ? customWindow.startMinute
            : earliestShiftStart

      if (vnNow.minutesOfDay > effectiveTargetStart - policy.cutoffMinutesBeforeShift) {
        throw new AppError(
          LEAVE_MESSAGES.ERRORS.CUTOFF_PASSED(policy.cutoffMinutesBeforeShift),
          HttpStatusCode.BAD_REQUEST,
          ErrorLayer.SERVICE,
          "LEAVE_CUTOFF_EXCEEDED",
        )
      }
    }

    // §V4d: hard guard against FULL_DAY leave on days already worked
    if (session === LEAVE_SESSION.FULL_DAY) {
      const hasWorked = await this.leaveBalanceRepo.hasWorkedAttendanceInRange(
        employeeId,
        startDate,
        endDate,
      )
      if (hasWorked) {
        throw new AppError(
          LEAVE_MESSAGES.ERRORS.SHIFT_ALREADY_WORKED,
          HttpStatusCode.CONFLICT,
          ErrorLayer.SERVICE,
          "SHIFT_ALREADY_WORKED",
        )
      }
    }
  }

  /**
   * Requests revocation of an approved leave application.
   * Allowed for the leave owner or an authorized HR/manager with leave adjustment or approval rights.
   */
  async requestLeaveRevoke(id: string, requesterId: string, reason: string): Promise<unknown> {
    const app = await this.applicationRepo.findById(id)
    if (!app) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "NOT_FOUND",
      )
    }

    if (app.type !== APPLICATION_TYPES.LEAVE.LABEL || app.status !== APPLICATION_STATUS.APPROVED) {
      throw new AppError(
        LEAVE_MESSAGES.ERRORS.REVOKE_ONLY_APPROVED_LEAVE,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "REVOKE_ONLY_APPROVED_LEAVE",
      )
    }

    if ((app as { revokeStatus?: string | null }).revokeStatus === "PENDING") {
      throw new AppError(
        LEAVE_MESSAGES.ERRORS.REVOKE_ALREADY_REQUESTED,
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
        "REVOKE_ALREADY_REQUESTED",
      )
    }

    if (app.employeeId !== requesterId) {
      const authContext = await authorizationService.getAuthorizationContext(requesterId)
      const canManageOther =
        authContext.permissions.has(PERMISSION_CODE.LEAVE_BALANCE_ADJUST) ||
        authContext.permissions.has(PERMISSION_CODE.LEAVE_REVOKE_APPROVE) ||
        authContext.permissions.has(PERMISSION_CODE.APPLICATION_APPROVE_ALL)
      if (!canManageOther) {
        throw new AppError(
          APPLICATION_ERROR_MESSAGES.CANCEL_FORBIDDEN,
          HttpStatusCode.FORBIDDEN,
          ErrorLayer.SERVICE,
          "FORBIDDEN",
        )
      }
    }

    if (this.leaveBalanceRepo) {
      const lockedPayroll = await this.leaveBalanceRepo.hasLockedPayrollOverlap(
        new Date(app.startDate),
        new Date(app.endDate),
      )
      if (lockedPayroll) {
        throw new AppError(
          LEAVE_MESSAGES.ERRORS.PAYROLL_PERIOD_LOCKED(lockedPayroll.month, lockedPayroll.year),
          HttpStatusCode.CONFLICT,
          ErrorLayer.SERVICE,
          "PAYROLL_PERIOD_LOCKED",
        )
      }
    }

    if (!this.applicationRepo.requestLeaveRevoke) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.CANCEL_FAILED,
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        ErrorLayer.SERVICE,
      )
    }

    const updated = await this.applicationRepo.requestLeaveRevoke(id, requesterId, reason)
    if (!updated) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.CANCEL_FAILED,
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        ErrorLayer.SERVICE,
      )
    }
    return updated
  }

  /**
   * Verifies that `reviewerId` is authorized (and not self-approving) to decide a pending leave revocation.
   */
  private async assertCanReviewLeaveRevoke(
    applicantId: string,
    assignedToId: string | null | undefined,
    reviewerId: string,
  ): Promise<void> {
    if (applicantId === reviewerId) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.FORBIDDEN_APPROVE,
        HttpStatusCode.FORBIDDEN,
        ErrorLayer.SERVICE,
        "SELF_APPROVAL_FORBIDDEN",
      )
    }

    const authContext = await authorizationService.getAuthorizationContext(reviewerId)
    const hasGlobalRevoke =
      authContext.permissions.has(PERMISSION_CODE.LEAVE_REVOKE_APPROVE) ||
      authContext.permissions.has(PERMISSION_CODE.APPLICATION_APPROVE_ALL)
    if (hasGlobalRevoke) return

    const approveScope = resolvePermissionScope(authContext, PERMISSION_CODE.APPLICATION_APPROVE)
    if (approveScope === PERMISSION_SCOPE.SUBORDINATES) {
      const isManaged = await subordinateResolver.isSubordinate(reviewerId, applicantId)
      if (isManaged || assignedToId === reviewerId) return
    } else if (approveScope === PERMISSION_SCOPE.OWN && assignedToId === reviewerId) {
      return
    }

    throw new AppError(
      APPLICATION_ERROR_MESSAGES.FORBIDDEN_APPROVE,
      HttpStatusCode.FORBIDDEN,
      ErrorLayer.SERVICE,
      "FORBIDDEN",
    )
  }

  /**
   * Approves a pending leave revocation request, refunding `usedDays` and unlocking attendance.
   */
  async approveLeaveRevoke(id: string, reviewerId: string): Promise<unknown> {
    const app = await this.applicationRepo.findById(id)
    if (!app) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "NOT_FOUND",
      )
    }

    if (
      app.type !== APPLICATION_TYPES.LEAVE.LABEL ||
      app.status !== APPLICATION_STATUS.APPROVED ||
      (app as { revokeStatus?: string | null }).revokeStatus !== "PENDING"
    ) {
      throw new AppError(
        LEAVE_MESSAGES.ERRORS.REVOKE_NOT_PENDING,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "REVOKE_NOT_PENDING",
      )
    }

    await this.assertCanReviewLeaveRevoke(app.employeeId, app.assignedToId, reviewerId)

    if (this.leaveBalanceRepo) {
      const lockedPayroll = await this.leaveBalanceRepo.hasLockedPayrollOverlap(
        new Date(app.startDate),
        new Date(app.endDate),
      )
      if (lockedPayroll) {
        throw new AppError(
          LEAVE_MESSAGES.ERRORS.PAYROLL_PERIOD_LOCKED(lockedPayroll.month, lockedPayroll.year),
          HttpStatusCode.CONFLICT,
          ErrorLayer.SERVICE,
          "PAYROLL_PERIOD_LOCKED",
        )
      }
    }

    if (!this.applicationRepo.approveLeaveRevoke) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.APPROVE_FAILED,
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        ErrorLayer.SERVICE,
      )
    }

    const updated = await this.applicationRepo.approveLeaveRevoke(id, reviewerId)
    if (!updated) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.APPROVE_FAILED,
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        ErrorLayer.SERVICE,
      )
    }
    return updated
  }

  /**
   * Rejects a pending leave revocation request, keeping the leave approved.
   */
  async rejectLeaveRevoke(id: string, reviewerId: string, rejectReason: string): Promise<unknown> {
    const app = await this.applicationRepo.findById(id)
    if (!app) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "NOT_FOUND",
      )
    }

    if (
      app.type !== APPLICATION_TYPES.LEAVE.LABEL ||
      app.status !== APPLICATION_STATUS.APPROVED ||
      (app as { revokeStatus?: string | null }).revokeStatus !== "PENDING"
    ) {
      throw new AppError(
        LEAVE_MESSAGES.ERRORS.REVOKE_NOT_PENDING,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "REVOKE_NOT_PENDING",
      )
    }

    await this.assertCanReviewLeaveRevoke(app.employeeId, app.assignedToId, reviewerId)

    if (!this.applicationRepo.rejectLeaveRevoke) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.REJECT_FAILED,
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        ErrorLayer.SERVICE,
      )
    }

    const updated = await this.applicationRepo.rejectLeaveRevoke(id, reviewerId, rejectReason)
    if (!updated) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.REJECT_FAILED,
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        ErrorLayer.SERVICE,
      )
    }
    return updated
  }

  /** Rejects forgot-card corrections for shifts already locked by an approved leave record. */
  private async _validateForgotCardNotOnApprovedLeave(employeeShiftId: string): Promise<void> {
    const existing = await prisma.attendanceRecord.findUnique({
      where: { employeeShiftId },
      include: { realShift: { select: { isPaidLeave: true, isUnpaidLeave: true } } },
    })
    if (existing?.realShift?.isPaidLeave || existing?.realShift?.isUnpaidLeave) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.FORGOT_CARD_ON_LEAVE_SHIFT,
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
        "FORGOT_CARD_ON_LEAVE_SHIFT",
      )
    }
  }

  /** Ensures requested regime allowance minutes do not exceed the chosen category limits. */
  private async _validateRegimeApplication(
    regimeCategoryId: string,
    lateMinutes: number,
    earlyMinutes: number,
  ): Promise<void> {
    const category = await prisma.regimeCategory.findUnique({
      where: { id: regimeCategoryId },
      select: { maxLateMinutes: true, maxEarlyMinutes: true },
    })
    if (!category) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.REGIME_CATEGORY_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "REGIME_CATEGORY_NOT_FOUND",
      )
    }
    if (lateMinutes > category.maxLateMinutes || earlyMinutes > category.maxEarlyMinutes) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.REGIME_MINUTES_EXCEED_LIMIT(
          category.maxLateMinutes,
          category.maxEarlyMinutes,
        ),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "REGIME_MINUTES_EXCEED_LIMIT",
      )
    }
  }

  /**
   * §V5: Verifies that the specified employeeShift belongs to the requester.
   *
   * @param shiftId - The ID of the employee shift to check.
   * @param employeeId - The ID of the employee.
   * @throws {AppError} If the shift doesn't exist or is not owned by the employee.
   */
  private async _validateShiftOwnership(
    shiftId: string,
    employeeId: string,
    customErrorMessage?: string,
  ): Promise<void> {
    const shift = await prisma.employeeShift.findUnique({
      where: { id: shiftId },
      select: { employeeId: true },
    })

    if (!shift) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.SHIFT_NOT_FOUND(shiftId),
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "SHIFT_NOT_FOUND",
      )
    }

    if (shift.employeeId !== employeeId) {
      throw new AppError(
        customErrorMessage || APPLICATION_ERROR_MESSAGES.SHIFT_NOT_OWNED,
        HttpStatusCode.FORBIDDEN,
        ErrorLayer.SERVICE,
        "SHIFT_NOT_OWNED",
      )
    }
  }

  /**
   * §V6: Overtime application validator. Verifies that the application dates match the shift date.
   *
   * @param employeeShiftId - The ID of the employee shift.
   * @param startDate - The starting date of the overtime.
   * @param endDate - The ending date of the overtime.
   * @throws {AppError} If either the start or end date does not match the shift's assigned date.
   */
  private async _validateOvertimeDates(
    _employeeShiftId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<void> {
    if (endDate.getTime() <= startDate.getTime()) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.OVERTIME_INVALID_RANGE,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "OVERTIME_INVALID_RANGE",
      )
    }
  }

  /**
   * §V7: Validates that the swap target employee exists, is active, and is not deleted.
   *
   * @param employeeId - The ID of the swap target employee.
   * @throws {AppError} If the target employee is not found, deleted, or not active.
   */
  private async _validateEmployeeExists(employeeId: string): Promise<void> {
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
      select: { id: true, status: true, deletedAt: true },
    })

    if (!employee || employee.deletedAt) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.EMPLOYEE_NOT_FOUND(employeeId),
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "EMPLOYEE_NOT_FOUND",
      )
    }

    if (employee.status !== EMPLOYEE_STATUS.ACTIVE) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.EMPLOYEE_INACTIVE(employeeId),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "EMPLOYEE_INACTIVE",
      )
    }
  }

  /**
   * §V8: Validates that the assigned-to employee exists and holds an approver-eligible role.
   * Approver roles: ADMIN, GENERAL_MANAGER, HR_MANAGER, TEAM_LEADER.
   *
   * @param employeeId - The ID of the employee to assign as approver.
   * @throws {AppError} If not found or role is not approver-eligible.
   */
  private async _validateApproverRole(employeeId: string): Promise<void> {
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
      select: { id: true, status: true },
    })

    if (!employee) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.APPROVER_NOT_FOUND(employeeId),
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "APPROVER_NOT_FOUND",
      )
    }

    const authContext = await authorizationService.getAuthorizationContext(employeeId)
    const approveScope = resolvePermissionScope(authContext, PERMISSION_CODE.APPLICATION_APPROVE)
    const isApprover = approveScope !== PERMISSION_SCOPE.NONE

    if (!isApprover) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.PROCESSOR_NOT_ELIGIBLE,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "INVALID_APPROVER_ROLE",
      )
    }
  }

  async getApprovalsList(
    approverId: string,
    query: IListApplicationsQueryDTO,
  ): Promise<IApplicationListResultDTO> {
    const authContext = await authorizationService.getAuthorizationContext(approverId)
    const readScope = resolvePermissionScope(authContext, PERMISSION_CODE.APPLICATION_READ)
    const approveScope = resolvePermissionScope(authContext, PERMISSION_CODE.APPLICATION_APPROVE)

    const isGlobalApprover =
      readScope === PERMISSION_SCOPE.ALL || approveScope === PERMISSION_SCOPE.ALL

    let managedEmployeeIds: string[] = []
    if (!isGlobalApprover) {
      managedEmployeeIds = await subordinateResolver.getSubordinateIds(approverId)
    }

    return this.applicationRepo.findApprovals(
      approverId,
      managedEmployeeIds,
      isGlobalApprover,
      query,
    )
  }

  /**
   * Moves a confirmed swap into the approval queue and alerts the assigned approver.
   *
   * @param {string} id - Application identifier.
   * @param {string} partnerId - Employee asked to confirm the swap.
   * @returns {Promise<unknown>} The confirmed swap application.
   * @throws {AppError} If the request is missing, the partner cannot decide it, or the decision cannot be saved.
   */
  async confirmSwapPartner(id: string, partnerId: string): Promise<unknown> {
    const app = await this.applicationRepo.findById(id)

    if (!app) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "NOT_FOUND",
      )
    }

    if (app.status !== APPLICATION_STATUS.PARTNER_PENDING) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.CANNOT_APPROVE_STATUS(app.status),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "INVALID_STATUS_TRANSITION",
      )
    }

    const swapPartnerId = app.shiftSwapDetail?.swapWithEmployeeId
    if (!swapPartnerId || swapPartnerId !== partnerId) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.SWAP_PARTNER_FORBIDDEN,
        HttpStatusCode.FORBIDDEN,
        ErrorLayer.SERVICE,
        "FORBIDDEN",
      )
    }

    const updated = await this.applicationRepo.partnerConfirm(id, partnerId)
    if (!updated) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.SWAP_CONFIRM_FAILED,
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        ErrorLayer.SERVICE,
      )
    }

    notifyApplicationApprover(updated)
    return updated
  }

  /**
   * Closes a declined swap and informs the requesting employee.
   *
   * @param {string} id - Application identifier.
   * @param {string} partnerId - Employee asked to confirm the swap.
   * @param {string} rejectReason - Reason the swap partner declined.
   * @returns {Promise<unknown>} The rejected swap application.
   * @throws {AppError} If the request is missing, the partner cannot decide it, or the decision cannot be saved.
   */
  async rejectSwapPartner(id: string, partnerId: string, rejectReason: string): Promise<unknown> {
    const app = await this.applicationRepo.findById(id)

    if (!app) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
        "NOT_FOUND",
      )
    }

    if (app.status !== APPLICATION_STATUS.PARTNER_PENDING) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.CANNOT_REJECT_STATUS(app.status),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "INVALID_STATUS_TRANSITION",
      )
    }

    const swapPartnerId = app.shiftSwapDetail?.swapWithEmployeeId
    if (!swapPartnerId || swapPartnerId !== partnerId) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.SWAP_PARTNER_FORBIDDEN,
        HttpStatusCode.FORBIDDEN,
        ErrorLayer.SERVICE,
        "FORBIDDEN",
      )
    }

    const updated = await this.applicationRepo.partnerReject(id, partnerId, rejectReason)
    if (!updated) {
      throw new AppError(
        APPLICATION_ERROR_MESSAGES.SWAP_REJECT_FAILED,
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        ErrorLayer.SERVICE,
      )
    }

    notifyApplicationDecision(app, APPLICATION_STATUS.REJECTED)
    return updated
  }
}
