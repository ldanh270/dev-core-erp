import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { PayrollAdjustmentController } from "@/controllers/payroll-adjustment.controller.ts"
import { prisma } from "@/libs/database.ts"
import { authenticate } from "@/middlewares/auth.middleware.ts"
import { requirePermission } from "@/middlewares/permission.middleware.ts"
import { PayrollAdjustmentService } from "@/services/payroll-adjustment.service.ts"

import express from "express"

/** Express router mounting period-scoped payroll adjustment preview and CRUD endpoints. */
const payrollAdjustmentRoutes = express.Router()

const service = new PayrollAdjustmentService(prisma)
const controller = new PayrollAdjustmentController(service)

payrollAdjustmentRoutes.use(authenticate)
payrollAdjustmentRoutes.use(requirePermission(PERMISSION_CODE.PAYROLL_READ))

payrollAdjustmentRoutes.get("/", controller.listAdjustments)
payrollAdjustmentRoutes.post(
  "/preview",
  requirePermission(PERMISSION_CODE.PAYROLL_CREATE),
  controller.previewAdjustment,
)
payrollAdjustmentRoutes.post(
  "/",
  requirePermission(PERMISSION_CODE.PAYROLL_CREATE),
  controller.createAdjustment,
)
payrollAdjustmentRoutes.patch(
  "/:id",
  requirePermission(PERMISSION_CODE.PAYROLL_UPDATE),
  controller.updateAdjustment,
)
payrollAdjustmentRoutes.put(
  "/:id",
  requirePermission(PERMISSION_CODE.PAYROLL_UPDATE),
  controller.updateAdjustment,
)
payrollAdjustmentRoutes.delete(
  "/:id",
  requirePermission(PERMISSION_CODE.PAYROLL_DELETE),
  controller.deleteAdjustment,
)

export default payrollAdjustmentRoutes
