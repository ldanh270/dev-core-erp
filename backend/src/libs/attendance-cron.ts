import { ATTENDANCE_TIME_RULES } from "@/configs/rules/attendance.config.ts"
import { prisma } from "@/libs/database.ts"
import { PrismaAttendancePunchRepository } from "@/repositories/attendance-punch.repository.ts"
import { PrismaAttendanceRepository } from "@/repositories/attendance.repository.ts"
import { PrismaEmployeeShiftRepository } from "@/repositories/employee-shift.repository.ts"
import { AttendanceRecomputeService } from "@/services/attendance-recompute.service.ts"
import { getAttendanceDateOnly } from "@/utils/attendance/attendance-time-zone.util.ts"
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

/** Recomputes yesterday's scheduled shifts, closing missing punches and marking ABSENT rows. */
export async function runEndOfDayAttendanceClose(now = new Date()): Promise<number> {
  const today = getAttendanceDateOnly(now)
  const yesterday = new Date(today)
  yesterday.setUTCDate(yesterday.getUTCDate() - 1)

  const shifts = await prisma.employeeShift.findMany({
    where: {
      assignedDate: yesterday,
      status: { not: ShiftStatus.CANCELLED },
    },
    select: { employeeId: true },
    distinct: ["employeeId"],
  })

  for (const { employeeId } of shifts) {
    await recomputeService.recomputeForEmployeeDate({
      employeeId,
      date: yesterday,
      targetDateOnly: yesterday,
      now,
      createAbsentForMissing: true,
    })
  }

  return shifts.length
}

/** Schedules daily end-of-day attendance close at 00:10 in the attendance timezone. */
export const initAttendanceCron = () => {
  cron.schedule(
    "10 0 * * *",
    async () => {
      try {
        const processed = await runEndOfDayAttendanceClose()
        logger.info(`[CRON] End-of-day attendance close completed for ${processed} employees.`)
      } catch (error) {
        logger.error("[CRON] Error during end-of-day attendance close:", error)
      }
    },
    { timezone: ATTENDANCE_TIME_RULES.TIME_ZONE },
  )

  logger.info("[CRON] Attendance end-of-day ABSENT close job scheduled (00:10 local).")
}
