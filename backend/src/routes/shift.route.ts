import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { ShiftController } from "@/controllers/shift.controller.ts"
import { prisma } from "@/libs/database.ts"
import { authenticate } from "@/middlewares/auth.middleware.ts"
import { requirePermission } from "@/middlewares/permission.middleware.ts"
import { PrismaWorkingShiftRepository } from "@/repositories/shift.repository.ts"
import { ShiftService } from "@/services/shift.service.ts"

import express from "express"

/** Express router mounting working shift catalog CRUD endpoints. */
const shiftRoutes = express.Router()

const repository = new PrismaWorkingShiftRepository(prisma)
const service = new ShiftService(repository)
const controller = new ShiftController(service)

shiftRoutes.use(authenticate)

shiftRoutes.get("/", controller.list)
shiftRoutes.get("/:id", controller.getOne)

shiftRoutes.post("/", requirePermission(PERMISSION_CODE.ATTENDANCE_CREATE), controller.create)
shiftRoutes.patch("/:id", requirePermission(PERMISSION_CODE.ATTENDANCE_UPDATE), controller.update)
shiftRoutes.delete("/:id", requirePermission(PERMISSION_CODE.ATTENDANCE_DELETE), controller.delete)

export default shiftRoutes
