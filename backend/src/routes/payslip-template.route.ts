import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { PayslipTemplateController } from "@/controllers/payslip-template.controller.ts"
import { prisma } from "@/libs/database.ts"
import { authenticate } from "@/middlewares/auth.middleware.ts"
import { requirePermission } from "@/middlewares/permission.middleware.ts"
import { PrismaPayslipTemplateRepository } from "@/repositories/payslip-template.repository.ts"
import { PrismaSalaryComponentRepository } from "@/repositories/salary-component.repository.ts"
import { PayslipTemplateService } from "@/services/payslip-template.service.ts"

import express from "express"

/** Express router wiring payslip template CRUD and default-template lookup endpoints. */
const payslipTemplateRoutes = express.Router()

const templateRepo = new PrismaPayslipTemplateRepository(prisma)
const componentRepo = new PrismaSalaryComponentRepository(prisma)
const service = new PayslipTemplateService(templateRepo, componentRepo)
const controller = new PayslipTemplateController(service)

payslipTemplateRoutes.use(authenticate)
payslipTemplateRoutes.use(requirePermission(PERMISSION_CODE.PAYROLL_READ))

payslipTemplateRoutes.get("/", controller.listTemplates)
payslipTemplateRoutes.get("/default", controller.getDefaultTemplate)
payslipTemplateRoutes.post(
  "/",
  requirePermission(PERMISSION_CODE.PAYROLL_CREATE),
  controller.createTemplate,
)
payslipTemplateRoutes.put(
  "/:id",
  requirePermission(PERMISSION_CODE.PAYROLL_UPDATE),
  controller.updateTemplate,
)
payslipTemplateRoutes.patch(
  "/:id",
  requirePermission(PERMISSION_CODE.PAYROLL_UPDATE),
  controller.updateTemplate,
)
payslipTemplateRoutes.delete(
  "/:id",
  requirePermission(PERMISSION_CODE.PAYROLL_DELETE),
  controller.deleteTemplate,
)

export default payslipTemplateRoutes
