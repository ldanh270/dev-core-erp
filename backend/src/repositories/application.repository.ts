import { APPLICATION_TYPES } from "@/configs/entities/attendance.config.ts"
import { type ILeaveSession, LEAVE_SESSION } from "@/configs/entities/leave.config.ts"
import { APPLICATION_ERROR_MESSAGES } from "@/configs/messages/application.message.ts"
import { ATTENDANCE_TIME_RULES } from "@/configs/rules/attendance.config.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  IApplicationEntity,
  IApplicationListResultDTO,
  IApplicationRepository,
  IAttendanceMetricsDTO,
  IListApplicationsQueryDTO,
  ISubmitApplicationDTO,
} from "@/types/attendance.types.ts"
import { computeAttendanceMetrics } from "@/utils/attendance/attendance-metrics.util.ts"
import {
  getMinutesFromDateTime,
  getShiftDateTimes,
  isActualShiftMatched,
} from "@/utils/attendance/attendance-shift.util.ts"
import { AppError } from "@/utils/error.util.ts"
import { logger } from "@/utils/logger.util.ts"

import {
  ApplicationStatus,
  ApplicationType,
  AttendanceStatus,
  HolidayScope,
  LeaveSession,
  Prisma,
  PrismaClient,
  RegimeType,
} from "@prisma/client"

import { BaseRepository } from "./base.repository.ts"

// Shared include shape — returns all detail relations + employee info
const APPLICATION_INCLUDE = {
  employee: {
    select: { id: true, fullName: true, email: true, position: true, avatarUrl: true },
  },
  assignedTo: { select: { id: true, fullName: true } },
  approvedBy: { select: { id: true, fullName: true } },
  leaveDetail: true,
  leaveAllocations: true,
  overtimeDetail: { include: { employeeShift: { include: { shift: true } } } },
  workFromHomeDetail: true,
  shiftSwapDetail: {
    include: {
      employeeShift: { include: { shift: true } },
      workingShift: true,
      swapWithEmployee: { select: { id: true, fullName: true } },
      swapWithShift: { include: { shift: true } },
    },
  },
  businessTripDetail: true,
  lateEarlyDetail: { include: { employeeShift: { include: { shift: true } } } },
  regimeDetail: { include: { regimeCategory: true } },
  forgotCardDetail: { include: { employeeShift: { include: { shift: true } } } },
  recruitmentDetail: true,
} as const

const APPLICATION_LIST_SELECT = {
  id: true,
  employeeId: true,
  type: true,
  status: true,
  createdAt: true,
  employee: { select: { id: true, fullName: true } },
  assignedTo: { select: { id: true, fullName: true } },
  approvedBy: { select: { id: true, fullName: true } },
} as const

export class PrismaApplicationRepository extends BaseRepository implements IApplicationRepository {
  constructor(prisma: PrismaClient) {
    super(prisma)
  }

  /**
   * Stores an application with its type-specific details and initial workflow status.
   *
   * @param {ISubmitApplicationDTO} data - Application details and optional routing information.
   * @returns {Promise<IApplicationEntity>} The saved application and its associated details.
   */
  async submit(data: ISubmitApplicationDTO): Promise<IApplicationEntity> {
    const { employeeId, type, startDate, endDate, reason, note, assignedToId, detail } = data

    const initialStatus = this.getInitialStatus(data)

    return this.prisma.application.create({
      data: {
        employeeId,
        type: type as ApplicationType,
        status: initialStatus,
        startDate: new Date(startDate),
        endDate: new Date(endDate ?? startDate),
        reason,
        note,
        assignedToId: assignedToId ?? null,
        ...this._buildDetailCreate(data),
      },
      include: APPLICATION_INCLUDE,
    })
  }

  /**
   * Stores a batch of applications in one transaction.
   *
   * @param {ISubmitApplicationDTO[]} data - Applications to submit together.
   * @returns {Promise<IApplicationEntity[]>} The saved applications and their associated details.
   */
  async submitBulk(data: ISubmitApplicationDTO[]): Promise<IApplicationEntity[]> {
    const creates = data.map((item) => {
      const { employeeId, type, startDate, endDate, reason, note, assignedToId } = item

      const initialStatus = this.getInitialStatus(item)

      return this.prisma.application.create({
        data: {
          employeeId,
          type: type as ApplicationType,
          status: initialStatus,
          startDate: new Date(startDate),
          endDate: new Date(endDate ?? startDate),
          reason,
          note,
          assignedToId: assignedToId ?? null,
          ...this._buildDetailCreate(item),
        },
        include: APPLICATION_INCLUDE,
      })
    })

    return this.prisma.$transaction(creates)
  }

