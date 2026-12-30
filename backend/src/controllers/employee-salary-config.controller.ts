import { HttpStatusCode } from "@/configs/system/http.config.ts"
import type { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  assignSalaryConfigSchema,
  bulkAssignSalaryTemplateSchema,
} from "@/schemas/payroll.schema.ts"
import type { IEmployeeSalaryConfigService } from "@/types/payroll.types.ts"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"

import type { Request, Response } from "express"

/**
 * HTTP controller for employee salary configuration lookup, history, and template assignment.
 * Validates request payloads and delegates salary config rules to `IEmployeeSalaryConfigService`.
 *
 * @layer Controller
 */
export class EmployeeSalaryConfigController {
  constructor(private readonly service: IEmployeeSalaryConfigService) {}

  /**
   * Returns the active salary configuration effective for the target employee (`GET /api/payroll/employees/:id/config`).
   *
   * @param req - Express request carrying the target employee `:id` path parameter.
   * @param res - Express response returning `{ data: IEmployeeSalaryConfig }`.
   */
  getActiveConfig = async (req: Request, res: Response) => {
    const id = req.params.id as string
    const config = await this.service.getActiveConfig(id)
    res.status(HttpStatusCode.OK).json({ data: config, error: null })
  }

  /**
   * Returns the chronological salary configuration history for the target employee.
   *
   * @param req - Express request carrying the target employee `:id` path parameter.
   * @param res - Express response returning `{ data: IEmployeeSalaryConfig[] }`.
   */
  getConfigHistory = async (req: Request, res: Response) => {
    const id = req.params.id as string
    const history = await this.service.getConfigHistory(id)
    res.status(HttpStatusCode.OK).json({ data: history, error: null })
  }

  /**
   * Assigns a new effective-dated salary configuration to a single employee.
   *
   * @param req - Authenticated request with `:id` param and `assignSalaryConfigSchema` body.
   * @param res - Express response returning `201 Created` with the saved salary configuration.
   * @throws {AppError} With `401 Unauthorized` when session employee ID is absent.
   */
  assignConfig = async (req: IAuthRequest, res: Response) => {
    const id = req.params.id as string
    const createdById = requireAuthenticatedEmployeeId(req)
    const validatedData = assignSalaryConfigSchema.parse(req.body)

    const config = await this.service.assignConfig(id, validatedData, createdById)
    res.status(HttpStatusCode.CREATED).json({ data: config, error: null })
  }

  /**
   * Bulk-assigns a payslip template across multiple target employees in one operation.
   *
   * @param req - Authenticated request carrying `bulkAssignSalaryTemplateSchema` payload.
   * @param res - Express response returning `201 Created` with bulk assignment results.
   * @throws {AppError} With `401 Unauthorized` when session employee ID is absent.
   */
  bulkAssignTemplate = async (req: IAuthRequest, res: Response) => {
    const createdById = requireAuthenticatedEmployeeId(req)
    const validatedData = bulkAssignSalaryTemplateSchema.parse(req.body)

    const result = await this.service.bulkAssignTemplate(validatedData, createdById)
    res.status(HttpStatusCode.CREATED).json({ data: result, error: null })
  }
}
