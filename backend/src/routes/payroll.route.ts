import { PAYROLL_APPROVAL_PERMISSIONS } from "@/configs/entities/payroll.config.ts"
import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { PayrollController } from "@/controllers/payroll.controller.ts"
import { SystemSettingsController } from "@/controllers/system-settings.controller.ts"
import { prisma } from "@/libs/database.ts"
import { authenticate } from "@/middlewares/auth.middleware.ts"
import { requirePermission } from "@/middlewares/permission.middleware.ts"
import { PrismaAttendanceRepository } from "@/repositories/attendance.repository.ts"
import { PrismaEmployeeSalaryConfigRepository } from "@/repositories/employee-salary-config.repository.ts"
import { PrismaEmployeeRepository } from "@/repositories/employee.repository.ts"
import { PrismaPayrollRepository } from "@/repositories/payroll.repository.ts"
import { PrismaPayslipRepository } from "@/repositories/payslip.repository.ts"
import { PrismaSpentTimeRepository } from "@/repositories/spent-time.repository.ts"
import { PrismaSystemSettingsRepository } from "@/repositories/system-settings.repository.ts"
import { PayrollNotificationService } from "@/services/payroll-notification.service.ts"
import { PayrollService } from "@/services/payroll.service.ts"
import { SystemSettingsService } from "@/services/system-settings.service.ts"

import express from "express"

const payrollRoutes = express.Router()

const payrollRepo = new PrismaPayrollRepository(prisma)
const payslipRepo = new PrismaPayslipRepository(prisma)
const configRepo = new PrismaEmployeeSalaryConfigRepository(prisma)
const attendanceRepo = new PrismaAttendanceRepository(prisma)
// PT payroll lines come from approved Spent Time × project member hourlyRate, not attendance.
const spentTimeRepo = new PrismaSpentTimeRepository(prisma)
const employeeRepo = new PrismaEmployeeRepository(prisma)
const settingsRepo = new PrismaSystemSettingsRepository(prisma)
const settingsService = new SystemSettingsService(settingsRepo)
const settingsController = new SystemSettingsController(settingsService)

/** Wires HTTP payroll generation to the post-commit notification workflow. */
const service = new PayrollService(
  payrollRepo,
  payslipRepo,
  configRepo,
  attendanceRepo,
  employeeRepo,
  spentTimeRepo,
  settingsRepo,
  prisma,
  new PayrollNotificationService(payrollRepo),
)
const controller = new PayrollController(service)

payrollRoutes.use(authenticate)

// Self / Employee routes
payrollRoutes.get("/my/payslips", controller.getMyPayslips)
payrollRoutes.post("/my/payslips/:payslipId/feedback", controller.submitMyPayslipFeedback)

// HR / GM / Admin routes — require payroll.read as baseline
payrollRoutes.use(requirePermission(PAYROLL_APPROVAL_PERMISSIONS.READ))

// Payroll Settings
payrollRoutes.get(
  "/settings",
  requirePermission(PERMISSION_CODE.PAYROLL_UPDATE),
  settingsController.getPayrollSettings as express.RequestHandler,
)
payrollRoutes.put(
  "/settings",
  requirePermission(PERMISSION_CODE.PAYROLL_UPDATE),
  settingsController.updatePayrollSettings as express.RequestHandler,
)

payrollRoutes.get("/", controller.listPayrolls)
payrollRoutes.get("/:id", controller.getPayroll)
payrollRoutes.get("/:id/payslips/:empId", controller.getPayslip)
payrollRoutes.get(
  "/employee/:empId/payslips",
  requirePermission(PAYROLL_APPROVAL_PERMISSIONS.READ),
  controller.getEmployeePayslips,
)

// Modifying routes for HR / Admin
payrollRoutes.post(
  "/generate",
  requirePermission(PERMISSION_CODE.PAYROLL_CREATE),
  controller.generatePayroll,
)

// Modifying routes for GM / Admin
payrollRoutes.post(
  "/:id/approve",
  requirePermission(PAYROLL_APPROVAL_PERMISSIONS.APPROVE),
  controller.approvePayroll,
)
payrollRoutes.post(
  "/:id/reject",
  requirePermission(PAYROLL_APPROVAL_PERMISSIONS.APPROVE),
  controller.rejectPayroll,
)

export default payrollRoutes
