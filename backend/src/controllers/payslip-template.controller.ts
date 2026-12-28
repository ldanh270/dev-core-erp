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

export class PayslipTemplateController {
  constructor(private readonly service: IPayslipTemplateService) {
    this.listTemplates = this.listTemplates.bind(this)
    this.getDefaultTemplate = this.getDefaultTemplate.bind(this)
    this.createTemplate = this.createTemplate.bind(this)
    this.updateTemplate = this.updateTemplate.bind(this)
    this.deleteTemplate = this.deleteTemplate.bind(this)
  }

  async listTemplates(req: Request, res: Response) {
    const { isActive } = req.query
    const filter: { isActive?: boolean } = {}
    if (isActive !== undefined) filter.isActive = isActive === "true"

    const templates = await this.service.listTemplates(filter)
    res.status(HttpStatusCode.OK).json({ data: templates })
  }

  async getDefaultTemplate(req: Request, res: Response) {
    const { employeeType, workScheduleType } = req.query
    const filter: { employeeType?: EmployeeType; workScheduleType?: WorkScheduleType } = {}
    if (typeof employeeType === "string" && VALID_EMPLOYEE_TYPES.has(employeeType)) {
      filter.employeeType = employeeType as EmployeeType
    }
    if (
      typeof workScheduleType === "string" &&
      VALID_WORK_SCHEDULE_TYPES.has(workScheduleType)
    ) {
      filter.workScheduleType = workScheduleType as WorkScheduleType
    }

    const template = await this.service.getDefaultTemplate(filter)
    res.status(HttpStatusCode.OK).json({ data: template })
  }

  async createTemplate(req: Request, res: Response) {
    const createdById = (req as IAuthenticatedRequest).user.empId
    if (!createdById) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const validatedData = createPayslipTemplateSchema.parse(req.body)
    const template = await this.service.createTemplate(validatedData, createdById)
    res.status(HttpStatusCode.CREATED).json({ data: template })
  }

  async updateTemplate(req: Request, res: Response) {
    const id = req.params.id as string
    const validatedData = updatePayslipTemplateSchema.parse(req.body)
    const template = await this.service.updateTemplate(id, validatedData)
    res.status(HttpStatusCode.OK).json({ data: template })
  }

  async deleteTemplate(req: Request, res: Response) {
    const id = req.params.id as string
    await this.service.deleteTemplate(id)
    res.status(HttpStatusCode.NO_CONTENT).send()
  }
}
