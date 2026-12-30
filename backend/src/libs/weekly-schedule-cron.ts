import {
  WEEKLY_SCHEDULE_DEFAULTS,
  WEEKLY_SCHEDULE_SETTINGS_ID,
} from "@/configs/entities/attendance.config.ts"
import { ATTENDANCE_TIME_RULES } from "@/configs/rules/attendance.config.ts"
import { prisma } from "@/libs/database.ts"
import { PrismaEmployeeShiftRepository } from "@/repositories/employee-shift.repository.ts"
import { PrismaShiftScheduleRepository } from "@/repositories/schedule.repository.ts"
import { ScheduleService } from "@/services/schedule.service.ts"
import { getAttendanceLocalParts } from "@/utils/attendance/attendance-time-zone.util.ts"
import { logger } from "@/utils/logger.util.ts"

import cron from "node-cron"

const scheduleRepo = new PrismaShiftScheduleRepository(prisma)
const employeeShiftRepo = new PrismaEmployeeShiftRepository(prisma)
const scheduleService = new ScheduleService(scheduleRepo, employeeShiftRepo)

function addUtcDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setUTCDate(result.getUTCDate() + days)
  return result
}

/**
 * Registers the per-minute cron job that checks weekly schedule auto-generation settings
 * and materializes upcoming employee shift schedules at the configured local day/time.
 */
export const initWeeklyScheduleCron = () => {
  cron.schedule(
    "* * * * *",
    async () => {
      try {
        const settings = await prisma.weeklyScheduleSettings.findUnique({
          where: { id: WEEKLY_SCHEDULE_SETTINGS_ID },
        })
        if (!settings) return

        const now = new Date()
        const local = getAttendanceLocalParts(now, ATTENDANCE_TIME_RULES.TIME_ZONE)
        if (
          local.dayOfWeek !== settings.triggerDayOfWeek ||
          local.hour !== settings.triggerHour ||
          local.minute !== settings.triggerMinute
        ) {
          return
        }

        const weekStart = new Date(Date.UTC(local.year, local.month - 1, local.day))
        const weekKey = `${local.year}-${String(local.month).padStart(2, "0")}-${String(local.day).padStart(2, "0")}`
        if (settings.lastGeneratedWeekKey === weekKey) return

        const employeeIds = await scheduleRepo.findEmployeeIdsWithActiveTemplateSchedule(weekStart)
        const weekEnd = addUtcDays(weekStart, 6)

        if (employeeIds.length > 0) {
          const result = await scheduleService.generateShifts({
            employeeIds,
            startDate: weekKey,
            endDate: weekEnd.toISOString().slice(0, 10),
            createdById: settings.updatedById,
          })
          logger.info(
            `[CRON] Weekly shifts generated for week ${weekKey}: created=${result.created}, updated=${result.updated}, skipped=${result.skipped}`,
          )
        }

        await prisma.weeklyScheduleSettings.update({
          where: { id: WEEKLY_SCHEDULE_SETTINGS_ID },
          data: { lastGeneratedWeekKey: weekKey },
        })
      } catch (error) {
        logger.error("[CRON] Error generating weekly shifts:", error)
      }
    },
    { timezone: ATTENDANCE_TIME_RULES.TIME_ZONE },
  )

  logger.info("[CRON] Weekly schedule auto-generate job scheduled.")
}

/**
 * Returns default singleton configuration for the weekly shift auto-generation cron schedule.
 *
 * @returns Default weekly schedule generation settings record.
 */
export function getDefaultWeeklyScheduleSettings() {
  return {
    id: WEEKLY_SCHEDULE_SETTINGS_ID,
    triggerDayOfWeek: WEEKLY_SCHEDULE_DEFAULTS.TRIGGER_DAY_OF_WEEK,
    triggerHour: WEEKLY_SCHEDULE_DEFAULTS.TRIGGER_HOUR,
    triggerMinute: WEEKLY_SCHEDULE_DEFAULTS.TRIGGER_MINUTE,
    lastGeneratedWeekKey: null as string | null,
  }
}
