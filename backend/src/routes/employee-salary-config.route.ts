import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { EmployeeSalaryConfigController } from "@/controllers/employee-salary-config.controller.ts"
import { prisma } from "@/libs/database.ts"
import { authenticate } from "@/middlewares/auth.middleware.ts"
import { requirePermission } from "@/middlewares/permission.middleware.ts"
import { PrismaEmployeeSalaryConfigRepository } from "@/repositories/employee-salary-config.repository.ts"
import { EmployeeSalaryConfigService } from "@/services/employee-salary-config.service.ts"

import express from "express"

/** Express router wiring employee salary configuration lookup, history, and assignment endpoints. */
const employeeSalaryConfigRoutes = express.Router()

const repo = new PrismaEmployeeSalaryConfigRepository(prisma)
const service = new EmployeeSalaryConfigService(repo, prisma)
const controller = new EmployeeSalaryConfigController(service)

employeeSalaryConfigRoutes.use(authenticate)
employeeSalaryConfigRoutes.use(requirePermission(PERMISSION_CODE.PAYROLL_READ))

employeeSalaryConfigRoutes.post(
  "/salary-config/bulk-assign",
  requirePermission(PERMISSION_CODE.PAYROLL_CREATE),
  controller.bulkAssignTemplate,
)
employeeSalaryConfigRoutes.get("/:id/salary-config", controller.getActiveConfig)
employeeSalaryConfigRoutes.get("/:id/salary-config/history", controller.getConfigHistory)
employeeSalaryConfigRoutes.post(
  "/:id/salary-config",
  requirePermission(PERMISSION_CODE.PAYROLL_CREATE),
  controller.assignConfig,
)

export default employeeSalaryConfigRoutes