  /**
   * Requires partner confirmation only when the shift swap names a colleague.
   *
   * @param {ISubmitApplicationDTO} data - Application details used to determine its first workflow step.
   * @returns {ApplicationStatus} The initial workflow status.
   */
  private getInitialStatus(data: ISubmitApplicationDTO): ApplicationStatus {
    const requiresPartner =
      data.type === ApplicationType.SHIFT_SWAP && Boolean(data.detail.swapWithEmployeeId)
    return requiresPartner ? ApplicationStatus.PARTNER_PENDING : ApplicationStatus.PENDING
  }

  /**
   * Finds a single application by its unique identifier.
   *
   * @param id - The application ID.
   * @returns A promise that resolves to the application details or null if not found.
   */
  async findById(id: string): Promise<IApplicationEntity | null> {
    return this.prisma.application.findUnique({
      where: { id },
      include: APPLICATION_INCLUDE,
    })
  }

  /**
   * Retrieves a paginated list of applications for a specific employee.
   *
   * @param employeeId - The employee's ID.
   * @param query - The pagination and filter parameters.
   * @returns A promise that resolves to the matching applications and total count.
   */
  async findByEmployee(
    employeeId: string,
    query: IListApplicationsQueryDTO,
  ): Promise<IApplicationListResultDTO> {
    const where = this._buildWhere({ ...query, employeeId })
    const statsWhere = this._buildWhere({ ...query, status: undefined, employeeId })
    return this._paginate(where, statsWhere, query)
  }

  /**
   * Retrieves a paginated list of all applications in the database, with filters.
   *
   * @param query - The pagination and filter parameters.
   * @returns A promise that resolves to the matching applications and total count.
   */
  async findAll(query: IListApplicationsQueryDTO): Promise<IApplicationListResultDTO> {
    const where = this._buildWhere(query)
    const statsWhere = this._buildWhere({ ...query, status: undefined })
    return this._paginate(where, statsWhere, query)
  }

  /**
   * Retrieves a paginated list of applications that the specified approver can approve.
   */
  async findApprovals(
    approverId: string,
    managedEmployeeIds: string[],
    isGlobalApprover: boolean,
    query: IListApplicationsQueryDTO,
  ): Promise<IApplicationListResultDTO> {
    const baseWhere = this._buildWhere(query)

    // Swap partner condition: partner_pending shift_swap where approverId is the swap target
    const partnerPendingCondition = {
      status: ApplicationStatus.PARTNER_PENDING,
      shiftSwapDetail: { swapWithEmployeeId: approverId },
    }

    const assignedOrManaged = [
      { assignedToId: approverId },
      ...(managedEmployeeIds.length > 0 ? [{ employeeId: { in: managedEmployeeIds } }] : []),
    ]

    let where: Record<string, unknown> = {}

    if (query.status === ApplicationStatus.PENDING) {
      const { status, ...restWhere } = baseWhere
      where = {
        ...restWhere,
        OR: [
          {
            status: ApplicationStatus.PENDING,
            OR: assignedOrManaged,
          },
          partnerPendingCondition,
        ],
      }
    } else {
      where = {
        ...baseWhere,
        OR: assignedOrManaged,
      }
    }

    const statsWhere = {
      ...this._buildWhere({ ...query, status: undefined }),
      OR: [
        ...assignedOrManaged,
        {
          status: ApplicationStatus.PARTNER_PENDING,
          shiftSwapDetail: { swapWithEmployeeId: approverId },
        },
      ],
    }
    return this._paginate(where, statsWhere, query)
  }

  /**
   * Cancels a pending application if it belongs to the specified employee.
   *
   * @param id - The application ID.
   * @param employeeId - The ID of the employee owning the application.
   * @returns A promise that resolves to the updated application, or null if update failed.
   */
  async cancel(id: string, employeeId: string): Promise<IApplicationEntity | null> {
    try {
      return await this.prisma.application.update({
        where: {
          id,
          employeeId,
          status: ApplicationStatus.PENDING, // DB-level guard
        },
        data: { status: ApplicationStatus.CANCELLED },
        include: APPLICATION_INCLUDE,
      })
    } catch {
      return null // record not found or status guard failed
    }
  }

