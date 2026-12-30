import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { SalaryAdvanceController } from "@/controllers/salary-advance.controller.ts"
import { prisma } from "@/libs/database.ts"
import { authenticate } from "@/middlewares/auth.middleware.ts"
import { requirePermission } from "@/middlewares/permission.middleware.ts"
import { SalaryAdvanceService } from "@/services/salary-advance.service.ts"

import express from "express"

/** Express router wiring personal salary advances, company advance batches, disbursements, and offboarding debt endpoints. */
const salaryAdvanceRoutes = express.Router()

const service = new SalaryAdvanceService(prisma)
const controller = new SalaryAdvanceController(service)

salaryAdvanceRoutes.use(authenticate)

// Employee self-service routes
salaryAdvanceRoutes.get("/my", controller.listMyAdvances)
salaryAdvanceRoutes.post("/request", controller.requestPersonalAdvance)
salaryAdvanceRoutes.patch("/:id/cancel", controller.cancelPersonalAdvance)

// HR / Finance management routes
salaryAdvanceRoutes.use(requirePermission(PERMISSION_CODE.PAYROLL_READ))

salaryAdvanceRoutes.get("/", controller.listAdvances)
salaryAdvanceRoutes.get("/terminated-debt", controller.listTerminatedWithDebt)
salaryAdvanceRoutes.get("/batches", controller.listAdvanceBatches)
salaryAdvanceRoutes.post(
  "/batches/preview",
  requirePermission(PERMISSION_CODE.PAYROLL_CREATE),
  controller.previewAdvanceBatch,
)
salaryAdvanceRoutes.post(
  "/batches",
  requirePermission(PERMISSION_CODE.PAYROLL_CREATE),
  controller.createAdvanceBatch,
)
salaryAdvanceRoutes.patch(
  "/batches/:batchId/disburse",
  requirePermission(PERMISSION_CODE.PAYROLL_APPROVE),
  controller.disburseBatch,
)
salaryAdvanceRoutes.patch(
  "/:id/approve",
  requirePermission(PERMISSION_CODE.PAYROLL_APPROVE),
  controller.approveAdvance,
)
salaryAdvanceRoutes.patch(
  "/:id/reject",
  requirePermission(PERMISSION_CODE.PAYROLL_APPROVE),
  controller.rejectAdvance,
)
salaryAdvanceRoutes.patch(
  "/:id/disburse",
  requirePermission(PERMISSION_CODE.PAYROLL_APPROVE),
  controller.disburseAdvance,
)
salaryAdvanceRoutes.patch(
  "/:id/settle-outside",
  requirePermission(PERMISSION_CODE.PAYROLL_APPROVE),
  controller.settleOutsidePayroll,
)

export default salaryAdvanceRoutes
