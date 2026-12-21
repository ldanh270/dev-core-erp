import { prisma } from "@/libs/database.ts"
import { PrismaAttendancePunchRepository } from "@/repositories/attendance-punch.repository.ts"
import { PrismaAttendanceRepository } from "@/repositories/attendance.repository.ts"
import { PrismaEmployeeShiftRepository } from "@/repositories/employee-shift.repository.ts"
import { AttendanceRecomputeService } from "@/services/attendance-recompute.service.ts"
import { logger } from "@/utils/logger.util.ts"

import { ShiftStatus } from "@prisma/client"
import cron from "node-cron"

const attendanceRepo = new PrismaAttendanceRepository(prisma)
const punchRepo = new PrismaAttendancePunchRepository(prisma)
const employeeShiftRepo = new PrismaEmployeeShiftRepository(prisma)
const recomputeService = new AttendanceRecomputeService(
  prisma,
  attendanceRepo,
  punchRepo,
  employeeShiftRepo,
)

/**
 * Recomputes recently ended scheduled shifts across all shift timezones.
 * Each shift is closed strictly when `now >= region.regionEnd` in its own IANA timezone.
 */
export async function runEndOfDayAttendanceClose(now = new Date()): Promise<number> {
  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  const rangeStart = new Date(todayUtc)
  rangeStart.setUTCDate(rangeStart.getUTCDate() - 2)
  const rangeEnd = new Date(todayUtc)
  rangeEnd.setUTCDate(rangeEnd.getUTCDate() + 1)

  const shifts = await prisma.employeeShift.findMany({
    where: {
      assignedDate: { gte: rangeStart, lte: rangeEnd },
      status: { notIn: [ShiftStatus.CANCELLED, ShiftStatus.HOLIDAY_PENDING] },
    },
    select: { employeeId: true, assignedDate: true },
    distinct: ["employeeId", "assignedDate"],
  })

  for (const { employeeId, assignedDate } of shifts) {
    await recomputeService.recomputeForEmployeeDate({
      employeeId,
      date: assignedDate,
      targetDateOnly: assignedDate,
      now,
      createAbsentForMissing: true,
    })
  }

  return shifts.length
}

/** Schedules hourly attendance close in UTC so multi-timezone shifts close accurately. */
export const initAttendanceCron = () => {
  cron.schedule(
    "0 * * * *",
    async () => {
      try {
        const processed = await runEndOfDayAttendanceClose()
        logger.info(`[CRON] Hourly attendance close completed for ${processed} employee-dates.`)
      } catch (error) {
        logger.error("[CRON] Error during hourly attendance close:", error)
      }
    },
    { timezone: "UTC" },
  )

  logger.info("[CRON] Attendance hourly ABSENT close job scheduled (UTC).")
}
