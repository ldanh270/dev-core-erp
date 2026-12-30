import { ApprovalController } from "@/controllers/approval.controller.ts"
import { prisma } from "@/libs/database.ts"
import { authenticate } from "@/middlewares/auth.middleware.ts"
import { PrismaApplicationRepository } from "@/repositories/application.repository.ts"
import { PrismaApprovalRepository } from "@/repositories/approval.repository.ts"
import { ApprovalService } from "@/services/approval/approval.service.ts"

import express from "express"

/**
 * Express router mounting unified approval-queue endpoints.
 * Wires `PrismaApplicationRepository` and `PrismaApprovalRepository` into `ApprovalService`.
 */
const approvalRoutes = express.Router()

const appRepo = new PrismaApplicationRepository(prisma)
const approvalRepo = new PrismaApprovalRepository(prisma)
const service = new ApprovalService(appRepo, approvalRepo)
const controller = new ApprovalController(service)

approvalRoutes.use(authenticate)

approvalRoutes.get("/", controller.listPending)
approvalRoutes.patch("/:category/:id", controller.process)

export default approvalRoutes
