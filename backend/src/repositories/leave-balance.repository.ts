import {
  type ILeaveAdjustmentType,
  LEAVE_ADJUSTMENT_TYPE,
  LEAVE_POLICY_SETTINGS_ID,
} from "@/configs/entities/leave.config.ts"
import type {
  ILeaveBalanceAdjustmentDTO,
  ILeaveBalanceRepository,
  ILeaveBalanceRow,
  ILeaveEmployeeSnapshot,
  ILeavePolicySettingsDTO,
  IUpdateLeavePolicyDTO,
  LeaveDbClient,
} from "@/types/leave.types.ts"

import {
  ApplicationStatus,
  ApplicationType,
  EmployeeStatus,
  HolidayScope,
  LeaveAdjustmentType,
  PayrollStatus,
  Prisma,
  PrismaClient,
  RegimeType,
  ShiftStatus,
} from "@prisma/client"

function toPolicyDto(row: {
  id: string
  annualQuotaDays: Prisma.Decimal
  quotaFormula: string
  carryOverEnabled: boolean
  maxCarryOverDays: Prisma.Decimal | null
  carryOverFormula: string
  carryOverExpiryMonth: number | null
  eligibleEmployeeTypes: ILeavePolicySettingsDTO["eligibleEmployeeTypes"]
  allowBackdatedLeave: boolean
  maxBackdateDays: number
  cutoffMinutesBeforeShift: number
  updatedById: string
  updatedAt: Date
}): ILeavePolicySettingsDTO {
  return {
    id: row.id,
    annualQuotaDays: Number(row.annualQuotaDays),
    quotaFormula: row.quotaFormula,
    carryOverEnabled: row.carryOverEnabled,
    maxCarryOverDays: row.maxCarryOverDays !== null ? Number(row.maxCarryOverDays) : null,
    carryOverFormula: row.carryOverFormula,
    carryOverExpiryMonth: row.carryOverExpiryMonth,
    eligibleEmployeeTypes: row.eligibleEmployeeTypes,
    allowBackdatedLeave: row.allowBackdatedLeave,
    maxBackdateDays: row.maxBackdateDays,
    cutoffMinutesBeforeShift: row.cutoffMinutesBeforeShift,
    updatedById: row.updatedById,
    updatedAt: row.updatedAt.toISOString(),
  }
}

function toBalanceRow(row: {
  id: string
  employeeId: string
  year: number
  baseQuotaDays: Prisma.Decimal
  carryOverDays: Prisma.Decimal
  adjustmentDays: Prisma.Decimal
  totalDays: Prisma.Decimal
  usedDays: Prisma.Decimal
}): ILeaveBalanceRow {
  return {
    id: row.id,
    employeeId: row.employeeId,
    year: row.year,
    baseQuotaDays: Number(row.baseQuotaDays),
    carryOverDays: Number(row.carryOverDays),
    adjustmentDays: Number(row.adjustmentDays),
    totalDays: Number(row.totalDays),
    usedDays: Number(row.usedDays),
  }
}

