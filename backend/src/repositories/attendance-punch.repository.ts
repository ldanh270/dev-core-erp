import {
  ATTENDANCE_PUNCH_SOURCE,
  type IAttendancePunchDirection,
  type IAttendancePunchSource,
} from "@/configs/entities/attendance.config.ts"
import type {
  IAttendancePunchDTO,
  IAttendancePunchRepository,
} from "@/types/attendance.types.ts"

import { PrismaClient } from "@prisma/client"

import { BaseRepository } from "./base.repository.ts"

/**
 * Prisma repository for immutable raw attendance punch logs.
 * @pattern Repository
 */
export class PrismaAttendancePunchRepository
  extends BaseRepository
  implements IAttendancePunchRepository
{
  constructor(prisma: PrismaClient) {
    super(prisma)
  }

  async create(data: {
    employeeId: string
    punchedAt: Date
    lat?: number | null
    lng?: number | null
    source?: IAttendancePunchSource
    employeeShiftId?: string | null
    direction?: IAttendancePunchDirection | null
    applicationId?: string | null
  }): Promise<IAttendancePunchDTO> {
    return this.prisma.attendancePunch.create({
      data: {
        employeeId: data.employeeId,
        punchedAt: data.punchedAt,
        lat: data.lat ?? null,
        lng: data.lng ?? null,
        source: data.source ?? ATTENDANCE_PUNCH_SOURCE.DEVICE,
        employeeShiftId: data.employeeShiftId ?? null,
        direction: data.direction ?? null,
        applicationId: data.applicationId ?? null,
      },
    })
  }

  async findLatestByEmployee(employeeId: string): Promise<IAttendancePunchDTO | null> {
    return this.prisma.attendancePunch.findFirst({
      where: {
        employeeId,
        source: ATTENDANCE_PUNCH_SOURCE.DEVICE,
      },
      orderBy: { punchedAt: "desc" },
    })
  }

  async listByEmployeeBetween(
    employeeId: string,
    startInclusive: Date,
    endExclusive: Date,
  ): Promise<IAttendancePunchDTO[]> {
    return this.prisma.attendancePunch.findMany({
      where: {
        employeeId,
        punchedAt: {
          gte: startInclusive,
          lt: endExclusive,
        },
      },
      orderBy: { punchedAt: "asc" },
    })
  }
}
