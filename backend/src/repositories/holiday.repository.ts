import { EMPLOYEE_SHIFT_STATUS, HOLIDAY_SCOPE } from "@/configs/entities/attendance.config.ts"
import { EMPLOYEE_STATUS } from "@/configs/entities/employee.config.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  ICreateHolidayDTO,
  IHolidayCalendarDTO,
  IHolidayRepository,
  IListHolidaysQueryDTO,
  IUpdateHolidayDTO,
} from "@/types/attendance.types.ts"
import { getAttendanceDateOnly } from "@/utils/attendance/attendance-time-zone.util.ts"
import { AppError } from "@/utils/error.util.ts"
import { expandDateRange } from "@/utils/holiday/expand-date-range.util.ts"

import { HolidayScope, HolidayType, Prisma, PrismaClient, ShiftStatus } from "@prisma/client"
import { randomBytes } from "node:crypto"

import { BaseRepository } from "./base.repository.ts"

const HOLIDAY_INCLUDE = {
  position: { select: { id: true, name: true, code: true } },
  assignees: {
    include: {
      employee: { select: { id: true, fullName: true, email: true } },
    },
  },
} as const

/**
 * Prisma-backed repository for holiday calendar persistence.
 */
export class PrismaHolidayRepository extends BaseRepository implements IHolidayRepository {
  /** Creates a holiday repository backed by the injected Prisma client. */
  constructor(prisma: PrismaClient) {
    super(prisma)
  }

  /** Returns holidays matching an optional year or inclusive date range. */
  async listHolidays(query?: IListHolidaysQueryDTO): Promise<IHolidayCalendarDTO[]> {
    const where: { date?: { gte?: Date; lte?: Date } } = {}

    if (query?.year) {
      where.date = {
        gte: new Date(Date.UTC(query.year, 0, 1)),
        lte: new Date(Date.UTC(query.year, 11, 31)),
      }
    }

    if (query?.startDate || query?.endDate) {
      where.date = {
        ...(query.startDate ? { gte: this.normalizeDate(query.startDate) } : {}),
        ...(query.endDate ? { lte: this.normalizeDate(query.endDate) } : {}),
      }
    }

    return this.prisma.holidayCalendar.findMany({
      where,
      include: HOLIDAY_INCLUDE,
      orderBy: { date: "asc" },
    })
  }

  /** Creates a scoped single-day/range holiday and marks affected scheduled shifts pending. */
  async createHolidayRange(
    data: ICreateHolidayDTO,
    createdById: string,
  ): Promise<IHolidayCalendarDTO[]> {
    const startInput = data.startDate ?? data.date
    if (!startInput) {
      throw new AppError(
        "Holiday start date is required",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.REPOSITORY,
      )
    }
    const start = this.normalizeDate(startInput)
    const end = this.normalizeDate(data.endDate ?? startInput)
    const dates = expandDateRange(start, end)
    const scope = (data.scope ?? HOLIDAY_SCOPE.ALL) as HolidayScope
    // A shared batch lets range/scoped holidays be managed as one user action.
    const batchId =
      dates.length > 1 || scope !== HOLIDAY_SCOPE.ALL ? randomBytes(12).toString("hex") : null
    const employeeIds =
      scope === HOLIDAY_SCOPE.EMPLOYEES ? [...new Set(data.employeeIds ?? [])] : []

    // Keep holiday rows, assignees, and affected shifts consistent on failure.
    return this.prisma.$transaction(async (tx) => {
      const created: IHolidayCalendarDTO[] = []

      for (const day of dates) {
        // Global dates retain the legacy one-row-per-date behavior through an upsert-like update.
        if (scope === HOLIDAY_SCOPE.ALL) {
          const existing = await tx.holidayCalendar.findFirst({
            where: { date: day, scope: HolidayScope.ALL },
          })
          if (existing) {
            const updated = await tx.holidayCalendar.update({
              where: { id: existing.id },
              data: {
                name: data.name,
                type: data.type as HolidayType,
                batchId,
              },
              include: HOLIDAY_INCLUDE,
            })
            created.push(updated)
            continue
          }
        }

        const row = await tx.holidayCalendar.create({
          data: {
            date: day,
            name: data.name,
            type: data.type as HolidayType,
            scope,
            positionId: scope === HOLIDAY_SCOPE.POSITION ? (data.positionId ?? null) : null,
            batchId,
            createdById,
            ...(scope === HOLIDAY_SCOPE.EMPLOYEES
              ? {
                  assignees: {
                    create: employeeIds.map((employeeId) => ({ employeeId })),
                  },
                }
              : {}),
          },
          include: HOLIDAY_INCLUDE,
        })
        created.push(row)
      }

      await this.markShiftsHolidayPending(tx, {
        scope,
        positionId: data.positionId,
        employeeIds,
        start,
        end,
      })

      return created
    })
  }

  /** Updates mutable fields of one holiday row. */
  async updateHoliday(id: string, data: IUpdateHolidayDTO): Promise<IHolidayCalendarDTO> {
    return this.prisma.holidayCalendar.update({
      where: { id },
      data: {
        ...(data.name ? { name: data.name } : {}),
        ...(data.date ? { date: this.normalizeDate(data.date) } : {}),
        ...(data.type ? { type: data.type as HolidayType } : {}),
      },
      include: HOLIDAY_INCLUDE,
    })
  }

  /** Deletes one holiday or its complete range batch and restores HOLIDAY_PENDING shifts no longer covered. */
  async deleteHoliday(id: string, deleteBatch = true): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const holiday = await tx.holidayCalendar.findUnique({
        where: { id },
        include: { assignees: { select: { employeeId: true } } },
      })
      if (!holiday) return

