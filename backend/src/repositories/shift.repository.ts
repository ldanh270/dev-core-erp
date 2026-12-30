import { ATTENDANCE_ERROR_MESSAGES } from "@/configs/messages/attendance.message.ts"
import { ATTENDANCE_TIME_RULES } from "@/configs/rules/attendance.config.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  ICreateWorkingShiftDTO,
  IUpdateWorkingShiftDTO,
  IWorkingShiftRepository,
} from "@/types/shift.types.ts"
import {
  resolveAttendanceTimeZone,
  suggestTimeZoneFromCoordinates,
} from "@/utils/attendance/attendance-time-zone.util.ts"
import { AppError } from "@/utils/error.util.ts"

import { PrismaClient } from "@prisma/client"

import { BaseRepository } from "./base.repository.ts"

/**
 * Repository implementation for managing working shifts using Prisma.
 */
export class PrismaWorkingShiftRepository
  extends BaseRepository
  implements IWorkingShiftRepository
{
  /**
   * Creates a new PrismaWorkingShiftRepository instance.
   * @param prisma - The PrismaClient instance.
   */
  constructor(prisma: PrismaClient) {
    super(prisma)
  }

  /**
   * Parses a time string (HH:mm) into minutes from the start of the day.
   * @param timeStr - The time string.
   * @returns The number of minutes or undefined if timeStr is not provided.
   */
  private parseTime(timeStr?: string): number | undefined {
    if (!timeStr) return undefined
    const [hours, minutes] = timeStr.split(":").map(Number)
    return hours * ATTENDANCE_TIME_RULES.MINUTES_PER_HOUR + minutes
  }

  /**
   * Creates a new working shift.
   * @param data - The shift creation data.
   * @returns The created working shift.
   */
  async create(data: ICreateWorkingShiftDTO): ReturnType<IWorkingShiftRepository["create"]> {
    const requireGps = data.requireGps ?? data.gps !== null
    const hasCompleteGps =
      data.gps != null &&
      data.gps.lat != null &&
      data.gps.lng != null &&
      data.gps.radiusMeters != null

    if (requireGps && !hasCompleteGps) {
      throw new AppError(
        ATTENDANCE_ERROR_MESSAGES.SHIFT_GPS_REQUIRED,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.REPOSITORY,
      )
    }

    const gps = requireGps ? data.gps : null
    const timezone = data.timezone
      ? resolveAttendanceTimeZone(data.timezone)
      : gps
        ? suggestTimeZoneFromCoordinates(gps.lat, gps.lng)
        : ATTENDANCE_TIME_RULES.TIME_ZONE

    return this.prisma.workingShift.create({
      data: {
        name: data.name,
        startTime: this.parseTime(data.startTime) as number,
        endTime: this.parseTime(data.endTime) as number,
        // Undefined persists as SQL NULL, preserving legacy shifts without an unpaid break.
        breakStartTime: this.parseTime(data.breakStartTime ?? undefined),
        breakEndTime: this.parseTime(data.breakEndTime ?? undefined),
        workDayValue: data.workDayValue ?? 1,
        gpsLat: gps?.lat ?? null,
        gpsLng: gps?.lng ?? null,
        gpsRadiusMeters: gps?.radiusMeters ?? null,
        requireGps,
        timezone,
        isActive: data.isActive ?? true,
        createdById: data.createdById || "system", // Fallback if missing
      },
    })
  }

  /**
   * Updates an existing working shift.
   * @param id - The shift ID.
   * @param data - The updated shift data.
   * @returns The updated working shift or null if not found.
   */
  async update(
    id: string,
    data: IUpdateWorkingShiftDTO,
  ): ReturnType<IWorkingShiftRepository["update"]> {
    const updateData: Record<string, unknown> = {}

    if (data.name !== undefined) updateData.name = data.name
    if (data.startTime !== undefined) updateData.startTime = this.parseTime(data.startTime)
    if (data.endTime !== undefined) updateData.endTime = this.parseTime(data.endTime)
    if (data.breakStartTime !== undefined) {
      // PATCH null explicitly removes an existing break; omitted leaves it unchanged.
      updateData.breakStartTime =
        data.breakStartTime === null ? null : this.parseTime(data.breakStartTime)
    }
    if (data.breakEndTime !== undefined) {
      // Both break fields are validated as a pair at the Zod boundary.
      updateData.breakEndTime =
        data.breakEndTime === null ? null : this.parseTime(data.breakEndTime)
    }
    if (data.workDayValue !== undefined) {
      updateData.workDayValue = data.workDayValue
    }
    if (data.isActive !== undefined) updateData.isActive = data.isActive

    if (data.gps === null || data.requireGps === false) {
      // Explicit null or requireGps=false clears geofence cleanly now that gpsRadiusMeters is nullable.
      updateData.gpsLat = null
      updateData.gpsLng = null
      updateData.gpsRadiusMeters = null
      updateData.requireGps = false
    } else if (data.gps) {
      updateData.gpsLat = data.gps.lat
      updateData.gpsLng = data.gps.lng
      updateData.gpsRadiusMeters = data.gps.radiusMeters ?? null
      updateData.requireGps = data.requireGps ?? true
      if (data.timezone === undefined) {
        updateData.timezone = suggestTimeZoneFromCoordinates(data.gps.lat, data.gps.lng)
      }
    } else if (data.requireGps !== undefined) {
      updateData.requireGps = data.requireGps
    }

    if (data.timezone !== undefined) {
      updateData.timezone = resolveAttendanceTimeZone(data.timezone)
    }

    return this.prisma.workingShift.update({
      where: { id },
      data: updateData,
    })
  }

  /**
   * Finds a working shift by ID.
   * @param id - The shift ID.
   * @returns The working shift or null if not found.
   */
  async findById(id: string): ReturnType<IWorkingShiftRepository["findById"]> {
    return this.prisma.workingShift.findUnique({ where: { id } })
  }

  /**
   * Lists all working shifts.
   * @returns An array of all working shifts.
   */
  async listAll(): ReturnType<IWorkingShiftRepository["listAll"]> {
    return this.prisma.workingShift.findMany({ orderBy: { createdAt: "desc" } })
  }

  /**
   * Deletes a working shift.
   * @param id - The shift ID.
   */
  async delete(id: string): Promise<void> {
    await this.prisma.workingShift.delete({ where: { id } })
  }
}