  /**
   * Approves a pending application and commits its related workflow changes together.
   *
   * @param {string} id - Application identifier.
   * @param {string} approvedBy - Employee who approved the application.
   * @returns {Promise<IApplicationEntity | null>} The approved application, or null if the decision could not be recorded.
   */
  async approve(id: string, approvedBy: string): Promise<IApplicationEntity | null> {
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          // 1. Fetch application to check type and details
          const app = await tx.application.findUnique({
            where: { id, status: ApplicationStatus.PENDING },
            include: APPLICATION_INCLUDE,
          })

          if (!app) return null

          // 2. Execute side-effects
          if (app.type === ApplicationType.SHIFT_SWAP && app.shiftSwapDetail) {
            const detail = app.shiftSwapDetail
            if (detail.swapWithShiftId && detail.swapWithEmployeeId) {
              // Swapping two existing employee shifts
              const shift1 = await tx.employeeShift.findUnique({
                where: { id: detail.employeeShiftId },
              })
              const shift2 = await tx.employeeShift.findUnique({
                where: { id: detail.swapWithShiftId },
              })

              if (shift1 && shift2) {
                const tempDate = new Date(Date.now() + 1000000 + (Date.now() % 100000))
                // Step 1: Move shift1 to a temp date to avoid unique constraint violations [employeeId, assignedDate]
                await tx.employeeShift.update({
                  where: { id: shift1.id },
                  data: { assignedDate: tempDate },
                })
                // Step 2: Update shift2 with shift1's original shiftId and date
                await tx.employeeShift.update({
                  where: { id: shift2.id },
                  data: { shiftId: shift1.shiftId, assignedDate: shift1.assignedDate },
                })
                // Step 3: Update shift1 with shift2's original shiftId and date
                await tx.employeeShift.update({
                  where: { id: shift1.id },
                  data: { shiftId: shift2.shiftId, assignedDate: shift2.assignedDate },
                })
              }
            } else if (detail.workingShiftId) {
              // Swapping to a different working shift on the same day
              await tx.employeeShift.update({
                where: { id: detail.employeeShiftId },
                data: { shiftId: detail.workingShiftId },
              })
            }
          } else if (app.type === ApplicationType.OVERTIME && app.overtimeDetail) {
            const detail = app.overtimeDetail
            const start = new Date(app.startDate).getTime()
            const end = new Date(app.endDate).getTime()
            const minutes = Math.max(
              0,
              Math.round((end - start) / ATTENDANCE_TIME_RULES.MILLISECONDS_PER_MINUTE),
            )

            if (minutes > 0) {
              const shift = await tx.employeeShift.findUnique({
                where: { id: detail.employeeShiftId },
              })
              if (shift) {
                await tx.attendanceRecord.upsert({
                  where: { employeeShiftId: shift.id },
                  create: {
                    employeeId: shift.employeeId,
                    employeeShiftId: shift.id,
                    date: shift.assignedDate,
                    status: AttendanceStatus.OVERTIME,
                    overtimeMinutes: minutes,
                  },
                  update: {
                    overtimeMinutes: { increment: minutes },
                  },
                })
              }
            }
          } else if (app.type === ApplicationType.FORGOT_CARD && app.forgotCardDetail) {
            const detail = app.forgotCardDetail
            const shift = await tx.employeeShift.findUnique({
              where: { id: detail.employeeShiftId },
              include: { shift: true },
            })
            if (shift) {
              const existingRecord = await tx.attendanceRecord.findUnique({
                where: { employeeShiftId: shift.id },
              })

              const newCheckInAt = detail.checkInAt
                ? new Date(detail.checkInAt)
                : (existingRecord?.checkInAt ?? null)
              const newCheckOutAt = detail.checkOutAt
                ? new Date(detail.checkOutAt)
                : (existingRecord?.checkOutAt ?? null)

              let metrics: IAttendanceMetricsDTO = {
                status: AttendanceStatus.ON_TIME,
                lateMinutes: 0,
                earlyLeaveMinutes: 0,
                overtimeMinutes: 0,
                totalWorkMinutes: 0,
              }

              if (newCheckInAt && newCheckOutAt) {
                const tempRecord = {
                  checkInAt: newCheckInAt,
                  date: shift.assignedDate,
                }
                metrics = computeAttendanceMetrics(tempRecord, shift.shift, newCheckOutAt)
              } else if (newCheckInAt && !newCheckOutAt) {
                const gracePeriod = shift.shift.gracePeriodMinutes ?? 0
                const { start: scheduledStart } = getShiftDateTimes(
                  new Date(shift.assignedDate),
                  shift.shift,
                )
                const minutesLate = Math.max(
                  0,
                  Math.round(
                    (newCheckInAt.getTime() - scheduledStart.getTime()) /
                      ATTENDANCE_TIME_RULES.MILLISECONDS_PER_MINUTE,
                  ) - gracePeriod,
                )
                metrics = {
                  status: minutesLate > 0 ? AttendanceStatus.LATE : AttendanceStatus.ON_TIME,
                  lateMinutes: minutesLate,
                  earlyLeaveMinutes: 0,
                  overtimeMinutes: 0,
                  totalWorkMinutes: 0,
                }
              }

              const record = await tx.attendanceRecord.upsert({
                where: { employeeShiftId: shift.id },
                create: {
                  employeeId: shift.employeeId,
                  employeeShiftId: shift.id,
                  date: shift.assignedDate,
                  checkInAt: newCheckInAt,
                  checkOutAt: newCheckOutAt,
                  status: metrics.status ?? AttendanceStatus.ON_TIME,
                  lateMinutes: metrics.lateMinutes ?? 0,
                  earlyLeaveMinutes: metrics.earlyLeaveMinutes ?? 0,
                  overtimeMinutes: metrics.overtimeMinutes ?? 0,
                  totalWorkMinutes: metrics.totalWorkMinutes ?? 0,
                  correctedByApplicationId: app.id,
                },
                update: {
                  checkInAt: newCheckInAt,
                  checkOutAt: newCheckOutAt,
                  status: metrics.status ?? AttendanceStatus.ON_TIME,
                  lateMinutes: metrics.lateMinutes ?? 0,
                  earlyLeaveMinutes: metrics.earlyLeaveMinutes ?? 0,
                  overtimeMinutes: metrics.overtimeMinutes ?? 0,
                  totalWorkMinutes: metrics.totalWorkMinutes ?? 0,
                  correctedByApplicationId: app.id,
                },
              })

              if (newCheckInAt && newCheckOutAt) {
                const actualStartTime = getMinutesFromDateTime(newCheckInAt)
                const actualEndTime = getMinutesFromDateTime(newCheckOutAt)
                await tx.realShift.upsert({
                  where: { attendanceRecordId: record.id },
                  update: {
                    actualStartTime: actualStartTime ?? 0,
                    actualEndTime: actualEndTime ?? 0,
                    isMatched: isActualShiftMatched(
                      actualStartTime ?? 0,
                      actualEndTime ?? 0,
                      shift.shift,
                    ),
                  },
                  create: {
                    employeeId: shift.employeeId,
                    attendanceRecordId: record.id,
                    date: shift.assignedDate,
                    actualStartTime: actualStartTime ?? 0,
                    actualEndTime: actualEndTime ?? 0,
                    isMatched: isActualShiftMatched(
                      actualStartTime ?? 0,
                      actualEndTime ?? 0,
                      shift.shift,
                    ),
                  },
                })
              }
            }
          } else if (app.type === ApplicationType.LEAVE && app.leaveDetail) {
            const isPaidLeave = app.leaveDetail.regimeType === RegimeType.PAID
            const session = app.leaveDetail.session as ILeaveSession

            // 2a. Lock and consume leave balance rows sorted by year ASC to avoid deadlocks.
            if (isPaidLeave && app.leaveAllocations.length > 0) {
              const sortedAllocations = [...app.leaveAllocations].sort((a, b) => a.year - b.year)
              for (const alloc of sortedAllocations) {
                const allocDays = Number(alloc.days)
                if (allocDays <= 0) continue
                const lockedRows = await tx.$queryRaw<
                  Array<{ totalDays: Prisma.Decimal; usedDays: Prisma.Decimal }>
                >`
                  SELECT "totalDays", "usedDays"
                  FROM "EmployeeLeaveBalance"
                  WHERE "employeeId" = ${app.employeeId} AND "year" = ${alloc.year}
                  FOR UPDATE
                `
                if (lockedRows[0]) {
                  const totalDays = Number(lockedRows[0].totalDays)
                  const usedDays = Number(lockedRows[0].usedDays)
                  if (usedDays + allocDays > totalDays) {
                    throw new AppError(
                      APPLICATION_ERROR_MESSAGES.INSUFFICIENT_LEAVE_BALANCE(
                        totalDays,
                        usedDays,
                        allocDays,
                      ),
                      HttpStatusCode.BAD_REQUEST,
                      ErrorLayer.SERVICE,
                      "INSUFFICIENT_LEAVE_BALANCE",
                    )
                  }
                  await tx.employeeLeaveBalance.update({
                    where: {
                      employeeId_year: { employeeId: app.employeeId, year: alloc.year },
                    },
                    data: { usedDays: { increment: allocDays } },
                  })
                }
              }
            }

            // 2b. Sync AttendanceRecord + RealShift for scheduled shifts (never overwriting actual check-ins).
            const startUtc = new Date(
              Date.UTC(
                app.startDate.getUTCFullYear(),
                app.startDate.getUTCMonth(),
                app.startDate.getUTCDate(),
              ),
            )
            const endUtc = new Date(
              Date.UTC(
                app.endDate.getUTCFullYear(),
                app.endDate.getUTCMonth(),
                app.endDate.getUTCDate(),
              ),
            )
            const isSingleDay = startUtc.getTime() === endUtc.getTime()
            const isHalfDay = isSingleDay && session !== LEAVE_SESSION.FULL_DAY

            const [employee, shifts, holidays] = await Promise.all([
              tx.employee.findUnique({
                where: { id: app.employeeId },
                select: { positionId: true },
              }),
              tx.employeeShift.findMany({
                where: {
                  employeeId: app.employeeId,
                  assignedDate: { gte: startUtc, lte: endUtc },
                },
                include: { shift: true },
              }),
              tx.holidayCalendar.findMany({
                where: { date: { gte: startUtc, lte: endUtc } },
                select: {
                  date: true,
                  scope: true,
                  positionId: true,
                  assignees: { select: { employeeId: true } },
                },
              }),
            ])

            const holidayKeys = new Set<string>()
            for (const h of holidays) {
              const applies =
                h.scope === HolidayScope.ALL ||
                (h.scope === HolidayScope.POSITION &&
                  Boolean(employee?.positionId) &&
                  h.positionId === employee?.positionId) ||
                (h.scope === HolidayScope.EMPLOYEES &&
                  h.assignees.some((a) => a.employeeId === app.employeeId))
              if (applies) {
                holidayKeys.add(h.date.toISOString().slice(0, 10))
              }
            }

            for (const es of shifts) {
              const dateKey = es.assignedDate.toISOString().slice(0, 10)
              if (holidayKeys.has(dateKey)) continue

              const existingRecord = await tx.attendanceRecord.findUnique({
                where: { employeeShiftId: es.id },
              })
              if (existingRecord?.checkInAt) continue

              const rawWorkDay = Number(es.shift.workDayValue)
              const leaveWeight = isHalfDay
                ? Math.round((rawWorkDay / 2) * 100) / 100
                : Math.round(rawWorkDay * 100) / 100

              const record = await tx.attendanceRecord.upsert({
                where: { employeeShiftId: es.id },
                create: {
                  employeeId: app.employeeId,
                  employeeShiftId: es.id,
                  date: es.assignedDate,
                  status: AttendanceStatus.ABSENT,
                  note: isPaidLeave ? "PAID_LEAVE" : "UNPAID_LEAVE",
                  correctedByApplicationId: app.id,
                },
                update: {
                  status: AttendanceStatus.ABSENT,
                  note: isPaidLeave ? "PAID_LEAVE" : "UNPAID_LEAVE",
                  correctedByApplicationId: app.id,
                },
              })

              await tx.realShift.upsert({
                where: { attendanceRecordId: record.id },
                create: {
                  employeeId: app.employeeId,
                  attendanceRecordId: record.id,
                  date: es.assignedDate,
                  actualStartTime: es.shift.startTime,
                  actualEndTime: es.shift.endTime,
                  isMatched: false,
                  isPaidLeave,
                  isUnpaidLeave: !isPaidLeave,
                  leaveWorkDayValue: leaveWeight,
                },
                update: {
                  isPaidLeave,
                  isUnpaidLeave: !isPaidLeave,
                  leaveWorkDayValue: leaveWeight,
                },
              })
            }
          }

          // The pending guard rolls back side effects when another processor decides first.
          return await tx.application.update({
            where: { id, status: ApplicationStatus.PENDING },
            data: {
              status: ApplicationStatus.APPROVED,
              approvedById: approvedBy,
              approvedAt: new Date(),
              rejectReason: null,
            },
            include: APPLICATION_INCLUDE,
          })
        },
        { timeout: 15000, maxWait: 15000 },
      )
    } catch (err) {
      if (err instanceof AppError) throw err
      logger.error("[ApplicationRepository.approve] Failed:", err)
      return null
    }
  }

  /**
   * Records a rejection only if the application is still pending.
   *
   * @param {string} id - Application identifier.
   * @param {string} rejectedBy - Employee who rejected the application.
   * @param {string} [rejectReason] - Optional explanation for the decision.
   * @returns {Promise<IApplicationEntity | null>} The rejected application, or null if the decision could not be recorded.
   */
  async reject(
    id: string,
    rejectedBy: string,
    rejectReason?: string,
  ): Promise<IApplicationEntity | null> {
    try {
      return await this.prisma.application.update({
        where: { id, status: ApplicationStatus.PENDING },
        data: {
          status: ApplicationStatus.REJECTED,
          approvedById: rejectedBy,
          approvedAt: new Date(),
          rejectReason,
        },
        include: APPLICATION_INCLUDE,
      })
    } catch {
      return null
    }
  }

  /**
   * Partner (swap target) confirms the shift swap request.
   * Transitions status from partner_pending → pending so the manager can approve.
   */
  async partnerConfirm(id: string, partnerId: string): Promise<IApplicationEntity | null> {
    try {
      return await this.prisma.application.update({
        where: { id, status: ApplicationStatus.PARTNER_PENDING },
        data: {
          status: ApplicationStatus.PENDING,
          partnerApprovedById: partnerId,
          partnerApprovedAt: new Date(),
          partnerRejectReason: null,
        },
        include: APPLICATION_INCLUDE,
      })
    } catch {
      return null
    }
  }

  /**
   * Partner (swap target) rejects the shift swap request.
   * Transitions status from partner_pending → rejected.
   */
  async partnerReject(
    id: string,
    partnerId: string,
    rejectReason: string,
  ): Promise<IApplicationEntity | null> {
    try {
      return await this.prisma.application.update({
        where: { id, status: ApplicationStatus.PARTNER_PENDING },
        data: {
          status: ApplicationStatus.REJECTED,
          partnerApprovedById: partnerId,
          partnerApprovedAt: new Date(),
          partnerRejectReason: rejectReason,
        },
        include: APPLICATION_INCLUDE,
      })
    } catch {
      return null
    }
  }

  /**
   * Checks if an employee has any pending or approved leave applications overlapping with the specified range.
   *
   * @param employeeId - The employee's ID.
   * @param startDate - The starting date of the range.
   * @param endDate - The ending date of the range.
   * @param excludeId - Optional application ID to exclude from comparison.
   * @returns A promise that resolves to true if an overlap exists, false otherwise.
   */
  async checkLeaveOverlap(
    employeeId: string,
    startDate: string | Date,
    endDate: string | Date,
    excludeId?: string,
  ): Promise<boolean> {
    const existing = await this.prisma.application.findFirst({
      where: {
        employeeId,
        type: ApplicationType.LEAVE,
        status: { in: [ApplicationStatus.PENDING, ApplicationStatus.APPROVED] },
        // Overlap: existing.startDate <= endDate AND existing.endDate >= startDate
        startDate: { lte: new Date(endDate) },
        endDate: { gte: new Date(startDate) },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    })
    return existing !== null
  }

  /** Batch-checks which employees have pending or approved leave overlapping [startDate, endDate]. */
  async findLeaveOverlappingEmployees(
    employeeIds: string[],
    startDate: string | Date,
    endDate: string | Date,
  ): Promise<Set<string>> {
    if (employeeIds.length === 0) return new Set()

    const overlapping = await this.prisma.application.findMany({
      where: {
        employeeId: { in: employeeIds },
        type: ApplicationType.LEAVE,
        status: { in: [ApplicationStatus.PENDING, ApplicationStatus.APPROVED] },
        startDate: { lte: new Date(endDate) },
        endDate: { gte: new Date(startDate) },
      },
      distinct: ["employeeId"],
      select: { employeeId: true },
    })

    return new Set(overlapping.map((row) => row.employeeId))
  }

  /**
   * Atomically validates leave overlap, locks annual balance rows (`FOR UPDATE` sorted by year ASC),
   * verifies remaining days (including pending reservations), and persists the leave application
   * along with its per-year allocation rows.
   */
  async submitLeaveWithAllocations(
    data: ISubmitApplicationDTO,
    allocations: Array<{ year: number; days: number }>,
    options: {
      requireBalanceCheck: boolean
      baseQuotaByYear: Map<number, { baseQuotaDays: number; carryOverDays: number }>
    },
  ): Promise<IApplicationEntity> {
    const startDate = new Date(data.startDate)
    const endDate = new Date(data.endDate ?? data.startDate)

    return this.prisma.$transaction(
      async (tx) => {
        const overlapping = await tx.application.findFirst({
          where: {
            employeeId: data.employeeId,
            type: ApplicationType.LEAVE,
            status: { in: [ApplicationStatus.PENDING, ApplicationStatus.APPROVED] },
            startDate: { lte: endDate },
            endDate: { gte: startDate },
          },
          select: { id: true },
        })
        if (overlapping) {
          throw new AppError(
            APPLICATION_ERROR_MESSAGES.LEAVE_OVERLAP,
            HttpStatusCode.CONFLICT,
            ErrorLayer.SERVICE,
            "LEAVE_OVERLAP",
          )
        }

        if (options.requireBalanceCheck) {
          const sortedAllocations = [...allocations].sort((a, b) => a.year - b.year)
          for (const alloc of sortedAllocations) {
            const quota = options.baseQuotaByYear.get(alloc.year) ?? {
              baseQuotaDays: 0,
              carryOverDays: 0,
            }

            // Ensure balance row exists before taking the row-level FOR UPDATE lock.
            await tx.employeeLeaveBalance.upsert({
              where: { employeeId_year: { employeeId: data.employeeId, year: alloc.year } },
              create: {
                employeeId: data.employeeId,
                year: alloc.year,
                baseQuotaDays: quota.baseQuotaDays,
                carryOverDays: quota.carryOverDays,
                adjustmentDays: 0,
                totalDays: quota.baseQuotaDays + quota.carryOverDays,
                usedDays: 0,
              },
              update: {},
            })

            const locked = await tx.$queryRaw<
              Array<{ totalDays: Prisma.Decimal; usedDays: Prisma.Decimal }>
            >`
              SELECT "totalDays", "usedDays"
              FROM "EmployeeLeaveBalance"
              WHERE "employeeId" = ${data.employeeId} AND "year" = ${alloc.year}
              FOR UPDATE
            `
            const pendingAgg = await tx.applicationLeaveAllocation.aggregate({
              where: {
                year: alloc.year,
                application: {
                  employeeId: data.employeeId,
                  type: ApplicationType.LEAVE,
                  status: ApplicationStatus.PENDING,
                  leaveDetail: { regimeType: RegimeType.PAID },
                },
              },
              _sum: { days: true },
            })

            const totalDays = Number(locked[0]?.totalDays ?? 0)
            const usedDays = Number(locked[0]?.usedDays ?? 0)
            const pendingDays = Number(pendingAgg._sum.days ?? 0)

            if (usedDays + pendingDays + alloc.days > totalDays) {
              throw new AppError(
                APPLICATION_ERROR_MESSAGES.INSUFFICIENT_LEAVE_BALANCE(
                  totalDays,
                  usedDays + pendingDays,
                  alloc.days,
                ),
                HttpStatusCode.BAD_REQUEST,
                ErrorLayer.SERVICE,
                "INSUFFICIENT_LEAVE_BALANCE",
              )
            }
          }
        }

        return tx.application.create({
          data: {
            employeeId: data.employeeId,
            type: ApplicationType.LEAVE,
            status: ApplicationStatus.PENDING,
            startDate,
            endDate,
            reason: data.reason,
            note: data.note,
            assignedToId: data.assignedToId ?? null,
            ...this._buildDetailCreate(data),
            leaveAllocations: {
              create: allocations.map((a) => ({ year: a.year, days: a.days })),
            },
          },
          include: APPLICATION_INCLUDE,
        })
      },
      { timeout: 15000, maxWait: 10000 },
    )
  }

  /**
   * Constructs the nested detail creation payload for Prisma based on the application type.
   *
   * @param data - The application submission DTO.
   * @returns The Prisma nested write object for details.
   */
  private _buildDetailCreate(data: ISubmitApplicationDTO): Record<string, unknown> {
    switch (data.type) {
      case APPLICATION_TYPES.LEAVE.LABEL:
        return {
          leaveDetail: {
            create: {
              regimeType: data.detail.regimeType,
              session: (data.detail.session ?? LEAVE_SESSION.FULL_DAY) as LeaveSession,
              documentUrl: data.detail.documentUrl ?? null,
            },
          },
        }

      case APPLICATION_TYPES.OVERTIME.LABEL:
        return {
          overtimeDetail: {
            create: { employeeShiftId: data.detail.employeeShiftId },
          },
        }

      case APPLICATION_TYPES.WORK_FROM_HOME.LABEL:
        return {
          workFromHomeDetail: {
            create: { employeeShiftId: data.detail.employeeShiftId },
          },
        }

      case APPLICATION_TYPES.SHIFT_SWAP.LABEL:
        return {
          shiftSwapDetail: {
            create: {
              employeeShiftId: data.detail.employeeShiftId,
              workingShiftId: data.detail.workingShiftId ?? null,
              swapWithEmployeeId: data.detail.swapWithEmployeeId ?? null,
              swapWithShiftId: data.detail.swapWithShiftId ?? null,
            },
          },
        }

      case APPLICATION_TYPES.LATE_EARLY.LABEL:
        return {
          lateEarlyDetail: {
            create: {
              employeeShiftId: data.detail.employeeShiftId,
              durationMinutes: data.detail.durationMinutes,
              isLate: data.detail.isLate,
            },
          },
        }

      case APPLICATION_TYPES.RESIGNATION.LABEL:
        return {}

      case APPLICATION_TYPES.FORGOT_CARD.LABEL:
        return {
          forgotCardDetail: {
            create: {
              employeeShiftId: data.detail.employeeShiftId,
              checkInAt: data.detail.checkInAt ? new Date(data.detail.checkInAt) : null,
              checkOutAt: data.detail.checkOutAt ? new Date(data.detail.checkOutAt) : null,
              documentUrl: data.detail.documentUrl ?? null,
            },
          },
        }

      case APPLICATION_TYPES.REGIME.LABEL:
        return {
          regimeDetail: {
            create: {
              regimeCategoryId: data.detail.regimeCategoryId,
              lateMinutes: data.detail.lateMinutes ?? 0,
              earlyMinutes: data.detail.earlyMinutes ?? 0,
              documentUrl: data.detail.documentUrl ?? null,
            },
          },
        }

      case APPLICATION_TYPES.RECRUITMENT.LABEL:
        return {
          recruitmentDetail: {
            create: {
              positionId: data.detail.positionId ?? null,
              positionName: data.detail.positionName,
              quantity: data.detail.quantity ?? 1,
              requirements: data.detail.requirements ?? null,
            },
          },
        }

      default:
        return {}
    }
  }

  /**
   * Constructs the Prisma database filter conditions from query parameters.
   *
   * @param query - The filter parameters.
   * @returns The Prisma filter object.
   */
  private _buildWhere(
    query: IListApplicationsQueryDTO & { employeeId?: string; keyword?: string },
  ) {
    const where: Record<string, unknown> = {}

    if (query.employeeId) where.employeeId = query.employeeId
    if (query.type) where.type = query.type
    if (query.status) where.status = query.status
    if (query.startDate || query.endDate) {
      const startDateFilter: Record<string, Date> = {}
      if (query.startDate) startDateFilter.gte = new Date(query.startDate)
      if (query.endDate) startDateFilter.lte = new Date(query.endDate)
      where.startDate = startDateFilter
    }

    if (query.keyword) {
      const kw = query.keyword
      where.OR = [
        { id: { contains: kw, mode: "insensitive" } },
        { employee: { fullName: { contains: kw, mode: "insensitive" } } },
        { employee: { id: { contains: kw, mode: "insensitive" } } },
        { approvedBy: { fullName: { contains: kw, mode: "insensitive" } } },
      ]
    }

    return where
  }

  /**
   * Executes the page and count queries concurrently without holding a read-only transaction open.
   *
   * @param where - The Prisma filter conditions.
   * @param query - Pagination parameters.
   * @returns A promise that resolves to the matching records and total count.
   */
  private async _paginate(
    where: Record<string, unknown>,
    statsWhere: Record<string, unknown>,
    query: IListApplicationsQueryDTO,
  ): Promise<IApplicationListResultDTO> {
    const page = query.page ?? 1
    const pageSize = query.pageSize ?? 20
    const skip = (page - 1) * pageSize

    const [data, total, groupedStatuses] = await Promise.all([
      this.prisma.application.findMany({
        where,
        select: APPLICATION_LIST_SELECT,
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
      }),
      this.prisma.application.count({ where }),
      this.prisma.application.groupBy({
        by: ["status"],
        where: statsWhere,
        _count: { _all: true },
      }),
    ])

    const statusCounts = new Map<ApplicationStatus, number>(
      groupedStatuses.map((row) => [
        row.status,
        typeof row._count._all === "number" ? row._count._all : 0,
      ]),
    )
    const stats = {
      pending:
        (statusCounts.get(ApplicationStatus.PENDING) ?? 0) +
        (statusCounts.get(ApplicationStatus.PARTNER_PENDING) ?? 0),
      approved: statusCounts.get(ApplicationStatus.APPROVED) ?? 0,
      rejected: statusCounts.get(ApplicationStatus.REJECTED) ?? 0,
      cancelled: statusCounts.get(ApplicationStatus.CANCELLED) ?? 0,
      total: groupedStatuses.reduce(
        (sum, row) => sum + (typeof row._count._all === "number" ? row._count._all : 0),
        0,
      ),
    }

    return { data, total, stats }
  }
}
