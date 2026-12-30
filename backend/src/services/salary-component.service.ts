import {
  COMPONENT_SOURCE,
  COMPONENT_TYPE,
  SAMPLE_SYSTEM_COMPONENT_CONTEXT,
} from "@/configs/entities/payroll.config.ts"
import { PAYROLL_MESSAGES } from "@/configs/messages/payroll.message.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  type IFormulaEngineService,
  type IFormulaNode,
  type IFormulaValidationResult,
  formulaEngineService,
} from "@/services/formula-engine.service.ts"
import {
  ICreateSalaryComponentDTO,
  IFormulaCatalogResponse,
  ISalaryComponentFilter,
  ISalaryComponentRepository,
  ISalaryComponentService,
  IUpdateSalaryComponentDTO,
} from "@/types/payroll.types.ts"
import { AppError } from "@/utils/error.util.ts"

import { SalaryComponent } from "@prisma/client"

/**
 * Generates a camelCase formula-safe identifier from a Vietnamese or English component display name.
 * Strips diacritics, normalizes `đ`/`Đ`, and ensures a valid leading identifier character.
 *
 * @param name - Human-readable salary component name.
 * @returns Formula-safe identifier usable inside HyperFormula expressions.
 */
function generateCodeFromName(name: string): string {
  const cleaned = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^a-zA-Z0-9\s_]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (cleaned.length === 0) return `comp_${Date.now()}`
  const camel = cleaned
    .map((word, idx) =>
      idx === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
    )
    .join("")
  return /^[a-zA-Z_]/.test(camel) ? camel : `c_${camel}`
}

/**
 * Business service governing salary component catalog CRUD, formula validation, dependency guards,
 * and autocomplete catalog metadata.
 *
 * @layer Service
 */
export class SalaryComponentService implements ISalaryComponentService {
  constructor(
    private readonly componentRepo: ISalaryComponentRepository,
    private readonly formulaEngine: IFormulaEngineService = formulaEngineService,
  ) {}

  /**
   * Lists salary components matching optional type, source, and active filters.
   *
   * @param filter - Optional component query criteria.
   * @returns Matching salary component records.
   */
  async listComponents(filter: ISalaryComponentFilter): Promise<SalaryComponent[]> {
    return this.componentRepo.findAll(filter)
  }

