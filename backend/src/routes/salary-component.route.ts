import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { SalaryComponentController } from "@/controllers/salary-component.controller.ts"
import { prisma } from "@/libs/database.ts"
import { authenticate } from "@/middlewares/auth.middleware.ts"
import { requirePermission } from "@/middlewares/permission.middleware.ts"
import { PrismaSalaryComponentRepository } from "@/repositories/salary-component.repository.ts"
import { SalaryComponentService } from "@/services/salary-component.service.ts"

import express from "express"

/** Express router mounting salary component CRUD and formula validation/catalog endpoints. */
const salaryComponentRoutes = express.Router()

const repo = new PrismaSalaryComponentRepository(prisma)
const service = new SalaryComponentService(repo)
const controller = new SalaryComponentController(service)

salaryComponentRoutes.use(authenticate)
salaryComponentRoutes.use(requirePermission(PERMISSION_CODE.PAYROLL_READ))

salaryComponentRoutes.get("/", controller.listComponents)
salaryComponentRoutes.get("/formula-catalog", controller.getFormulaCatalog)
salaryComponentRoutes.post(
  "/",
  requirePermission(PERMISSION_CODE.PAYROLL_CREATE),
  controller.createComponent,
)
salaryComponentRoutes.put(
  "/:id",
  requirePermission(PERMISSION_CODE.PAYROLL_UPDATE),
  controller.updateComponent,
)
salaryComponentRoutes.patch(
  "/:id",
  requirePermission(PERMISSION_CODE.PAYROLL_UPDATE),
  controller.updateComponent,
)
salaryComponentRoutes.delete(
  "/:id",
  requirePermission(PERMISSION_CODE.PAYROLL_DELETE),
  controller.deleteComponent,
)
salaryComponentRoutes.post(
  "/validate",
  requirePermission(PERMISSION_CODE.PAYROLL_READ),
  controller.validateFormula,
)
salaryComponentRoutes.post(
  "/validate-formula",
  requirePermission(PERMISSION_CODE.PAYROLL_READ),
  controller.validateFormula,
)

export default salaryComponentRoutes
