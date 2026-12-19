import { SALARY_COMPONENT_TYPES } from "@/configs/entities/payroll.config.ts"
import { ErrorCode, ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  createSalaryComponentSchema,
  updateSalaryComponentSchema,
} from "@/schemas/payroll.schema.ts"
import { IAuthenticatedRequest } from "@/types/auth.types.ts"
import { ISalaryComponentService } from "@/types/payroll.types.ts"
import { AppError } from "@/utils/error.util.ts"

import { NextFunction, Request, Response } from "express"

export class SalaryComponentController {
  constructor(private service: ISalaryComponentService) {
    this.listComponents = this.listComponents.bind(this)
    this.createComponent = this.createComponent.bind(this)
    this.updateComponent = this.updateComponent.bind(this)
    this.deleteComponent = this.deleteComponent.bind(this)
    this.validateFormula = this.validateFormula.bind(this)
  }

  /**
   * Process business logic for listComponents.
   *
   * @param req - The req parameter
   * @param res - The res parameter
   * @param next - The next parameter
   * @returns Returns nothing (void)
   */
  async listComponents(req: Request, res: Response, next: NextFunction) {
    const { type, isActive } = req.query
    const filter: { type?: (typeof SALARY_COMPONENT_TYPES)[number]; isActive?: boolean } = {}
    if (typeof type === "string" && (SALARY_COMPONENT_TYPES as readonly string[]).includes(type)) {
      filter.type = type as (typeof SALARY_COMPONENT_TYPES)[number]
    }
    if (isActive !== undefined) filter.isActive = isActive === "true"

    const components = await this.service.listComponents(filter)
    res.status(HttpStatusCode.OK).json({ data: components })
  }

  /**
   * Process business logic for createComponent.
   *
   * @param req - The req parameter
   * @param res - The res parameter
   * @param next - The next parameter
   * @returns Returns nothing (void)
   * @throws AppError if a business logic error occurs or data is not found
   */
  async createComponent(req: Request, res: Response, next: NextFunction) {
    const createdById = (req as IAuthenticatedRequest).user.empId
    if (!createdById)
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)

    const validatedData = createSalaryComponentSchema.parse(req.body)
    const component = await this.service.createComponent(validatedData, createdById)
    res.status(HttpStatusCode.CREATED).json({ data: component })
  }

  /**
   * Process business logic for updateComponent.
   *
   * @param req - The req parameter
   * @param res - The res parameter
   * @param next - The next parameter
   * @returns Returns nothing (void)
   */
  async updateComponent(req: Request, res: Response, next: NextFunction) {
    const id = req.params.id as string
    const validatedData = updateSalaryComponentSchema.parse(req.body)
    const component = await this.service.updateComponent(id, validatedData)
    res.status(HttpStatusCode.OK).json({ data: component })
  }

  /**
   * Delete a salary component from the system configuration.
   *
   * @param req - The req parameter
   * @param res - The res parameter
   * @param next - The next parameter
   * @returns Returns nothing (void)
   */
  async deleteComponent(req: Request, res: Response, next: NextFunction) {
    const id = req.params.id as string
    await this.service.deleteComponent(id)
    res.status(HttpStatusCode.NO_CONTENT).send()
  }

  /**
   * Analyze and validate the mathematical salary calculation formula.
   *
   * @param req - The req parameter
   * @param res - The res parameter
   * @param next - The next parameter
   * @returns Returns nothing (void)
   */
  async validateFormula(req: Request, res: Response, next: NextFunction) {
    const { formula } = req.body
    const result = await this.service.validateFormula(formula)
    if (result.valid) {
      res.status(HttpStatusCode.OK).json({ data: { valid: true } })
    } else {
      res.status(HttpStatusCode.BAD_REQUEST).json({
        error: { message: result.error, code: ErrorCode.INVALID_FORMULA },
      })
    }
  }
}