  /**
   * Creates a salary component after validating identifier syntax, code uniqueness, and formula graph integrity.
   * Automatically infers `CONSTANT` vs `FORMULA` source when omitted.
   *
   * @param data - Component creation payload.
   * @param createdById - CUID of the actor creating the component.
   * @returns Newly persisted salary component.
   * @throws {AppError} On invalid identifier (`400`), duplicate code (`409`), or invalid formula (`400`).
   */
  async createComponent(
    data: ICreateSalaryComponentDTO,
    createdById: string,
  ): Promise<SalaryComponent> {
    const resolvedCode = data.code?.trim() || generateCodeFromName(data.name)
    if (!this.formulaEngine.isValidIdentifier(resolvedCode)) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.INVALID_COMPONENT_CODE,
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    const existingCode = await this.componentRepo.findByCode(resolvedCode)
    if (existingCode) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.SALARY_COMPONENT_CODE_EXISTS,
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
      )
    }

    const validation = await this.validateFormula(data.formula, resolvedCode)
    if (!validation.valid) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.INVALID_FORMULA(validation.error || "Unknown error"),
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    const isConstant =
      data.source === COMPONENT_SOURCE.CONSTANT ||
      (data.source === undefined &&
        this.formulaEngine.normalizeFormula(data.formula).isLiteralNumber)

    return this.componentRepo.create({
      ...data,
      code: resolvedCode,
      source: data.source ?? (isConstant ? COMPONENT_SOURCE.CONSTANT : COMPONENT_SOURCE.FORMULA),
      isTaxable: data.type === COMPONENT_TYPE.ADDITION ? (data.isTaxable ?? true) : false,
      createdById,
    })
  }

  /**
   * Updates a non-system salary component after verifying system lock, dependent references, and formula validity.
   *
   * @param id - CUID of the component to update.
   * @param data - Partial update payload.
   * @returns Updated salary component record.
   * @throws {AppError} When missing (`404`), system-locked (`403`), still referenced (`409`), or invalid formula (`400`).
   */
  async updateComponent(id: string, data: IUpdateSalaryComponentDTO): Promise<SalaryComponent> {
    const existing = await this.componentRepo.findById(id)
    if (!existing) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.SALARY_COMPONENT_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }

    if (existing.isSystem || existing.source === COMPONENT_SOURCE.SYSTEM) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.SALARY_COMPONENT_SYSTEM_LOCKED,
        HttpStatusCode.FORBIDDEN,
        ErrorLayer.SERVICE,
      )
    }

    if (data.isActive === false) {
      await this.assertNotReferencedByOtherComponents(existing.code)
    }

    if (data.formula !== undefined) {
      const validation = await this.validateFormula(data.formula, existing.code)
      if (!validation.valid) {
        throw new AppError(
          PAYROLL_MESSAGES.ERRORS.INVALID_FORMULA(validation.error || "Unknown error"),
          HttpStatusCode.BAD_REQUEST,
          ErrorLayer.SERVICE,
        )
      }
    }

    const nextType = data.type ?? existing.type
    const nextIsTaxable =
      nextType === COMPONENT_TYPE.ADDITION ? (data.isTaxable ?? existing.isTaxable) : false

    return this.componentRepo.update(id, {
      ...data,
      isTaxable: nextIsTaxable,
    })
  }

  /**
   * Soft-deletes a non-system salary component after confirming no formula dependents or template/payroll usages exist.
   *
   * @param id - CUID of the component to delete.
   * @throws {AppError} When missing (`404`), system-locked (`403`), or still referenced (`409`).
   */
  async deleteComponent(id: string): Promise<void> {
    const existing = await this.componentRepo.findById(id)
    if (!existing) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.SALARY_COMPONENT_NOT_FOUND,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }

    if (existing.isSystem || existing.source === COMPONENT_SOURCE.SYSTEM) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.SALARY_COMPONENT_SYSTEM_LOCKED,
        HttpStatusCode.FORBIDDEN,
        ErrorLayer.SERVICE,
      )
    }

    await this.assertNotReferencedByOtherComponents(existing.code)

    const { templateUsages, payrollItemUsages, payslipUsages } =
      await this.componentRepo.countUsages(id)
    if (templateUsages > 0 || payrollItemUsages > 0 || payslipUsages > 0) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.SALARY_COMPONENT_IN_USE,
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
      )
    }

    await this.componentRepo.softDelete(id)
  }

  /**
   * Validates a formula expression against sample system variables and all active components.
   *
   * @param formula - Raw Excel/HyperFormula expression string.
   * @param code - Optional component code used for self/cycle detection.
   * @returns Validation outcome with normalized formula, preview result, or structured error code.
   */
  async validateFormula(formula: string, code?: string): Promise<IFormulaValidationResult> {
    const activeComponents = await this.componentRepo.findActiveAll()
    const nodes = this.buildSampleValidationNodes(activeComponents)
    return this.formulaEngine.validateComponentFormula(code ?? "", formula, nodes)
  }

  /**
   * Builds the formula autocomplete catalog combining supported functions and active salary components.
   *
   * @returns Supported function descriptors and active component metadata.
   */
  async getFormulaCatalog(): Promise<IFormulaCatalogResponse> {
    const activeComponents = await this.componentRepo.findActiveAll()
    return {
      functions: this.formulaEngine.listSupportedFunctions(),
      components: activeComponents.map((c) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        type: c.type,
        source: c.source,
        valueType: c.valueType,
        formula: c.formula,
        isTaxable: c.isTaxable,
        description: c.description,
      })),
    }
  }

  /** Builds HyperFormula evaluation nodes combining sample system variables and active user components. */
  private buildSampleValidationNodes(activeComponents: readonly SalaryComponent[]): IFormulaNode[] {
    const nodes: IFormulaNode[] = Object.entries(SAMPLE_SYSTEM_COMPONENT_CONTEXT).map(
      ([code, value]) => ({ code, value }),
    )

    for (const comp of activeComponents) {
      if (comp.source === COMPONENT_SOURCE.SYSTEM) continue
      nodes.push({ code: comp.code, formula: comp.formula })
    }

    return nodes
  }

  /**
   * Ensures no other active component formula references `targetCode` before disabling or deleting it.
   *
   * @throws {AppError} With `409 Conflict` listing all dependent component codes.
   */
  private async assertNotReferencedByOtherComponents(targetCode: string): Promise<void> {
    const activeComponents = await this.componentRepo.findActiveAll()
    const targetLower = targetCode.toLowerCase()
    const dependents = activeComponents
      .filter((c) => c.source !== COMPONENT_SOURCE.SYSTEM && c.code.toLowerCase() !== targetLower)
      .filter((c) =>
        this.formulaEngine
          .extractIdentifiers(c.formula)
          .some((id) => id.toLowerCase() === targetLower),
      )
      .map((c) => c.code)

    if (dependents.length > 0) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.SALARY_COMPONENT_REFERENCED_BY(dependents),
        HttpStatusCode.CONFLICT,
        ErrorLayer.SERVICE,
      )
    }
  }
}
