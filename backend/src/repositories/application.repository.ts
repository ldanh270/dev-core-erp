import {
  APPLICATION_TYPES,
  ATTENDANCE_PUNCH_DIRECTION,
  ATTENDANCE_PUNCH_SOURCE,
} from "@/configs/entities/attendance.config.ts"
import { type ILeaveSession, LEAVE_SESSION } from "@/configs/entities/leave.config.ts"
import { APPLICATION_ERROR_MESSAGES } from "@/configs/messages/application.message.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { PrismaAttendancePunchRepository } from "@/repositories/attendance-punch.repository.ts"
import { PrismaAttendanceRepository } from "@/repositories/attendance.repository.ts"
import { PrismaEmployeeShiftRepository } from "@/repositories/employee-shift.repository.ts"
import { AttendanceRecomputeService } from "@/services/attendance-recompute.service.ts"
import {
  IApplicationEntity,
  IApplicationListResultDTO,
  IApplicationRepository,
  IListApplicationsQueryDTO,
  ISubmitApplicationDTO,
} from "@/types/attendance.types.ts"
import { hasOverlappingShifts } from "@/utils/attendance/attendance-shift-regions.util.ts"
import { getAttendanceDateOnly } from "@/utils/attendance/attendance-time-zone.util.ts"
import { AppError } from "@/utils/error.util.ts"
import { computeShiftLeaveWindow } from "@/utils/leave-shift-window.util.ts"
import { logger } from "@/utils/logger.util.ts"

import {
  ApplicationRevokeStatus,
  ApplicationStatus,
  ApplicationType,
  AttendanceStatus,
  HolidayScope,
  LeaveSession,
  Prisma,
  PrismaClient,
  RegimeType,
  ShiftStatus,
} from "@prisma/client"

import { BaseRepository } from "./base.repository.ts"

