import { APPLICATION_STATUS } from "@/configs/entities/attendance.config.ts"
import {
  IAttendanceReconcileUpsertDTO,
  IAttendanceRecordDTO,
  IAttendanceRecordQueryDTO,
  IAttendanceRepository,
} from "@/types/attendance.types.ts"
import { getAttendanceDateOnly } from "@/utils/attendance/attendance-time-zone.util.ts"

import { ApplicationType, AttendanceStatus, Prisma, PrismaClient } from "@prisma/client"

import { BaseRepository } from "./base.repository.ts"

function withDisplayTotals<T extends IAttendanceRecordDTO>(record: T): T {
  return {
    ...record,
    totalPaidMinutes: (record.totalWorkMinutes ?? 0) + (record.overtimeMinutes ?? 0),
  }
}

/**
 * Repository implementation for attendance records backed by Prisma.
 * @pattern Repository
 */
export class PrismaAttendanceRepository extends BaseRepository implements IAttendanceRepository {
  constructor(prisma: PrismaClient) {
    super(prisma)
  }

  /**
   * Idempotently persists a reconciled AttendanceRecord and synchronizes its RealShift mirror.
   */
  async upsertReconciledRecord(data: IAttendanceReconcileUpsertDTO): Promise<IAttendanceRecordDTO> {
    return this.prisma.$transaction(async (tx) => {
      const record = await tx.attendanceRecord.upsert({
        where: { employeeShiftId: data.employeeShiftId },
        create: {
          employeeId: data.employeeId,
          employeeShiftId: data.employeeShiftId,
          date: data.date,
          checkInAt: data.checkInAt,
          checkInLat: data.checkInLat,
          checkInLng: data.checkInLng,
          checkOutAt: data.checkOutAt,
          checkOutLat: data.checkOutLat,
          checkOutLng: data.checkOutLng,
          status: data.status,
          punchIssue: data.punchIssue,
          lateMinutes: data.lateMinutes,
          earlyLeaveMinutes: data.earlyLeaveMinutes,
          overtimeMinutes: data.overtimeMinutes,
          totalWorkMinutes: data.totalWorkMinutes,
        },
        update: {
          date: data.date,
          checkInAt: data.checkInAt,
          checkInLat: data.checkInLat,
          checkInLng: data.checkInLng,
          checkOutAt: data.checkOutAt,
          checkOutLat: data.checkOutLat,
          checkOutLng: data.checkOutLng,
          status: data.status,
          punchIssue: data.punchIssue,
          lateMinutes: data.lateMinutes,
          earlyLeaveMinutes: data.earlyLeaveMinutes,
          overtimeMinutes: data.overtimeMinutes,
          totalWorkMinutes: data.totalWorkMinutes,
        },
        include: {
          employeeShift: { include: { shift: true } },
          realShift: true,
        },
      })

      if (data.realShift) {
        await tx.realShift.upsert({
          where: { attendanceRecordId: record.id },
          create: {
            employeeId: data.employeeId,
            attendanceRecordId: record.id,
            date: data.date,
            actualStartTime: data.realShift.actualStartTime,
            actualEndTime: data.realShift.actualEndTime,
            isMatched: data.realShift.isMatched,
          },
          update: {
            date: data.date,
            actualStartTime: data.realShift.actualStartTime,
            actualEndTime: data.realShift.actualEndTime,
            isMatched: data.realShift.isMatched,
          },
        })
      } else {
        // Remove stale non-leave RealShift when a recomputed record loses its check-in punch.
        await tx.realShift.deleteMany({
          where: {
            attendanceRecordId: record.id,
            isPaidLeave: false,
            isUnpaidLeave: false,
          },
        })
      }

      return withDisplayTotals(record)
    })
  }

  /** Finds an attendance record by employee ID and date. */
  async findByEmployeeAndDate(
    employeeId: string,
    date: string | Date,
  ): Promise<IAttendanceRecordDTO | null> {
    const targetDate = getAttendanceDateOnly(date)

    const record = await this.prisma.attendanceRecord.findFirst({
      where: { employeeId, date: targetDate },
      include: {
        employeeShift: { include: { shift: true } },
        realShift: true,
      },
    })
    return record ? withDisplayTotals(record) : null
  }

  /** Finds an attendance record by its unique employeeShiftId. */
  async findByEmployeeShiftId(employeeShiftId: string): Promise<IAttendanceRecordDTO | null> {
    const record = await this.prisma.attendanceRecord.findUnique({
      where: { employeeShiftId },
      include: {
        employeeShift: { include: { shift: true } },
        realShift: true,
      },
    })
    return record ? withDisplayTotals(record) : null
  }

  /** Queries attendance records based on filters. */
  async queryRecords(query: IAttendanceRecordQueryDTO): Promise<IAttendanceRecordDTO[]> {
    const where: Prisma.AttendanceRecordWhereInput = {}

    if (query.employeeIds && query.employeeIds.length > 0) {
      where.employeeId = { in: query.employeeIds }
    } else if (query.employeeId) {
      where.employeeId = query.employeeId
    }
    if (query.status) where.status = query.status as AttendanceStatus

    if (query.startDate || query.endDate) {
      where.date = {}
      if (query.startDate) {
        const startDate = getAttendanceDateOnly(query.startDate)
        if (!Number.isNaN(startDate.getTime())) where.date.gte = startDate
      }
      if (query.endDate) {
        const endDate = getAttendanceDateOnly(query.endDate)
        if (!Number.isNaN(endDate.getTime())) where.date.lte = endDate
      }
    }

    const records = await this.prisma.attendanceRecord.findMany({
      where,
      include: {
        employee: {
          select: {
            fullName: true,
            email: true,
          },
        },
        employeeShift: {
          include: {
            shift: true,
          },
        },
        realShift: true,
        correctedByApplication: {
          include: {
            forgotCardDetail: true,
          },
        },
      },
      orderBy: { date: "desc" },
    })

    return records.map(withDisplayTotals)
  }

  /** Returns true when an approved WORK_FROM_HOME application covers this shift. */
  async hasApprovedWorkFromHomeForShift(employeeShiftId: string): Promise<boolean> {
    const match = await this.prisma.application.findFirst({
      where: {
        type: ApplicationType.WORK_FROM_HOME,
        status: APPLICATION_STATUS.APPROVED,
        workFromHomeDetail: { employeeShiftId },
      },
      select: { id: true },
    })
    return Boolean(match)
  }
}
