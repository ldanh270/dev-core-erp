import { SALARY_COMPONENT_TYPES } from "@/configs/entities/payroll.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import type { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  createPayrollAdjustmentSchema,
  updatePayrollAdjustmentSchema,
} from "@/schemas/payroll.schema.ts"
import type { IPayrollAdjustmentService } from "@/types/payroll.types.ts"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"

import type { ComponentType } from "@prisma/client"
import type { Request, Response } from "express"

/**
 * HTTP controller for period-scoped `PayrollAdjustment` (Apply) endpoints.
 * Parses query/body schemas and delegates all business rules to `IPayrollAdjustmentService`.
 *
 * @layer Controller
 */
export class PayrollAdjustmentController {
  constructor(private readonly service: IPayrollAdjustmentService) {}

  /**
   * Lists payroll adjustments filtered by payroll period (`month`/`year`), component `type`, and `search`.
   *
   * @param req - Express request carrying optional query filters.
   * @param res - Express response returning `{ data: IPayrollAdjustment[] }`.
   */
  listAdjustments = async (req: Request, res: Response) => {
    const { month, year, type, search } = req.query
    const filter: { month?: number; year?: number; type?: ComponentType; search?: string } = {}
    if (month) filter.month = Number(month)
    if (year) filter.year = Number(year)
    if (typeof type === "string" && (SALARY_COMPONENT_TYPES as readonly string[]).includes(type)) {
      filter.type = type as ComponentType
    }
    if (typeof search === "string") filter.search = search

    const items = await this.service.listAdjustments(filter)
    res.status(HttpStatusCode.OK).json({ data: items, error: null })
  }

  /**
   * Evaluates target scope matching for a draft payroll adjustment without persisting changes.
   *
   * @param req - Express request carrying `createPayrollAdjustmentSchema` body.
   * @param res - Express response returning matched employee count and preview rows.
   */
  previewAdjustment = async (req: Request, res: Response) => {
    const dto = createPayrollAdjustmentSchema.parse(req.body)
    const result = await this.service.previewAdjustment(dto)
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /**
   * Persists a new period-scoped payroll adjustment and propagates it into draft payroll matrices.
   *
   * @param req - Authenticated request carrying `createPayrollAdjustmentSchema` body.
   * @param res - Express response returning `201 Created` with the saved adjustment.
   */
  createAdjustment = async (req: IAuthRequest, res: Response) => {
    const actorId = requireAuthenticatedEmployeeId(req)
    const dto = createPayrollAdjustmentSchema.parse(req.body)
    const result = await this.service.createAdjustment(dto, actorId)
    res.status(HttpStatusCode.CREATED).json({ data: result, error: null })
  }

  /**
   * Updates an existing payroll adjustment and recalculates affected draft payroll items.
   *
   * @param req - Authenticated request with `:id` param and `updatePayrollAdjustmentSchema` body.
   * @param res - Express response returning the updated adjustment.
   */
  updateAdjustment = async (req: IAuthRequest, res: Response) => {
    const id = req.params.id as string
    const actorId = requireAuthenticatedEmployeeId(req)
    const dto = updatePayrollAdjustmentSchema.parse(req.body)
    const result = await this.service.updateAdjustment(id, dto, actorId)
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /**
   * Deletes a payroll adjustment and removes its rolled-up effect from unlocked draft payrolls.
   *
   * @param req - Authenticated request with `:id` path parameter.
   * @param res - Express response returning deletion metadata.
   */
  deleteAdjustment = async (req: IAuthRequest, res: Response) => {
    const id = req.params.id as string
    const actorId = requireAuthenticatedEmployeeId(req)
    const result = await this.service.deleteAdjustment(id, actorId)
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }
}
