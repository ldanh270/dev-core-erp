import { HttpStatusCode } from "@/configs/system/http.config.ts"
import type { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  createPayslipTemplateSchema,
  updatePayslipTemplateSchema,
} from "@/schemas/payroll.schema.ts"
import type { IPayslipTemplateService } from "@/types/payroll.types.ts"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"

import { EmployeeType, WorkScheduleType } from "@prisma/client"
import type { Request, Response } from "express"

const VALID_EMPLOYEE_TYPES = new Set<string>(Object.values(EmployeeType))
const VALID_WORK_SCHEDULE_TYPES = new Set<string>(Object.values(WorkScheduleType))

/**
 * HTTP controller for payslip template CRUD and default-template resolution endpoints.
 * Validates query/body contracts and delegates template rules to `IPayslipTemplateService`.
 *
 * @layer Controller
 */
export class PayslipTemplateController {
  constructor(private readonly service: IPayslipTemplateService) {}

  /**
   * Lists payslip templates with optional `isActive` filter.
   *
   * @param req - Express request with optional `isActive` boolean query string.
   * @param res - Express response returning `{ data: IPayslipTemplate[] }`.
   */
  listTemplates = async (req: Request, res: Response) => {
    const { isActive } = req.query
    const filter: { isActive?: boolean } = {}
    if (isActive !== undefined) filter.isActive = isActive === "true"

    const templates = await this.service.listTemplates(filter)
    res.status(HttpStatusCode.OK).json({ data: templates, error: null })
  }

  /**
   * Resolves the best-matching default payslip template for an employee type and work schedule.
   *
   * @param req - Express request with optional `employeeType` and `workScheduleType` query params.
   * @param res - Express response returning the matched default template or `null`.
   */
  getDefaultTemplate = async (req: Request, res: Response) => {
    const { employeeType, workScheduleType } = req.query
    const filter: { employeeType?: EmployeeType; workScheduleType?: WorkScheduleType } = {}
    if (typeof employeeType === "string" && VALID_EMPLOYEE_TYPES.has(employeeType)) {
      filter.employeeType = employeeType as EmployeeType
    }
    if (typeof workScheduleType === "string" && VALID_WORK_SCHEDULE_TYPES.has(workScheduleType)) {
      filter.workScheduleType = workScheduleType as WorkScheduleType
    }

    const template = await this.service.getDefaultTemplate(filter)
    res.status(HttpStatusCode.OK).json({ data: template, error: null })
  }

  /**
   * Creates a new payslip template with ordered salary component items.
   *
   * @param req - Authenticated request carrying `createPayslipTemplateSchema` body.
   * @param res - Express response returning `201 Created` with the created template.
   * @throws {AppError} With `401 Unauthorized` when session employee ID is absent.
   */
  createTemplate = async (req: IAuthRequest, res: Response) => {
    const createdById = requireAuthenticatedEmployeeId(req)

    const validatedData = createPayslipTemplateSchema.parse(req.body)
    const template = await this.service.createTemplate(validatedData, createdById)
    res.status(HttpStatusCode.CREATED).json({ data: template, error: null })
  }

  /**
   * Updates an existing payslip template's metadata, default flag, or component items.
   *
   * @param req - Express request with `:id` param and `updatePayslipTemplateSchema` body.
   * @param res - Express response returning the updated template.
   */
  updateTemplate = async (req: Request, res: Response) => {
    const id = req.params.id as string
    const validatedData = updatePayslipTemplateSchema.parse(req.body)
    const template = await this.service.updateTemplate(id, validatedData)
    res.status(HttpStatusCode.OK).json({ data: template, error: null })
  }

  /**
   * Soft-deletes a payslip template by ID when no active employee configs depend on it.
   *
   * @param req - Express request with `:id` path parameter.
   * @param res - Express response returning `204 No Content`.
   */
  deleteTemplate = async (req: Request, res: Response) => {
    const id = req.params.id as string
    await this.service.deleteTemplate(id)
    res.status(HttpStatusCode.NO_CONTENT).send()
  }
}