function toDateKey(date: Date): string {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  const day = String(date.getUTCDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

/**
 * Prisma implementation of `ILeaveBalanceRepository` encapsulating leave policy storage,
 * row-level locking (`FOR UPDATE`), pending allocation aggregation, and adjustment ledger.
 */
export class PrismaLeaveBalanceRepository implements ILeaveBalanceRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async getPolicy(): Promise<ILeavePolicySettingsDTO | null> {
    const row = await this.prisma.leavePolicySettings.findUnique({
      where: { id: LEAVE_POLICY_SETTINGS_ID },
    })
    return row ? toPolicyDto(row) : null
  }

  async upsertPolicy(
    data: IUpdateLeavePolicyDTO,
    updatedById: string,
  ): Promise<ILeavePolicySettingsDTO> {
    const row = await this.prisma.leavePolicySettings.upsert({
      where: { id: LEAVE_POLICY_SETTINGS_ID },
      create: {
        id: LEAVE_POLICY_SETTINGS_ID,
        annualQuotaDays: data.annualQuotaDays,
        quotaFormula: data.quotaFormula,
        carryOverEnabled: data.carryOverEnabled,
        maxCarryOverDays: data.maxCarryOverDays ?? null,
        carryOverFormula: data.carryOverFormula,
        carryOverExpiryMonth: data.carryOverExpiryMonth ?? null,
        eligibleEmployeeTypes: data.eligibleEmployeeTypes,
        allowBackdatedLeave: data.allowBackdatedLeave,
        maxBackdateDays: data.maxBackdateDays,
        cutoffMinutesBeforeShift: data.cutoffMinutesBeforeShift,
        updatedById,
      },
      update: {
        annualQuotaDays: data.annualQuotaDays,
        quotaFormula: data.quotaFormula,
        carryOverEnabled: data.carryOverEnabled,
        maxCarryOverDays: data.maxCarryOverDays ?? null,
        carryOverFormula: data.carryOverFormula,
        carryOverExpiryMonth: data.carryOverExpiryMonth ?? null,
        eligibleEmployeeTypes: data.eligibleEmployeeTypes,
        allowBackdatedLeave: data.allowBackdatedLeave,
        maxBackdateDays: data.maxBackdateDays,
        cutoffMinutesBeforeShift: data.cutoffMinutesBeforeShift,
        updatedById,
      },
    })
    return toPolicyDto(row)
  }

  async findEmployeeForLeave(employeeId: string): Promise<ILeaveEmployeeSnapshot | null> {
    return this.prisma.employee.findFirst({
      where: { id: employeeId, deletedAt: null },
      select: {
        id: true,
        employeeCode: true,
        fullName: true,
        email: true,
        employeeType: true,
        workScheduleType: true,
        positionId: true,
        startDate: true,
      },
    })
  }

  async listActiveEmployeesForLeave(options?: {
    employeeIds?: string[]
    search?: string
  }): Promise<ILeaveEmployeeSnapshot[]> {
    const trimmedSearch = options?.search?.trim()
    return this.prisma.employee.findMany({
      where: {
        deletedAt: null,
        status: { in: [EmployeeStatus.ACTIVE, EmployeeStatus.ON_LEAVE] },
        ...(options?.employeeIds ? { id: { in: options.employeeIds } } : {}),
        ...(trimmedSearch
          ? {
              OR: [
                { fullName: { contains: trimmedSearch, mode: "insensitive" } },
                { email: { contains: trimmedSearch, mode: "insensitive" } },
                { employeeCode: { contains: trimmedSearch, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        employeeCode: true,
        fullName: true,
        email: true,
        employeeType: true,
        workScheduleType: true,
        positionId: true,
        startDate: true,
      },
      orderBy: { fullName: "asc" },
    })
  }

  async findBalance(
    employeeId: string,
    year: number,
    tx?: LeaveDbClient,
  ): Promise<ILeaveBalanceRow | null> {
    const client = tx ?? this.prisma
    const row = await client.employeeLeaveBalance.findUnique({
      where: { employeeId_year: { employeeId, year } },
    })
    return row ? toBalanceRow(row) : null
  }

  async findBalancesByYear(year: number): Promise<ILeaveBalanceRow[]> {
    const rows = await this.prisma.employeeLeaveBalance.findMany({
      where: { year },
    })
    return rows.map(toBalanceRow)
  }

  async lockBalanceForUpdate(
    employeeId: string,
    year: number,
    tx: LeaveDbClient,
  ): Promise<ILeaveBalanceRow | null> {
    const rows = await tx.$queryRaw<
      Array<{
        id: string
        employeeId: string
        year: number
        baseQuotaDays: Prisma.Decimal
        carryOverDays: Prisma.Decimal
        adjustmentDays: Prisma.Decimal
        totalDays: Prisma.Decimal
        usedDays: Prisma.Decimal
      }>
    >`
      SELECT "id", "employeeId", "year", "baseQuotaDays", "carryOverDays", "adjustmentDays", "totalDays", "usedDays"
      FROM "EmployeeLeaveBalance"
      WHERE "employeeId" = ${employeeId} AND "year" = ${year}
      FOR UPDATE
    `
    return rows[0] ? toBalanceRow(rows[0]) : null
  }

  async upsertBalance(
    data: {
      employeeId: string
      year: number
      baseQuotaDays: number
      carryOverDays: number
      adjustmentDays?: number
      totalDays: number
      usedDays?: number
    },
    tx?: LeaveDbClient,
  ): Promise<ILeaveBalanceRow> {
    const client = tx ?? this.prisma
    const row = await client.employeeLeaveBalance.upsert({
      where: { employeeId_year: { employeeId: data.employeeId, year: data.year } },
      create: {
        employeeId: data.employeeId,
        year: data.year,
        baseQuotaDays: data.baseQuotaDays,
        carryOverDays: data.carryOverDays,
        adjustmentDays: data.adjustmentDays ?? 0,
        totalDays: data.totalDays,
        usedDays: data.usedDays ?? 0,
      },
      update: {
        baseQuotaDays: data.baseQuotaDays,
        carryOverDays: data.carryOverDays,
        ...(data.adjustmentDays !== undefined ? { adjustmentDays: data.adjustmentDays } : {}),
        totalDays: data.totalDays,
      },
    })
    return toBalanceRow(row)
  }

  async incrementUsedDays(
    employeeId: string,
    year: number,
    deltaDays: number,
    tx: LeaveDbClient,
  ): Promise<ILeaveBalanceRow> {
    const row = await tx.employeeLeaveBalance.update({
      where: { employeeId_year: { employeeId, year } },
      data: { usedDays: { increment: deltaDays } },
    })
    return toBalanceRow(row)
  }

  async getPendingAllocatedDays(
    employeeId: string,
    year: number,
    tx?: LeaveDbClient,
  ): Promise<number> {
    const client = tx ?? this.prisma
    const agg = await client.applicationLeaveAllocation.aggregate({
      where: {
        year,
        application: {
          employeeId,
          type: ApplicationType.LEAVE,
          status: ApplicationStatus.PENDING,
          leaveDetail: { regimeType: RegimeType.PAID },
        },
      },
      _sum: { days: true },
    })
    return Number(agg._sum.days ?? 0)
  }

  async getPendingAllocatedDaysByYear(year: number): Promise<Map<string, number>> {
    const rows = await this.prisma.applicationLeaveAllocation.findMany({
      where: {
        year,
        application: {
          type: ApplicationType.LEAVE,
          status: ApplicationStatus.PENDING,
          leaveDetail: { regimeType: RegimeType.PAID },
        },
      },
      select: {
        days: true,
        application: { select: { employeeId: true } },
      },
    })

    const map = new Map<string, number>()
    for (const row of rows) {
      const empId = row.application.employeeId
      map.set(empId, (map.get(empId) ?? 0) + Number(row.days))
    }
    return map
  }

  /**
   * Sums approved paid leave days allocated in `year` for requests starting on or before `cutoffMonth`.
   * Used for FIFO carry-over expiration so carry-over days already consumed before the deadline do not expire.
   */
  async getUsedAllocatedDaysBeforeMonth(
    employeeId: string,
    year: number,
    cutoffMonth: number,
  ): Promise<number> {
    const cutoffEndUtc = new Date(Date.UTC(year, cutoffMonth, 0, 23, 59, 59, 999))
    const agg = await this.prisma.applicationLeaveAllocation.aggregate({
      where: {
        year,
        application: {
          employeeId,
          type: ApplicationType.LEAVE,
          status: ApplicationStatus.APPROVED,
          startDate: { lte: cutoffEndUtc },
          leaveDetail: { regimeType: RegimeType.PAID },
        },
      },
      _sum: { days: true },
    })
    return Number(agg._sum.days ?? 0)
  }

  /**
   * Batch version of `getUsedAllocatedDaysBeforeMonth` keyed by `employeeId`.
   */
  async getUsedAllocatedDaysBeforeMonthByYear(
    year: number,
    cutoffMonth: number,
  ): Promise<Map<string, number>> {
    const cutoffEndUtc = new Date(Date.UTC(year, cutoffMonth, 0, 23, 59, 59, 999))
    const rows = await this.prisma.applicationLeaveAllocation.findMany({
      where: {
        year,
        application: {
          type: ApplicationType.LEAVE,
          status: ApplicationStatus.APPROVED,
          startDate: { lte: cutoffEndUtc },
          leaveDetail: { regimeType: RegimeType.PAID },
        },
      },
      select: {
        days: true,
        application: { select: { employeeId: true } },
      },
    })
    const map = new Map<string, number>()
    for (const row of rows) {
      const empId = row.application.employeeId
      map.set(empId, (map.get(empId) ?? 0) + Number(row.days))
    }
    return map
  }

  async listAdjustments(employeeId: string, year: number): Promise<ILeaveBalanceAdjustmentDTO[]> {
    const rows = await this.prisma.leaveBalanceAdjustment.findMany({
      where: { employeeId, year },
      include: { createdBy: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
    })
    return rows.map((row) => ({
      id: row.id,
      employeeId: row.employeeId,
      year: row.year,
      days: Number(row.days),
      type: row.type as ILeaveAdjustmentType,
      reason: row.reason,
      payrollYear: row.payrollYear,
      payrollMonth: row.payrollMonth,
      createdById: row.createdById,
      createdByName: row.createdBy.fullName,
      createdAt: row.createdAt.toISOString(),
    }))
  }

  async createAdjustment(
    data: {
      employeeId: string
      year: number
      days: number
      type: ILeaveAdjustmentType
      reason: string
      payrollYear: number | null
      payrollMonth: number | null
      createdById: string
    },
    tx: LeaveDbClient,
  ): Promise<ILeaveBalanceAdjustmentDTO> {
    const created = await tx.leaveBalanceAdjustment.create({
      data: {
        employeeId: data.employeeId,
        year: data.year,
        days: data.days,
        type: data.type as LeaveAdjustmentType,
        reason: data.reason,
        payrollYear: data.payrollYear,
        payrollMonth: data.payrollMonth,
        createdById: data.createdById,
      },
      include: { createdBy: { select: { fullName: true } } },
    })

    await tx.employeeLeaveBalance.update({
      where: { employeeId_year: { employeeId: data.employeeId, year: data.year } },
      data: {
        adjustmentDays: { increment: data.days },
        totalDays: { increment: data.days },
      },
    })

    return {
      id: created.id,
      employeeId: created.employeeId,
      year: created.year,
      days: Number(created.days),
      type: created.type as ILeaveAdjustmentType,
      reason: created.reason,
      payrollYear: created.payrollYear,
      payrollMonth: created.payrollMonth,
      createdById: created.createdById,
      createdByName: created.createdBy.fullName,
      createdAt: created.createdAt.toISOString(),
    }
  }

  async getEncashedDaysByEmployeeIds(
    employeeIds: string[],
    year: number,
    month: number,
  ): Promise<Map<string, number>> {
    if (employeeIds.length === 0) return new Map()
    const rows = await this.prisma.leaveBalanceAdjustment.groupBy({
      by: ["employeeId"],
      where: {
        employeeId: { in: employeeIds },
        type: LEAVE_ADJUSTMENT_TYPE.ENCASHMENT as LeaveAdjustmentType,
        payrollYear: year,
        payrollMonth: month,
      },
      _sum: { days: true },
    })
    const result = new Map<string, number>()
    for (const row of rows) {
      // Encashment adjustments are stored as negative deductions from the leave pool.
      result.set(row.employeeId, Math.abs(Number(row._sum.days ?? 0)))
    }
    return result
  }

  async getEmployeeShiftsInRange(employeeId: string, startDate: Date, endDate: Date) {
    return this.prisma.employeeShift.findMany({
      where: {
        employeeId,
        assignedDate: { gte: startDate, lte: endDate },
        status: { notIn: [ShiftStatus.CANCELLED, ShiftStatus.HOLIDAY_PENDING] },
      },
      select: {
        id: true,
        shiftId: true,
        assignedDate: true,
        shift: {
          select: {
            startTime: true,
            endTime: true,
            breakStartTime: true,
            breakEndTime: true,
            workDayValue: true,
          },
        },
      },
      orderBy: { assignedDate: "asc" },
    })
  }

  async getApplicableHolidayDateKeys(
    employeeId: string,
    positionId: string | null,
    startDate: Date,
    endDate: Date,
  ): Promise<Set<string>> {
    const holidays = await this.prisma.holidayCalendar.findMany({
      where: { date: { gte: startDate, lte: endDate } },
      select: {
        date: true,
        scope: true,
        positionId: true,
        assignees: { select: { employeeId: true } },
      },
    })

    const dateKeys = new Set<string>()
    for (const holiday of holidays) {
      const applies =
        holiday.scope === HolidayScope.ALL ||
        (holiday.scope === HolidayScope.POSITION &&
          Boolean(positionId) &&
          holiday.positionId === positionId) ||
        (holiday.scope === HolidayScope.EMPLOYEES &&
          holiday.assignees.some((a) => a.employeeId === employeeId))
      if (applies) {
        dateKeys.add(toDateKey(holiday.date))
      }
    }
    return dateKeys
  }

  async hasWorkedAttendanceInRange(
    employeeId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<boolean> {
    const existing = await this.prisma.attendanceRecord.findFirst({
      where: {
        employeeId,
        date: { gte: startDate, lte: endDate },
        checkInAt: { not: null },
      },
      select: { id: true },
    })
    return existing !== null
  }

  async hasLockedPayrollOverlap(
    startDate: Date,
    endDate: Date,
  ): Promise<{ month: number; year: number } | null> {
    const startYm = startDate.getUTCFullYear() * 100 + (startDate.getUTCMonth() + 1)
    const endYm = endDate.getUTCFullYear() * 100 + (endDate.getUTCMonth() + 1)

    const lockedPayrolls = await this.prisma.payroll.findMany({
      where: {
        status: { in: [PayrollStatus.APPROVED, PayrollStatus.PAID] },
      },
      select: { periodMonth: true, periodYear: true },
      orderBy: [{ periodYear: "desc" }, { periodMonth: "desc" }],
    })

    for (const payroll of lockedPayrolls) {
      const ym = payroll.periodYear * 100 + payroll.periodMonth
      if (ym >= startYm && ym <= endYm) {
        return { month: payroll.periodMonth, year: payroll.periodYear }
      }
    }
    return null
  }

  async runInTransaction<T>(fn: (tx: LeaveDbClient) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(fn, { timeout: 15000, maxWait: 10000 })
  }
}
