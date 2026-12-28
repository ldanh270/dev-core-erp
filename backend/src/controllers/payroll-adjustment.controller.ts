import { SALARY_COMPONENT_TYPES } from "@/configs/entities/payroll.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  createPayrollAdjustmentSchema,
  updatePayrollAdjustmentSchema,
} from "@/schemas/payroll.schema.ts"
import { IAuthenticatedRequest } from "@/types/auth.types.ts"
import { IPayrollAdjustmentService } from "@/types/payroll.types.ts"

import type { ComponentType } from "@prisma/client"
import { Request, Response } from "express"

/**
 * HTTP controller for period-scoped `PayrollAdjustment` (Apply) endpoints.
 * Parses query/body schemas and delegates all business rules to `IPayrollAdjustmentService`.
 *
 * @layer Controller
 */
export class PayrollAdjustmentController {
  constructor(private readonly service: IPayrollAdjustmentService) {
    this.listAdjustments = this.listAdjustments.bind(this)
    this.previewAdjustment = this.previewAdjustment.bind(this)
    this.createAdjustment = this.createAdjustment.bind(this)
    this.updateAdjustment = this.updateAdjustment.bind(this)
    this.deleteAdjustment = this.deleteAdjustment.bind(this)
  }

  async listAdjustments(req: Request, res: Response) {
    const { month, year, type, search } = req.query
    const filter: { month?: number; year?: number; type?: ComponentType; search?: string } = {}
    if (month) filter.month = Number(month)
    if (year) filter.year = Number(year)
    if (typeof type === "string" && (SALARY_COMPONENT_TYPES as readonly string[]).includes(type)) {
      filter.type = type as ComponentType
    }
    if (typeof search === "string") filter.search = search

    const items = await this.service.listAdjustments(filter)
    res.status(HttpStatusCode.OK).json({ data: items })
  }

  async previewAdjustment(req: Request, res: Response) {
    const dto = createPayrollAdjustmentSchema.parse(req.body)
    const result = await this.service.previewAdjustment(dto)
    res.status(HttpStatusCode.OK).json({ data: result })
  }

  async createAdjustment(req: Request, res: Response) {
    const actorId = (req as IAuthenticatedRequest).user.empId
    const dto = createPayrollAdjustmentSchema.parse(req.body)
    const result = await this.service.createAdjustment(dto, actorId)
    res.status(HttpStatusCode.CREATED).json({ data: result })
  }

  async updateAdjustment(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const dto = updatePayrollAdjustmentSchema.parse(req.body)
    const result = await this.service.updateAdjustment(id, dto, actorId)
    res.status(HttpStatusCode.OK).json({ data: result })
  }

  async deleteAdjustment(req: Request, res: Response) {
    const id = req.params.id as string
    const actorId = (req as IAuthenticatedRequest).user.empId
    const result = await this.service.deleteAdjustment(id, actorId)
    res.status(HttpStatusCode.OK).json({ data: result })
  }
}