// Shared include shape — returns all detail relations + employee info
const APPLICATION_INCLUDE = {
  employee: {
    select: { id: true, fullName: true, email: true, position: true, avatarUrl: true },
  },
  assignedTo: { select: { id: true, fullName: true } },
  approvedBy: { select: { id: true, fullName: true } },
  revokeRequestedBy: { select: { id: true, fullName: true } },
  revokeReviewedBy: { select: { id: true, fullName: true } },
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
  revokeStatus: true,
  revokeReason: true,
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
      const recomputeTargets: Array<{
        employeeId: string
        date: Date
        correctedApplicationId?: string
        correctedEmployeeShiftId?: string
      }> = []

      const approvedApp = await this.prisma.$transaction(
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
            const addSwapRecomputeTarget = (employeeId: string, date: Date) => {
              recomputeTargets.push({ employeeId, date })
            }
            const assertNoSwapOverlap = async (params: {
              employeeId: string
              excludedShiftId: string
              candidateDate: Date
              candidateShift: {
                id: string
                name: string
                startTime: number
                endTime: number
                timezone?: string
              }
            }) => {
              const rangeStart = new Date(params.candidateDate)
              rangeStart.setUTCDate(rangeStart.getUTCDate() - 1)
              const rangeEnd = new Date(params.candidateDate)
              rangeEnd.setUTCDate(rangeEnd.getUTCDate() + 1)
              const siblings = await tx.employeeShift.findMany({
                where: {
                  employeeId: params.employeeId,
                  id: { not: params.excludedShiftId },
                  assignedDate: { gte: rangeStart, lte: rangeEnd },
                  status: { not: "CANCELLED" },
                },
                include: { shift: true },
              })
              const overlap = hasOverlappingShifts([
                ...siblings.map((row) => ({
                  employeeShiftId: row.id,
                  date: row.assignedDate,
                  shift: row.shift,
                })),
                {
                  employeeShiftId: "swap-candidate",
                  date: params.candidateDate,
                  shift: params.candidateShift,
                },
              ])
              if (overlap) {
                throw new AppError(
                  APPLICATION_ERROR_MESSAGES.SHIFT_SWAP_OVERLAP_CONFLICT,
                  HttpStatusCode.CONFLICT,
                  ErrorLayer.SERVICE,
                  "SHIFT_OVERLAP_CONFLICT",
                )
              }
            }

            if (detail.swapWithShiftId && detail.swapWithEmployeeId) {
              // Swapping two existing employee shifts
              const shift1 = await tx.employeeShift.findUnique({
                where: { id: detail.employeeShiftId },
                include: { shift: true, attendanceRecord: { include: { realShift: true } } },
              })
              const shift2 = await tx.employeeShift.findUnique({
                where: { id: detail.swapWithShiftId },
                include: { shift: true, attendanceRecord: { include: { realShift: true } } },
              })

              if (shift1 && shift2) {
                const hasLeaveRecord = (rec: typeof shift1.attendanceRecord) =>
                  Boolean(rec?.realShift?.isPaidLeave || rec?.realShift?.isUnpaidLeave)
                if (
                  hasLeaveRecord(shift1.attendanceRecord) ||
                  hasLeaveRecord(shift2.attendanceRecord)
                ) {
                  throw new AppError(
                    APPLICATION_ERROR_MESSAGES.SHIFT_SWAP_LEAVE_CONFLICT,
                    HttpStatusCode.CONFLICT,
                    ErrorLayer.SERVICE,
                    "SHIFT_SWAP_LEAVE_CONFLICT",
                  )
                }

                await assertNoSwapOverlap({
                  employeeId: shift1.employeeId,
                  excludedShiftId: shift1.id,
                  candidateDate: shift2.assignedDate,
                  candidateShift: shift2.shift,
                })
                await assertNoSwapOverlap({
                  employeeId: shift2.employeeId,
                  excludedShiftId: shift2.id,
                  candidateDate: shift1.assignedDate,
                  candidateShift: shift1.shift,
                })

                // Detach stale non-leave AttendanceRecord rows and FORGOT_CARD pins before moving shifts.
                await tx.attendanceRecord.deleteMany({
                  where: { employeeShiftId: { in: [shift1.id, shift2.id] } },
                })
                await tx.attendancePunch.updateMany({
                  where: {
                    employeeShiftId: { in: [shift1.id, shift2.id] },
                    source: ATTENDANCE_PUNCH_SOURCE.FORGOT_CARD,
                  },
                  data: { employeeShiftId: null },
                })

                // Deterministic sentinel date avoids @@unique([employeeId, assignedDate, shiftId]) collisions.
                const tempDate = new Date("1970-01-01T00:00:00.000Z")
                await tx.employeeShift.update({
                  where: { id: shift1.id },
                  data: { assignedDate: tempDate },
                })
                await tx.employeeShift.update({
                  where: { id: shift2.id },
                  data: { shiftId: shift1.shiftId, assignedDate: shift1.assignedDate },
                })
                await tx.employeeShift.update({
                  where: { id: shift1.id },
                  data: { shiftId: shift2.shiftId, assignedDate: shift2.assignedDate },
                })

                addSwapRecomputeTarget(shift1.employeeId, shift1.assignedDate)
                addSwapRecomputeTarget(shift1.employeeId, shift2.assignedDate)
                addSwapRecomputeTarget(shift2.employeeId, shift2.assignedDate)
                addSwapRecomputeTarget(shift2.employeeId, shift1.assignedDate)
              }
            } else if (detail.workingShiftId) {
              // Swapping to a different working shift on the same day
              const [existingShift, targetWorkingShift] = await Promise.all([
                tx.employeeShift.findUnique({
                  where: { id: detail.employeeShiftId },
                  include: { attendanceRecord: { include: { realShift: true } } },
                }),
                tx.workingShift.findUnique({ where: { id: detail.workingShiftId } }),
              ])
              if (existingShift && targetWorkingShift) {
                if (
                  existingShift.attendanceRecord?.realShift?.isPaidLeave ||
                  existingShift.attendanceRecord?.realShift?.isUnpaidLeave
                ) {
                  throw new AppError(
                    APPLICATION_ERROR_MESSAGES.SHIFT_SWAP_LEAVE_CONFLICT,
                    HttpStatusCode.CONFLICT,
                    ErrorLayer.SERVICE,
                    "SHIFT_SWAP_LEAVE_CONFLICT",
                  )
                }
                await assertNoSwapOverlap({
                  employeeId: existingShift.employeeId,
                  excludedShiftId: existingShift.id,
                  candidateDate: existingShift.assignedDate,
                  candidateShift: targetWorkingShift,
                })
                await tx.employeeShift.update({
                  where: { id: detail.employeeShiftId },
                  data: { shiftId: detail.workingShiftId },
                })
                addSwapRecomputeTarget(existingShift.employeeId, existingShift.assignedDate)
              }
            }
          } else if (app.type === ApplicationType.OVERTIME && app.overtimeDetail) {
            const detail = app.overtimeDetail
            const shift = await tx.employeeShift.findUnique({
              where: { id: detail.employeeShiftId },
            })
            if (shift) {
              // Recompute after commit so approved OT is capped by actual post-shift stay.
              recomputeTargets.push({
                employeeId: shift.employeeId,
                date: shift.assignedDate,
              })
            }
          } else if (app.type === ApplicationType.FORGOT_CARD && app.forgotCardDetail) {
            const detail = app.forgotCardDetail
            const shift = await tx.employeeShift.findUnique({
              where: { id: detail.employeeShiftId },
            })
            if (shift) {
              if (detail.checkInAt) {
                await tx.attendancePunch.create({
                  data: {
                    employeeId: shift.employeeId,
                    punchedAt: new Date(detail.checkInAt),
                    source: ATTENDANCE_PUNCH_SOURCE.FORGOT_CARD,
                    employeeShiftId: shift.id,
                    direction: ATTENDANCE_PUNCH_DIRECTION.IN,
                    applicationId: app.id,
                  },
                })
              }
              if (detail.checkOutAt) {
                await tx.attendancePunch.create({
                  data: {
                    employeeId: shift.employeeId,
                    punchedAt: new Date(detail.checkOutAt),
                    source: ATTENDANCE_PUNCH_SOURCE.FORGOT_CARD,
                    employeeShiftId: shift.id,
                    direction: ATTENDANCE_PUNCH_DIRECTION.OUT,
                    applicationId: app.id,
                  },
                })
              }
              recomputeTargets.push({
                employeeId: shift.employeeId,
                date: shift.assignedDate,
                correctedApplicationId: app.id,
                correctedEmployeeShiftId: shift.id,
              })
            }
          } else if (app.type === ApplicationType.LEAVE && app.leaveDetail) {
            const isPaidLeave = app.leaveDetail.regimeType === RegimeType.PAID
            const session = app.leaveDetail.session as ILeaveSession

            if (isPaidLeave && app.leaveAllocations.length === 0) {
              throw new AppError(
                "Đơn nghỉ có lương thiếu dữ liệu phân bổ ngày phép theo năm, không thể duyệt trừ phép.",
                HttpStatusCode.BAD_REQUEST,
                ErrorLayer.SERVICE,
                "LEAVE_ALLOCATION_MISSING",
              )
            }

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
                if (!lockedRows[0]) {
                  throw new AppError(
                    APPLICATION_ERROR_MESSAGES.INSUFFICIENT_LEAVE_BALANCE(0, 0, allocDays),
                    HttpStatusCode.BAD_REQUEST,
                    ErrorLayer.SERVICE,
                    "LEAVE_BALANCE_NOT_FOUND",
                  )
                }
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

            // 2b. Sync AttendanceRecord + RealShift for scheduled shifts (supports partial-shift + worked punches).
            const startUtc = getAttendanceDateOnly(app.startDate)
            const endUtc = getAttendanceDateOnly(app.endDate)

            const [employee, shifts, holidays] = await Promise.all([
              tx.employee.findUnique({
                where: { id: app.employeeId },
                select: { positionId: true },
              }),
              tx.employeeShift.findMany({
                where: {
                  employeeId: app.employeeId,
                  assignedDate: { gte: startUtc, lte: endUtc },
                  status: { notIn: [ShiftStatus.CANCELLED, ShiftStatus.HOLIDAY_PENDING] },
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

              const rawWorkDay = Number(es.shift.workDayValue)
              const windowCalc = computeShiftLeaveWindow(
                {
                  startTime: es.shift.startTime,
                  endTime: es.shift.endTime,
                  breakStartTime: es.shift.breakStartTime,
                  breakEndTime: es.shift.breakEndTime,
                  workDayValue: rawWorkDay,
                },
                session,
                {
                  startMinute: app.leaveDetail.startMinute,
                  endMinute: app.leaveDetail.endMinute,
                },
              )
              if (windowCalc.deductedDays <= 0) continue

              const existingRecord = await tx.attendanceRecord.findUnique({
                where: { employeeShiftId: es.id },
              })

              // Full-shift leave never overwrites an actual physical check-in; partial leave coexists with punches.
              if (windowCalc.isFullShiftLeave && existingRecord?.checkInAt) {
                continue
              }

              const leaveNote = windowCalc.isFullShiftLeave
                ? isPaidLeave
                  ? "PAID_LEAVE"
                  : "UNPAID_LEAVE"
                : isPaidLeave
                  ? "PARTIAL_PAID_LEAVE"
                  : "PARTIAL_UNPAID_LEAVE"

              const record = existingRecord
                ? await tx.attendanceRecord.update({
                    where: { id: existingRecord.id },
                    data: {
                      ...(windowCalc.isFullShiftLeave ? { status: AttendanceStatus.ABSENT } : {}),
                      note: leaveNote,
                      correctedByApplicationId: app.id,
                    },
                  })
                : await tx.attendanceRecord.create({
                    data: {
                      employeeId: app.employeeId,
                      employeeShiftId: es.id,
                      date: es.assignedDate,
                      status: AttendanceStatus.ABSENT,
                      note: leaveNote,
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
                  leaveWorkDayValue: windowCalc.deductedDays,
                  leaveStartMinute: windowCalc.leaveStartMinute,
                  leaveEndMinute: windowCalc.leaveEndMinute,
                },
                update: {
                  isPaidLeave,
                  isUnpaidLeave: !isPaidLeave,
                  leaveWorkDayValue: windowCalc.deductedDays,
                  leaveStartMinute: windowCalc.leaveStartMinute,
                  leaveEndMinute: windowCalc.leaveEndMinute,
                },
              })

              if (!windowCalc.isFullShiftLeave) {
                recomputeTargets.push({
                  employeeId: app.employeeId,
                  date: es.assignedDate,
                  correctedApplicationId: app.id,
                  correctedEmployeeShiftId: es.id,
                })
              }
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

      if (recomputeTargets.length > 0) {
        const recomputeService = new AttendanceRecomputeService(
          this.prisma,
          new PrismaAttendanceRepository(this.prisma),
          new PrismaAttendancePunchRepository(this.prisma),
          new PrismaEmployeeShiftRepository(this.prisma),
        )
        const seenKeys = new Set<string>()
        for (const target of recomputeTargets) {
          const dedupeKey = `${target.employeeId}:${target.date.toISOString().slice(0, 10)}`
          if (!seenKeys.has(dedupeKey)) {
            seenKeys.add(dedupeKey)
            await recomputeService.recomputeForEmployeeDate({
              employeeId: target.employeeId,
              date: target.date,
              targetDateOnly: target.date,
            })
          }
          if (target.correctedApplicationId && target.correctedEmployeeShiftId) {
            await this.prisma.attendanceRecord.updateMany({
              where: { employeeShiftId: target.correctedEmployeeShiftId },
              data: { correctedByApplicationId: target.correctedApplicationId },
            })
          }
        }
      }

      return approvedApp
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
   * Atomically persists a mixed bulk submission batch in one transaction, enforcing intra-batch
   * and DB leave overlap checks, row-level `EmployeeLeaveBalance` locking (`FOR UPDATE` sorted by
   * `(employeeId, year)`), cumulative paid-leave balance verification, and per-year allocations.
   */
  async submitBulkWithLeaveAllocations(
    items: Array<{
      data: ISubmitApplicationDTO
      allocations?: Array<{ year: number; days: number }>
      requireBalanceCheck?: boolean
    }>,
    baseQuotaByEmpYear: Map<string, { baseQuotaDays: number; carryOverDays: number }>,
  ): Promise<IApplicationEntity[]> {
    return this.prisma.$transaction(
      async (tx) => {
        // 1. Verify no intra-batch or DB date overlap across all LEAVE items
        const batchLeaveRangesByEmp = new Map<string, Array<{ start: Date; end: Date }>>()
        for (const item of items) {
          if (item.data.type !== ApplicationType.LEAVE) continue
          const start = new Date(item.data.startDate)
          const end = new Date(item.data.endDate ?? item.data.startDate)
          const existingRanges = batchLeaveRangesByEmp.get(item.data.employeeId) ?? []
          const intraConflict = existingRanges.some((r) => r.start <= end && r.end >= start)
          if (intraConflict) {
            throw new AppError(
              APPLICATION_ERROR_MESSAGES.LEAVE_OVERLAP,
              HttpStatusCode.CONFLICT,
              ErrorLayer.SERVICE,
              "LEAVE_OVERLAP",
            )
          }
          existingRanges.push({ start, end })
          batchLeaveRangesByEmp.set(item.data.employeeId, existingRanges)

          const dbOverlap = await tx.application.findFirst({
            where: {
              employeeId: item.data.employeeId,
              type: ApplicationType.LEAVE,
              status: { in: [ApplicationStatus.PENDING, ApplicationStatus.APPROVED] },
              startDate: { lte: end },
              endDate: { gte: start },
            },
            select: { id: true },
          })
          if (dbOverlap) {
            throw new AppError(
              APPLICATION_ERROR_MESSAGES.LEAVE_OVERLAP,
              HttpStatusCode.CONFLICT,
              ErrorLayer.SERVICE,
              "LEAVE_OVERLAP",
            )
          }
        }

        // 2. Aggregate required paid leave days per (employeeId, year) across the entire batch
        const requiredByEmpYear = new Map<
          string,
          { employeeId: string; year: number; days: number }
        >()
        for (const item of items) {
          if (!item.requireBalanceCheck || !item.allocations) continue
          for (const alloc of item.allocations) {
            const key = `${item.data.employeeId}:${alloc.year}`
            const current = requiredByEmpYear.get(key)
            requiredByEmpYear.set(key, {
              employeeId: item.data.employeeId,
              year: alloc.year,
              days: Math.round(((current?.days ?? 0) + alloc.days) * 100) / 100,
            })
          }
        }

        const sortedBuckets = [...requiredByEmpYear.values()].sort((a, b) =>
          a.employeeId === b.employeeId
            ? a.year - b.year
            : a.employeeId.localeCompare(b.employeeId),
        )

        for (const bucket of sortedBuckets) {
          const key = `${bucket.employeeId}:${bucket.year}`
          const quota = baseQuotaByEmpYear.get(key) ?? { baseQuotaDays: 0, carryOverDays: 0 }

          await tx.employeeLeaveBalance.upsert({
            where: { employeeId_year: { employeeId: bucket.employeeId, year: bucket.year } },
            create: {
              employeeId: bucket.employeeId,
              year: bucket.year,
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
            WHERE "employeeId" = ${bucket.employeeId} AND "year" = ${bucket.year}
            FOR UPDATE
          `
          const pendingAgg = await tx.applicationLeaveAllocation.aggregate({
            where: {
              year: bucket.year,
              application: {
                employeeId: bucket.employeeId,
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

          if (usedDays + pendingDays + bucket.days > totalDays) {
            throw new AppError(
              APPLICATION_ERROR_MESSAGES.INSUFFICIENT_LEAVE_BALANCE(
                totalDays,
                usedDays + pendingDays,
                bucket.days,
              ),
              HttpStatusCode.BAD_REQUEST,
              ErrorLayer.SERVICE,
              "INSUFFICIENT_LEAVE_BALANCE",
            )
          }
        }

        // 3. Create every application and its per-year allocations inside the same transaction
        const created: IApplicationEntity[] = []
        for (const item of items) {
          const { employeeId, type, startDate, endDate, reason, note, assignedToId } = item.data
          const initialStatus = this.getInitialStatus(item.data)
          const row = await tx.application.create({
            data: {
              employeeId,
              type: type as ApplicationType,
              status: initialStatus,
              startDate: new Date(startDate),
              endDate: new Date(endDate ?? startDate),
              reason,
              note,
              assignedToId: assignedToId ?? null,
              ...this._buildDetailCreate(item.data),
              ...(item.allocations && item.allocations.length > 0
                ? {
                    leaveAllocations: {
                      create: item.allocations.map((a) => ({ year: a.year, days: a.days })),
                    },
                  }
                : {}),
            },
            include: APPLICATION_INCLUDE,
          })
          created.push(row)
        }

        return created
      },
      { timeout: 20000, maxWait: 10000 },
    )
  }

  /**
   * Marks an approved leave application as `revokeStatus = PENDING` while keeping `status = APPROVED`
   * until an authorized approver reviews the revocation request.
   */
  async requestLeaveRevoke(
    id: string,
    requestedById: string,
    reason: string,
  ): Promise<IApplicationEntity | null> {
    try {
      return await this.prisma.application.update({
        where: {
          id,
          type: ApplicationType.LEAVE,
          status: ApplicationStatus.APPROVED,
        },
        data: {
          revokeStatus: ApplicationRevokeStatus.PENDING,
          revokeReason: reason.trim(),
          revokeRequestedById: requestedById,
          revokeRequestedAt: new Date(),
          revokeReviewedById: null,
          revokeReviewedAt: null,
          revokeRejectReason: null,
        },
        include: APPLICATION_INCLUDE,
      })
    } catch {
      return null
    }
  }

  /**
   * Atomically approves a pending leave revocation request: refunds `usedDays` across all allocated
   * years, clears `isPaidLeave`/`isUnpaidLeave` on affected `RealShift` rows, transitions the
   * application to `CANCELLED` (`revokeStatus = APPROVED`), and recomputes attendance records.
   */
  async approveLeaveRevoke(id: string, reviewerId: string): Promise<IApplicationEntity | null> {
    const recomputeDates: Date[] = []
    let targetEmployeeId = ""

    const revoked = await this.prisma.$transaction(
      async (tx) => {
        const app = await tx.application.findFirst({
          where: {
            id,
            type: ApplicationType.LEAVE,
            status: ApplicationStatus.APPROVED,
            revokeStatus: ApplicationRevokeStatus.PENDING,
          },
          include: APPLICATION_INCLUDE,
        })
        if (!app || !app.leaveDetail) return null

        targetEmployeeId = app.employeeId
        const isPaidLeave = app.leaveDetail.regimeType === RegimeType.PAID

        if (isPaidLeave && app.leaveAllocations.length > 0) {
          const sortedAllocations = [...app.leaveAllocations].sort((a, b) => a.year - b.year)
          for (const alloc of sortedAllocations) {
            const refundDays = Number(alloc.days)
            if (refundDays <= 0) continue

            const locked = await tx.$queryRaw<Array<{ usedDays: Prisma.Decimal }>>`
              SELECT "usedDays"
              FROM "EmployeeLeaveBalance"
              WHERE "employeeId" = ${app.employeeId} AND "year" = ${alloc.year}
              FOR UPDATE
            `
            if (locked[0]) {
              const currentUsed = Number(locked[0].usedDays)
              const nextUsed = Math.max(0, Math.round((currentUsed - refundDays) * 100) / 100)
              await tx.employeeLeaveBalance.update({
                where: { employeeId_year: { employeeId: app.employeeId, year: alloc.year } },
                data: { usedDays: nextUsed },
              })
            }
          }
        }

        const startUtc = getAttendanceDateOnly(app.startDate)
        const endUtc = getAttendanceDateOnly(app.endDate)
        const affectedRecords = await tx.attendanceRecord.findMany({
          where: {
            employeeId: app.employeeId,
            OR: [{ correctedByApplicationId: app.id }, { date: { gte: startUtc, lte: endUtc } }],
          },
          include: { realShift: true },
        })

        for (const rec of affectedRecords) {
          if (!rec.realShift?.isPaidLeave && !rec.realShift?.isUnpaidLeave) continue
          recomputeDates.push(rec.date)

          if (!rec.checkInAt && !rec.checkOutAt) {
            await tx.attendanceRecord.delete({ where: { id: rec.id } })
          } else {
            await tx.realShift.update({
              where: { id: rec.realShift.id },
              data: {
                isPaidLeave: false,
                isUnpaidLeave: false,
                leaveWorkDayValue: null,
                leaveStartMinute: null,
                leaveEndMinute: null,
              },
            })
            await tx.attendanceRecord.update({
              where: { id: rec.id },
              data: {
                note: null,
                correctedByApplicationId: null,
              },
            })
          }
        }

        return tx.application.update({
          where: { id: app.id },
          data: {
            status: ApplicationStatus.CANCELLED,
            revokeStatus: ApplicationRevokeStatus.APPROVED,
            revokeReviewedById: reviewerId,
            revokeReviewedAt: new Date(),
            revokeRejectReason: null,
          },
          include: APPLICATION_INCLUDE,
        })
      },
      { timeout: 15000, maxWait: 10000 },
    )

    if (revoked && targetEmployeeId && recomputeDates.length > 0) {
      const recomputeService = new AttendanceRecomputeService(
        this.prisma,
        new PrismaAttendanceRepository(this.prisma),
        new PrismaAttendancePunchRepository(this.prisma),
        new PrismaEmployeeShiftRepository(this.prisma),
      )
      const seen = new Set<string>()
      for (const date of recomputeDates) {
        const key = date.toISOString().slice(0, 10)
        if (!seen.has(key)) {
          seen.add(key)
          await recomputeService.recomputeForEmployeeDate({
            employeeId: targetEmployeeId,
            date,
            targetDateOnly: date,
          })
        }
      }
    }

    return revoked
  }

  /**
   * Rejects a pending leave revocation request, keeping the leave `APPROVED` and recording `revokeRejectReason`.
   */
  async rejectLeaveRevoke(
    id: string,
    reviewerId: string,
    rejectReason: string,
  ): Promise<IApplicationEntity | null> {
    try {
      return await this.prisma.application.update({
        where: {
          id,
          type: ApplicationType.LEAVE,
          status: ApplicationStatus.APPROVED,
          revokeStatus: ApplicationRevokeStatus.PENDING,
        },
        data: {
          revokeStatus: ApplicationRevokeStatus.REJECTED,
          revokeReviewedById: reviewerId,
          revokeReviewedAt: new Date(),
          revokeRejectReason: rejectReason.trim(),
        },
        include: APPLICATION_INCLUDE,
      })
    } catch {
      return null
    }
  }

  /**
   * Open/Closed strategy registry mapping each application type to its Prisma nested-create builder.
   *
   * @pattern Strategy
   */
  private static readonly DETAIL_CREATE_BUILDERS: ReadonlyMap<
    string,
    (data: ISubmitApplicationDTO) => Record<string, unknown>
  > = new Map<string, (data: ISubmitApplicationDTO) => Record<string, unknown>>([
    [
      APPLICATION_TYPES.LEAVE.LABEL,
      (data) => {
        if (data.type !== APPLICATION_TYPES.LEAVE.LABEL) return {}
        return {
          leaveDetail: {
            create: {
              regimeType: data.detail.regimeType,
              session: (data.detail.session ?? LEAVE_SESSION.FULL_DAY) as LeaveSession,
              startMinute: data.detail.startMinute ?? null,
              endMinute: data.detail.endMinute ?? null,
              documentUrl: data.detail.documentUrl ?? null,
            },
          },
        }
      },
    ],
    [
      APPLICATION_TYPES.OVERTIME.LABEL,
      (data) => {
        if (data.type !== APPLICATION_TYPES.OVERTIME.LABEL) return {}
        return {
          overtimeDetail: {
            create: { employeeShiftId: data.detail.employeeShiftId },
          },
        }
      },
    ],
    [
      APPLICATION_TYPES.WORK_FROM_HOME.LABEL,
      (data) => {
        if (data.type !== APPLICATION_TYPES.WORK_FROM_HOME.LABEL) return {}
        return {
          workFromHomeDetail: {
            create: { employeeShiftId: data.detail.employeeShiftId },
          },
        }
      },
    ],
    [
      APPLICATION_TYPES.SHIFT_SWAP.LABEL,
      (data) => {
        if (data.type !== APPLICATION_TYPES.SHIFT_SWAP.LABEL) return {}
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
      },
    ],
    [
      APPLICATION_TYPES.LATE_EARLY.LABEL,
      (data) => {
        if (data.type !== APPLICATION_TYPES.LATE_EARLY.LABEL) return {}
        return {
          lateEarlyDetail: {
            create: {
              employeeShiftId: data.detail.employeeShiftId,
              durationMinutes: data.detail.durationMinutes,
              isLate: data.detail.isLate,
            },
          },
        }
      },
    ],
    [APPLICATION_TYPES.RESIGNATION.LABEL, () => ({})],
    [
      APPLICATION_TYPES.FORGOT_CARD.LABEL,
      (data) => {
        if (data.type !== APPLICATION_TYPES.FORGOT_CARD.LABEL) return {}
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
      },
    ],
    [
      APPLICATION_TYPES.REGIME.LABEL,
      (data) => {
        if (data.type !== APPLICATION_TYPES.REGIME.LABEL) return {}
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
      },
    ],
    [
      APPLICATION_TYPES.RECRUITMENT.LABEL,
      (data) => {
        if (data.type !== APPLICATION_TYPES.RECRUITMENT.LABEL) return {}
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
      },
    ],
  ])

  /**
   * Constructs the nested detail creation payload for Prisma via the registered type builder strategy.
   *
   * @param data - Application submission DTO.
   * @returns Prisma nested write payload for the matching detail table, or `{}` when none applies.
   */
  private _buildDetailCreate(data: ISubmitApplicationDTO): Record<string, unknown> {
    const builder = PrismaApplicationRepository.DETAIL_CREATE_BUILDERS.get(data.type)
    return builder ? builder(data) : {}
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