      const toDelete =
        deleteBatch && holiday.batchId
          ? await tx.holidayCalendar.findMany({
              where: { batchId: holiday.batchId },
              include: { assignees: { select: { employeeId: true } } },
            })
          : [holiday]

      const deleteIds = toDelete.map((row) => row.id)
      await tx.holidayCalendar.deleteMany({ where: { id: { in: deleteIds } } })

      const affectedDates = Array.from(
        new Set<string>(toDelete.map((row) => row.date.toISOString().slice(0, 10))),
      ).map((key: string) => new Date(`${key}T00:00:00.000Z`))

      const remainingHolidays = await tx.holidayCalendar.findMany({
        where: { date: { in: affectedDates } },
        select: {
          date: true,
          scope: true,
          positionId: true,
          assignees: { select: { employeeId: true } },
        },
      })

      const remainingByDate = new Map<string, typeof remainingHolidays>()
      for (const rem of remainingHolidays) {
        const key = rem.date.toISOString().slice(0, 10)
        const bucket = remainingByDate.get(key) ?? []
        bucket.push(rem)
        remainingByDate.set(key, bucket)
      }

      const pendingShifts = await tx.employeeShift.findMany({
        where: {
          assignedDate: { in: affectedDates },
          status: EMPLOYEE_SHIFT_STATUS.HOLIDAY_PENDING as ShiftStatus,
        },
        select: {
          id: true,
          employeeId: true,
          assignedDate: true,
          employee: { select: { positionId: true } },
        },
      })

      const shiftIdsToRestore: string[] = []
      for (const shift of pendingShifts) {
        const key = shift.assignedDate.toISOString().slice(0, 10)
        const remForDate = remainingByDate.get(key) ?? []
        const stillCovered = remForDate.some(
          (rem) =>
            rem.scope === HolidayScope.ALL ||
            (rem.scope === HolidayScope.POSITION &&
              Boolean(shift.employee.positionId) &&
              rem.positionId === shift.employee.positionId) ||
            (rem.scope === HolidayScope.EMPLOYEES &&
              rem.assignees.some((a) => a.employeeId === shift.employeeId)),
        )
        if (!stillCovered) {
          shiftIdsToRestore.push(shift.id)
        }
      }

      if (shiftIdsToRestore.length > 0) {
        await tx.employeeShift.updateMany({
          where: { id: { in: shiftIdsToRestore } },
          data: { status: ShiftStatus.SCHEDULED },
        })
      }
    })
  }

  /** Checks whether the date is a holiday (all-scope, or matching employee's position/assignment). */
  async checkIsHoliday(date: string | Date, employeeId?: string): Promise<boolean> {
    const checkDate = this.normalizeDate(date)
    if (!employeeId) {
      const holiday = await this.prisma.holidayCalendar.findFirst({
        where: { date: checkDate, scope: HolidayScope.ALL },
        select: { id: true },
      })
      return Boolean(holiday)
    }

    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      select: { positionId: true },
    })

    const orFilters: Prisma.HolidayCalendarWhereInput[] = [
      { scope: HolidayScope.ALL },
      { scope: HolidayScope.EMPLOYEES, assignees: { some: { employeeId } } },
    ]
    if (employee?.positionId) {
      orFilters.push({ scope: HolidayScope.POSITION, positionId: employee.positionId })
    }

    const holiday = await this.prisma.holidayCalendar.findFirst({
      where: { date: checkDate, OR: orFilters },
      select: { id: true },
    })
    return Boolean(holiday)
  }

  /** Moves affected scheduled assignments to holiday-pending without deleting audit history. */
  private async markShiftsHolidayPending(
    tx: Prisma.TransactionClient,
    options: {
      scope: HolidayScope
      positionId?: string
      employeeIds: string[]
      start: Date
      end: Date
    },
  ): Promise<void> {
    const employeeFilter =
      options.scope === HOLIDAY_SCOPE.ALL
        ? {}
        : options.scope === HOLIDAY_SCOPE.POSITION
          ? { employee: { positionId: options.positionId } }
          : { employeeId: { in: options.employeeIds } }

    // Preserve assignments for audit/planning while preventing holiday shifts from acting scheduled.
    await tx.employeeShift.updateMany({
      where: {
        ...employeeFilter,
        assignedDate: { gte: options.start, lte: options.end },
        status: ShiftStatus.SCHEDULED,
      },
      data: { status: EMPLOYEE_SHIFT_STATUS.HOLIDAY_PENDING as ShiftStatus },
    })
  }

  /** Checks whether an active (non-deleted) position exists by ID. */
  async positionExists(positionId: string): Promise<boolean> {
    const position = await this.prisma.position.findFirst({
      where: { id: positionId, deletedAt: null },
      select: { id: true },
    })
    return position !== null
  }

  /** Counts active/on-leave employees matching the provided unique IDs. */
  async countAssignableEmployees(employeeIds: string[]): Promise<number> {
    return this.prisma.employee.count({
      where: {
        id: { in: employeeIds },
        deletedAt: null,
        status: { in: [EMPLOYEE_STATUS.ACTIVE, EMPLOYEE_STATUS.ON_LEAVE] },
      },
    })
  }

  /** Resolves calendar dates in the attendance timezone and persists them as UTC midnight. */
  private normalizeDate(date: string | Date): Date {
    return getAttendanceDateOnly(date)
  }
}
