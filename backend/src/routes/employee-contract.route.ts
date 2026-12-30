import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { EmployeeContractController } from "@/controllers/employee-contract.controller.ts"
import { prisma } from "@/libs/database.ts"
import { authenticate } from "@/middlewares/auth.middleware.ts"
import { requireAnyPermission, requirePermission } from "@/middlewares/permission.middleware.ts"
import { validate } from "@/middlewares/validate.middleware.ts"
import { PrismaEmployeeContractRepository } from "@/repositories/employee-contract.repository.ts"
import {
  createContractSchema,
  renewContractSchema,
  terminateContractSchema,
  updateContractSchema,
} from "@/schemas/employee-contract.schema.ts"
import { EmployeeContractService } from "@/services/employee-contract.service.ts"

import { Router } from "express"

/** Router managing employee contract lifecycle endpoints with RBAC and Zod request validation. */
const router = Router()

// Init DI
const repository = new PrismaEmployeeContractRepository(prisma)
const service = new EmployeeContractService(repository)
const controller = new EmployeeContractController(service)

// Apply authenticate middleware to all routes
router.use(authenticate)

// Read routes (scoped to explicit contract read permission)
router.get("/", requirePermission(PERMISSION_CODE.EMPLOYEE_CONTRACT_READ), controller.list)
router.get(
  "/expiring",
  requirePermission(PERMISSION_CODE.EMPLOYEE_CONTRACT_READ),
  controller.getExpiring,
)
router.get(
  "/employee/:employeeId",
  requireAnyPermission([PERMISSION_CODE.EMPLOYEE_CONTRACT_READ, PERMISSION_CODE.EMPLOYEE_UPDATE]),
  controller.getByEmployeeId,
)
router.get("/:id", requirePermission(PERMISSION_CODE.EMPLOYEE_CONTRACT_READ), controller.getById)

// Mutation routes with explicit RBAC and boundary schema validation
router.post(
  "/",
  requirePermission(PERMISSION_CODE.EMPLOYEE_CREATE),
  validate(createContractSchema),
  controller.create,
)
router.patch(
  "/:id",
  requirePermission(PERMISSION_CODE.EMPLOYEE_UPDATE),
  validate(updateContractSchema),
  controller.update,
)
router.post(
  "/:id/terminate",
  requirePermission(PERMISSION_CODE.EMPLOYEE_UPDATE),
  validate(terminateContractSchema),
  controller.terminate,
)
router.post(
  "/:id/renew",
  requirePermission(PERMISSION_CODE.EMPLOYEE_UPDATE),
  validate(renewContractSchema),
  controller.renew,
)
router.delete("/:id", requirePermission(PERMISSION_CODE.EMPLOYEE_DELETE), controller.delete)

export default router
