import {
  SALARY_COMPONENT_SOURCES,
  SALARY_COMPONENT_TYPES,
} from "@/configs/entities/payroll.config.ts"
import { ErrorCode, ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  createSalaryComponentSchema,
  updateSalaryComponentSchema,
  validateFormulaSchema,
} from "@/schemas/payroll.schema.ts"
import { IAuthenticatedRequest } from "@/types/auth.types.ts"
import { ISalaryComponentFilter, ISalaryComponentService } from "@/types/payroll.types.ts"
import { AppError } from "@/utils/error.util.ts"

import { Request, Response } from "express"

export class SalaryComponentController {
  constructor(private readonly service: ISalaryComponentService) {
    this.listComponents = this.listComponents.bind(this)
    this.createComponent = this.createComponent.bind(this)
    this.updateComponent = this.updateComponent.bind(this)
    this.deleteComponent = this.deleteComponent.bind(this)
    this.validateFormula = this.validateFormula.bind(this)
    this.getFormulaCatalog = this.getFormulaCatalog.bind(this)
  }

  async listComponents(req: Request, res: Response) {
    const { type, source, isActive } = req.query
    const filter: ISalaryComponentFilter = {}
    if (typeof type === "string" && (SALARY_COMPONENT_TYPES as readonly string[]).includes(type)) {
      filter.type = type as ISalaryComponentFilter["type"]
    }
    if (
      typeof source === "string" &&
      (SALARY_COMPONENT_SOURCES as readonly string[]).includes(source)
    ) {
      filter.source = source as ISalaryComponentFilter["source"]
    }
    if (isActive !== undefined) filter.isActive = isActive === "true"

    const components = await this.service.listComponents(filter)
    res.status(HttpStatusCode.OK).json({ data: components })
  }

  async createComponent(req: Request, res: Response) {
    const createdById = (req as IAuthenticatedRequest).user.empId
    if (!createdById) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const validatedData = createSalaryComponentSchema.parse(req.body)
    const component = await this.service.createComponent(validatedData, createdById)
    res.status(HttpStatusCode.CREATED).json({ data: component })
  }

  async updateComponent(req: Request, res: Response) {
    const id = req.params.id as string
    const validatedData = updateSalaryComponentSchema.parse(req.body)
    const component = await this.service.updateComponent(id, validatedData)
    res.status(HttpStatusCode.OK).json({ data: component })
  }

  async deleteComponent(req: Request, res: Response) {
    const id = req.params.id as string
    await this.service.deleteComponent(id)
    res.status(HttpStatusCode.NO_CONTENT).send()
  }

  async validateFormula(req: Request, res: Response) {
    const { formula, code } = validateFormulaSchema.parse(req.body)
    const result = await this.service.validateFormula(formula, code)
    if (result.valid) {
      res.status(HttpStatusCode.OK).json({ data: result })
    } else {
      res.status(HttpStatusCode.BAD_REQUEST).json({
        data: null,
        error: {
          message: result.error,
          code: ErrorCode.INVALID_FORMULA,
          meta: { errorCode: result.errorCode },
        },
      })
    }
  }

  async getFormulaCatalog(_req: Request, res: Response) {
    const catalog = await this.service.getFormulaCatalog()
    res.status(HttpStatusCode.OK).json({ data: catalog })
  }
}
