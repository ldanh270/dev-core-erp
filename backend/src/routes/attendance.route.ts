import { APP_ROLE } from "@/configs/entities/employee.config.ts"
import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { AttendanceController } from "@/controllers/attendance.controller.ts"
import { prisma } from "@/libs/database.ts"
import { authenticate } from "@/middlewares/auth.middleware.ts"
import { requirePermission, requireRole } from "@/middlewares/permission.middleware.ts"
import { PrismaAttendancePunchRepository } from "@/repositories/attendance-punch.repository.ts"
import { PrismaAttendanceRepository } from "@/repositories/attendance.repository.ts"
import { PrismaEmployeeShiftRepository } from "@/repositories/employee-shift.repository.ts"
import { PrismaEmployeeRepository } from "@/repositories/employee.repository.ts"
import { PrismaHolidayRepository } from "@/repositories/holiday.repository.ts"
import { PrismaShiftScheduleRepository } from "@/repositories/schedule.repository.ts"
import { PrismaWorkingShiftRepository } from "@/repositories/shift.repository.ts"
import { AttendanceRecomputeService } from "@/services/attendance-recompute.service.ts"
import { AttendanceService } from "@/services/attendance.service.ts"

import express from "express"

const attendanceRoutes = express.Router()

const attendanceRepo = new PrismaAttendanceRepository(prisma)
const punchRepo = new PrismaAttendancePunchRepository(prisma)
const employeeShiftRepo = new PrismaEmployeeShiftRepository(prisma)
const scheduleRepo = new PrismaShiftScheduleRepository(prisma)
const holidayRepo = new PrismaHolidayRepository(prisma)
const workingShiftRepo = new PrismaWorkingShiftRepository(prisma)
const employeeRepo = new PrismaEmployeeRepository(prisma)
const recomputeService = new AttendanceRecomputeService(
  prisma,
  attendanceRepo,
  punchRepo,
  employeeShiftRepo,
)

const service = new AttendanceService(
  attendanceRepo,
  punchRepo,
  employeeShiftRepo,
  scheduleRepo,
  holidayRepo,
  workingShiftRepo,
  employeeRepo,
  recomputeService,
)
const controller = new AttendanceController(service)

attendanceRoutes.use(authenticate)

attendanceRoutes.get(
  "/export",
  requirePermission(PERMISSION_CODE.ATTENDANCE_EXPORT),
  controller.exportReport,
)

/** Admin-only workforce matrix; employee self-service continues to use the base record route. */
attendanceRoutes.get(
  "/matrix",
  requirePermission(PERMISSION_CODE.ATTENDANCE_READ),
  requireRole(APP_ROLE.ADMIN),
  controller.queryMatrix,
)

attendanceRoutes.get("/", controller.queryRecords)
attendanceRoutes.post("/scan", controller.scan)

export default attendanceRoutes
