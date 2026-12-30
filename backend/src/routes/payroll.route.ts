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

/** Express router wiring payroll cycle generation, matrix overrides, approval workflow, and payslip endpoints. */
const payrollRoutes = express.Router()

const payrollRepo = new PrismaPayrollRepository(prisma)
const payslipRepo = new PrismaPayslipRepository(prisma)
const configRepo = new PrismaEmployeeSalaryConfigRepository(prisma)
const attendanceRepo = new PrismaAttendanceRepository(prisma)
const spentTimeRepo = new PrismaSpentTimeRepository(prisma)
const employeeRepo = new PrismaEmployeeRepository(prisma)
const settingsRepo = new PrismaSystemSettingsRepository(prisma)
const settingsService = new SystemSettingsService(settingsRepo)
const settingsController = new SystemSettingsController(settingsService)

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

// Eligible employees preview & generation
payrollRoutes.post(
  "/preview-eligible-employees",
  requirePermission(PERMISSION_CODE.PAYROLL_CREATE),
  controller.previewEligibleEmployees,
)
payrollRoutes.post(
  "/generate",
  requirePermission(PERMISSION_CODE.PAYROLL_CREATE),
  controller.generatePayroll,
)

payrollRoutes.get("/", controller.listPayrolls)
payrollRoutes.get(
  "/employee/:empId/payslips",
  requirePermission(PAYROLL_APPROVAL_PERMISSIONS.READ),
  controller.getEmployeePayslips,
)
payrollRoutes.get("/:id", controller.getPayroll)
payrollRoutes.get("/:id/audit-logs", controller.getAuditLogs)
payrollRoutes.get("/:id/payslips/:empId", controller.getPayslip)

// Formula-driven edits & recalculation (DRAFT / REJECTED only, audited)
payrollRoutes.patch(
  "/:id/items/:itemId/formula",
  requirePermission(PERMISSION_CODE.PAYROLL_UPDATE),
  controller.updateColumnFormula,
)
payrollRoutes.patch(
  "/:id/payslips/:payslipId/details/:detailId/formula",
  requirePermission(PERMISSION_CODE.PAYROLL_UPDATE),
  controller.updateCellFormula,
)
payrollRoutes.post(
  "/:id/recalculate",
  requirePermission(PERMISSION_CODE.PAYROLL_UPDATE),
  controller.recalculatePayroll,
)

// Lifecycle transitions
payrollRoutes.post(
  "/:id/submit",
  requirePermission(PERMISSION_CODE.PAYROLL_UPDATE),
  controller.submitPayroll,
)
payrollRoutes.patch(
  "/:id/submit",
  requirePermission(PERMISSION_CODE.PAYROLL_UPDATE),
  controller.submitPayroll,
)
payrollRoutes.post(
  "/:id/approve",
  requirePermission(PAYROLL_APPROVAL_PERMISSIONS.APPROVE),
  controller.approvePayroll,
)
payrollRoutes.patch(
  "/:id/approve",
  requirePermission(PAYROLL_APPROVAL_PERMISSIONS.APPROVE),
  controller.approvePayroll,
)
payrollRoutes.post(
  "/:id/reject",
  requirePermission(PAYROLL_APPROVAL_PERMISSIONS.APPROVE),
  controller.rejectPayroll,
)
payrollRoutes.patch(
  "/:id/reject",
  requirePermission(PAYROLL_APPROVAL_PERMISSIONS.APPROVE),
  controller.rejectPayroll,
)
payrollRoutes.post(
  "/:id/reopen",
  requirePermission(PERMISSION_CODE.PAYROLL_UPDATE),
  controller.reopenPayroll,
)
payrollRoutes.patch(
  "/:id/reopen",
  requirePermission(PERMISSION_CODE.PAYROLL_UPDATE),
  controller.reopenPayroll,
)
payrollRoutes.post(
  "/:id/pay",
  requirePermission(PAYROLL_APPROVAL_PERMISSIONS.APPROVE),
  controller.markPayrollPaid,
)
payrollRoutes.patch(
  "/:id/pay",
  requirePermission(PAYROLL_APPROVAL_PERMISSIONS.APPROVE),
  controller.markPayrollPaid,
)
payrollRoutes.delete(
  "/:id",
  requirePermission(PERMISSION_CODE.PAYROLL_DELETE),
  controller.deletePayroll,
)

export default payrollRoutes
