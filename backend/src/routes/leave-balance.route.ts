import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { LeaveBalanceController } from "@/controllers/leave-balance.controller.ts"
import { prisma } from "@/libs/database.ts"
import { authenticate } from "@/middlewares/auth.middleware.ts"
import { requireAnyPermission, requirePermission } from "@/middlewares/permission.middleware.ts"
import { PrismaLeaveBalanceRepository } from "@/repositories/leave-balance.repository.ts"
import { LeaveBalanceService } from "@/services/leave-balance.service.ts"

import express from "express"

const leaveBalanceRoutes = express.Router()

const repository = new PrismaLeaveBalanceRepository(prisma)
const service = new LeaveBalanceService(repository)
const controller = new LeaveBalanceController(service)

leaveBalanceRoutes.use(authenticate)

// Employee self-service leave balance (includes adjustment ledger)
leaveBalanceRoutes.get("/balance", controller.getMyBalance)

// Leave policy settings & live FormulaEngine dry-run preview
leaveBalanceRoutes.get("/policy", controller.getPolicy)
leaveBalanceRoutes.put(
  "/policy",
  requireAnyPermission([PERMISSION_CODE.APPLICATION_APPROVE, PERMISSION_CODE.ATTENDANCE_UPDATE]),
  controller.updatePolicy,
)
leaveBalanceRoutes.post(
  "/policy/preview",
  requireAnyPermission([PERMISSION_CODE.APPLICATION_APPROVE, PERMISSION_CODE.ATTENDANCE_UPDATE]),
  controller.previewFormula,
)

// HR/Admin workforce leave balances & audit-safe adjustment ledger
leaveBalanceRoutes.get(
  "/balances",
  requireAnyPermission([PERMISSION_CODE.APPLICATION_READ, PERMISSION_CODE.ATTENDANCE_READ]),
  controller.listBalances,
)
leaveBalanceRoutes.get(
  "/balances/:employeeId",
  requireAnyPermission([PERMISSION_CODE.APPLICATION_READ, PERMISSION_CODE.ATTENDANCE_READ]),
  controller.getEmployeeBalance,
)
leaveBalanceRoutes.post(
  "/balances/:employeeId/adjustments",
  requirePermission(PERMISSION_CODE.APPLICATION_APPROVE),
  controller.createAdjustment,
)

export default leaveBalanceRoutes
