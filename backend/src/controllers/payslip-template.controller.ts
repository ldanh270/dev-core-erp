import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  createPayslipTemplateSchema,
  updatePayslipTemplateSchema,
} from "@/schemas/payroll.schema.ts"
import { IAuthenticatedRequest } from "@/types/auth.types.ts"
import { IPayslipTemplateService } from "@/types/payroll.types.ts"
import { AppError } from "@/utils/error.util.ts"

import { EmployeeType, WorkScheduleType } from "@prisma/client"
import { Request, Response } from "express"

const VALID_EMPLOYEE_TYPES = new Set<string>(Object.values(EmployeeType))
const VALID_WORK_SCHEDULE_TYPES = new Set<string>(Object.values(WorkScheduleType))

/**
 * HTTP controller for payslip template CRUD and default-template resolution endpoints.
 * Validates query/body contracts and delegates template rules to `IPayslipTemplateService`.
 *
 * @layer Controller
 */
export class PayslipTemplateController {
  constructor(private readonly service: IPayslipTemplateService) {
    this.listTemplates = this.listTemplates.bind(this)
    this.getDefaultTemplate = this.getDefaultTemplate.bind(this)
    this.createTemplate = this.createTemplate.bind(this)
    this.updateTemplate = this.updateTemplate.bind(this)
    this.deleteTemplate = this.deleteTemplate.bind(this)
  }

  /**
   * Lists payslip templates with optional `isActive` filter.
   *
   * @param req - Express request with optional `isActive` boolean query string.
   * @param res - Express response returning `{ data: IPayslipTemplate[] }`.
   */
  async listTemplates(req: Request, res: Response) {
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
  async getDefaultTemplate(req: Request, res: Response) {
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
  async createTemplate(req: Request, res: Response) {
    const createdById = (req as IAuthenticatedRequest).user.empId
    if (!createdById) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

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
  async updateTemplate(req: Request, res: Response) {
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
  async deleteTemplate(req: Request, res: Response) {
    const id = req.params.id as string
    await this.service.deleteTemplate(id)
    res.status(HttpStatusCode.NO_CONTENT).send()
  }
}
