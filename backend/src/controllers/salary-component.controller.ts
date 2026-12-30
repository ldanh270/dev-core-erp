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

/**
 * HTTP controller for salary component catalog CRUD, formula validation, and formula autocomplete metadata.
 * Validates boundary payloads and delegates business rules to `ISalaryComponentService`.
 *
 * @layer Controller
 */
export class SalaryComponentController {
  constructor(private readonly service: ISalaryComponentService) {
    this.listComponents = this.listComponents.bind(this)
    this.createComponent = this.createComponent.bind(this)
    this.updateComponent = this.updateComponent.bind(this)
    this.deleteComponent = this.deleteComponent.bind(this)
    this.validateFormula = this.validateFormula.bind(this)
    this.getFormulaCatalog = this.getFormulaCatalog.bind(this)
  }

  /**
   * Lists salary components optionally filtered by `type`, `source`, and `isActive` query parameters.
   *
   * @param req - Express request with optional component filter query parameters.
   * @param res - Express response returning `{ data: ISalaryComponent[] }`.
   */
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
    res.status(HttpStatusCode.OK).json({ data: components, error: null })
  }

  /**
   * Creates a new salary component and validates its formula dependencies before persisting.
   *
   * @param req - Authenticated request carrying `createSalaryComponentSchema` payload.
   * @param res - Express response returning `201 Created` with the created component.
   * @throws {AppError} With `401 Unauthorized` when session employee ID is absent.
   */
  async createComponent(req: Request, res: Response) {
    const createdById = (req as IAuthenticatedRequest).user.empId
    if (!createdById) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, ErrorLayer.CONTROLLER)
    }

    const validatedData = createSalaryComponentSchema.parse(req.body)
    const component = await this.service.createComponent(validatedData, createdById)
    res.status(HttpStatusCode.CREATED).json({ data: component, error: null })
  }

  /**
   * Updates an existing salary component by ID after schema validation.
   *
   * @param req - Express request with `:id` path param and `updateSalaryComponentSchema` body.
   * @param res - Express response returning the updated component.
   */
  async updateComponent(req: Request, res: Response) {
    const id = req.params.id as string
    const validatedData = updateSalaryComponentSchema.parse(req.body)
    const component = await this.service.updateComponent(id, validatedData)
    res.status(HttpStatusCode.OK).json({ data: component, error: null })
  }

  /**
   * Soft-deletes a salary component by ID when not referenced by active templates.
   *
   * @param req - Express request with `:id` path parameter.
   * @param res - Express response returning `204 No Content`.
   */
  async deleteComponent(req: Request, res: Response) {
    const id = req.params.id as string
    await this.service.deleteComponent(id)
    res.status(HttpStatusCode.NO_CONTENT).send()
  }

  /**
   * Evaluates and validates a HyperFormula expression against available payroll variables and components.
   *
   * @param req - Express request carrying `{ formula, code? }` payload.
   * @param res - Express response returning validation preview metadata.
   * @throws {AppError} With `400 Bad Request` and `ErrorCode.INVALID_FORMULA` when validation fails.
   */
  async validateFormula(req: Request, res: Response) {
    const { formula, code } = validateFormulaSchema.parse(req.body)
    const result = await this.service.validateFormula(formula, code)
    if (!result.valid) {
      throw new AppError(
        result.error ?? "Invalid formula expression",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.CONTROLLER,
        ErrorCode.INVALID_FORMULA,
        { errorCode: result.errorCode },
      )
    }
    res.status(HttpStatusCode.OK).json({ data: result, error: null })
  }

  /**
   * Returns the catalog of supported Excel functions, system payroll variables, and component codes for UI autocomplete.
   *
   * @param _req - Express request (unused).
   * @param res - Express response returning `{ data: IFormulaCatalog }`.
   */
  async getFormulaCatalog(_req: Request, res: Response) {
    const catalog = await this.service.getFormulaCatalog()
    res.status(HttpStatusCode.OK).json({ data: catalog, error: null })
  }
}
