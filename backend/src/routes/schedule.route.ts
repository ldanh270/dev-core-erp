import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { ScheduleController } from "@/controllers/schedule.controller.ts"
import { SystemSettingsController } from "@/controllers/system-settings.controller.ts"
import { prisma } from "@/libs/database.ts"
import { authenticate } from "@/middlewares/auth.middleware.ts"
import { requirePermission } from "@/middlewares/permission.middleware.ts"
import { PrismaEmployeeShiftRepository } from "@/repositories/employee-shift.repository.ts"
import { PrismaShiftScheduleRepository } from "@/repositories/schedule.repository.ts"
import { PrismaWorkingShiftRepository } from "@/repositories/shift.repository.ts"
import { PrismaSystemSettingsRepository } from "@/repositories/system-settings.repository.ts"
import { ScheduleService } from "@/services/schedule.service.ts"
import { SystemSettingsService } from "@/services/system-settings.service.ts"

import express from "express"

/** Express router mounting employee shift schedule assignment, overrides, generation, and cron settings endpoints. */
const scheduleRoutes = express.Router()

const scheduleRepo = new PrismaShiftScheduleRepository(prisma)
const employeeShiftRepo = new PrismaEmployeeShiftRepository(prisma)
const workingShiftRepo = new PrismaWorkingShiftRepository(prisma)
const service = new ScheduleService(scheduleRepo, employeeShiftRepo, workingShiftRepo)
const controller = new ScheduleController(service)

const settingsRepo = new PrismaSystemSettingsRepository(prisma)
const settingsService = new SystemSettingsService(settingsRepo)
const settingsController = new SystemSettingsController(settingsService)

scheduleRoutes.use(authenticate)

// Employee self-service schedule reads.
scheduleRoutes.get("/my", controller.getEmployeeSchedule)
scheduleRoutes.get("/my/shifts", controller.getMyShifts)
scheduleRoutes.get("/my/week", controller.getEmployeePlannedWeek)
scheduleRoutes.get("/my/all", controller.listEmployeeSchedules)

// Admin roster reads and writes stay permission-gated under attendance scopes.
scheduleRoutes.get(
  "/employees/week",
  requirePermission(PERMISSION_CODE.ATTENDANCE_READ),
  controller.getEmployeesPlannedWeeks,
)
scheduleRoutes.get(
  "/employee/:employeeId",
  requirePermission(PERMISSION_CODE.ATTENDANCE_READ),
  controller.getEmployeeScheduleById,
)
scheduleRoutes.get(
  "/employee/:employeeId/week",
  requirePermission(PERMISSION_CODE.ATTENDANCE_READ),
  controller.getEmployeePlannedWeekById,
)
scheduleRoutes.get(
  "/employee/:employeeId/all",
  requirePermission(PERMISSION_CODE.ATTENDANCE_READ),
  controller.listEmployeeSchedulesById,
)
scheduleRoutes.get(
  "/employee/:employeeId/shifts",
  requirePermission(PERMISSION_CODE.ATTENDANCE_READ),
  controller.getShiftsByEmployee,
)

scheduleRoutes.post(
  "/assign",
  requirePermission(PERMISSION_CODE.ATTENDANCE_UPDATE),
  controller.assignSchedule,
)
scheduleRoutes.post(
  "/override",
  requirePermission(PERMISSION_CODE.ATTENDANCE_UPDATE),
  controller.overrideShift,
)
scheduleRoutes.post(
  "/generate/preview",
  requirePermission(PERMISSION_CODE.ATTENDANCE_UPDATE),
  controller.previewGeneratedShifts,
)
scheduleRoutes.post(
  "/generate",
  requirePermission(PERMISSION_CODE.ATTENDANCE_UPDATE),
  controller.generateShifts,
)

scheduleRoutes.get(
  "/settings",
  requirePermission(PERMISSION_CODE.ATTENDANCE_READ),
  settingsController.getWeeklyScheduleSettings as express.RequestHandler,
)
scheduleRoutes.put(
  "/settings",
  requirePermission(PERMISSION_CODE.ATTENDANCE_UPDATE),
  settingsController.updateWeeklyScheduleSettings as express.RequestHandler,
)

export default scheduleRoutes
