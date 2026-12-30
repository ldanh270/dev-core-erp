import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { LeaveBalanceController } from "@/controllers/leave-balance.controller.ts"
import { prisma } from "@/libs/database.ts"
import { authenticate } from "@/middlewares/auth.middleware.ts"
import { requireAnyPermission, requirePermission } from "@/middlewares/permission.middleware.ts"
import { PrismaLeaveBalanceRepository } from "@/repositories/leave-balance.repository.ts"
import { authorizationService } from "@/services/authorization.service.ts"
import { LeaveBalanceService } from "@/services/leave-balance.service.ts"

import express from "express"

/** Express router wiring leave policy settings, self/workforce leave balances, and adjustment endpoints. */
const leaveBalanceRoutes = express.Router()

const repository = new PrismaLeaveBalanceRepository(prisma)
const service = new LeaveBalanceService(repository, authorizationService)
const controller = new LeaveBalanceController(service)

leaveBalanceRoutes.use(authenticate)

// Employee self-service leave balance (includes personal adjustment ledger)
leaveBalanceRoutes.get("/balance", controller.getMyBalance)

// Leave policy settings (read-only for authenticated forms; write/preview restricted to policy editors)
leaveBalanceRoutes.get("/policy", controller.getPolicy)
leaveBalanceRoutes.put(
  "/policy",
  requirePermission(PERMISSION_CODE.LEAVE_POLICY_UPDATE),
  controller.updatePolicy,
)
leaveBalanceRoutes.post(
  "/policy/preview",
  requirePermission(PERMISSION_CODE.LEAVE_POLICY_UPDATE),
  controller.previewFormula,
)

// Scoped workforce leave balances (ALL for HR/Admin/GM; SUBORDINATES for Managers/Team Leaders)
leaveBalanceRoutes.get(
  "/balances",
  requireAnyPermission([
    PERMISSION_CODE.LEAVE_BALANCE_READ_ALL,
    PERMISSION_CODE.LEAVE_BALANCE_READ_SUBORDINATES,
  ]),
  controller.listBalances,
)
leaveBalanceRoutes.get(
  "/balances/:employeeId",
  requireAnyPermission([
    PERMISSION_CODE.LEAVE_BALANCE_READ_ALL,
    PERMISSION_CODE.LEAVE_BALANCE_READ_SUBORDINATES,
  ]),
  controller.getEmployeeBalance,
)
leaveBalanceRoutes.post(
  "/balances/:employeeId/adjustments",
  requirePermission(PERMISSION_CODE.LEAVE_BALANCE_ADJUST),
  controller.createAdjustment,
)

export default leaveBalanceRoutes
