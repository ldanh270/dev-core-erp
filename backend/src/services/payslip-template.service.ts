import {
  COMPONENT_SOURCE,
  SAMPLE_SYSTEM_COMPONENT_CONTEXT,
} from "@/configs/entities/payroll.config.ts"
import { PAYROLL_MESSAGES } from "@/configs/messages/payroll.message.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  type IFormulaEngineService,
  type IFormulaNode,
  formulaEngineService,
} from "@/services/formula-engine.service.ts"
import {
  ICreatePayslipTemplateDTO,
  IPayslipTemplateRepository,
  IPayslipTemplateService,
  ISalaryComponentRepository,
  IUpdatePayslipTemplateDTO,
  PayslipTemplateWithComponents,
} from "@/types/payroll.types.ts"
import { AppError } from "@/utils/error.util.ts"

import type { EmployeeType, WorkScheduleType } from "@prisma/client"

export class PayslipTemplateService implements IPayslipTemplateService {
  constructor(
    private readonly templateRepo: IPayslipTemplateRepository,
    private readonly componentRepo?: Pick<ISalaryComponentRepository, "findActiveAll">,
    private readonly formulaEngine: IFormulaEngineService = formulaEngineService,
  ) {}

  async listTemplates(filter: { isActive?: boolean }): Promise<PayslipTemplateWithComponents[]> {
    return this.templateRepo.findAll(filter)
  }

  async getDefaultTemplate(filter: {
    employeeType?: EmployeeType
    workScheduleType?: WorkScheduleType
  }): Promise<PayslipTemplateWithComponents | null> {
    return this.templateRepo.findDefaultForEmployee(filter)
  }

  async createTemplate(
    data: ICreatePayslipTemplateDTO,
    createdById: string,
  ): Promise<PayslipTemplateWithComponents> {
    await this.validateOverrideFormulas(data.components)

    const template = await this.templateRepo.create(data, createdById)
    const fullTemplate = await this.templateRepo.findById(template.id)
    if (!fullTemplate) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.TEMPLATE_NOT_FOUND_CREATE,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    return fullTemplate
  }

  async updateTemplate(
    id: string,
    data: IUpdatePayslipTemplateDTO,
  ): Promise<PayslipTemplateWithComponents> {
    if (data.components) {
      await this.validateOverrideFormulas(data.components)
    }

    await this.templateRepo.update(id, data)
    const fullTemplate = await this.templateRepo.findById(id)
    if (!fullTemplate) {
      throw new AppError(
        PAYROLL_MESSAGES.ERRORS.TEMPLATE_NOT_FOUND_UPDATE,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    return fullTemplate
  }

  async deleteTemplate(id: string): Promise<void> {
    return this.templateRepo.softDelete(id)
  }

  private async validateOverrideFormulas(
    components: Array<{ componentId: string; overrideFormula?: string | null }>,
  ): Promise<void> {
    const withOverrides = components.filter((c) => Boolean(c.overrideFormula?.trim()))
    if (withOverrides.length === 0 || !this.componentRepo) return

    const activeComponents = await this.componentRepo.findActiveAll()
    const codeById = new Map(activeComponents.map((c) => [c.id, c.code] as const))
    const baseNodes: IFormulaNode[] = [
      ...Object.entries(SAMPLE_SYSTEM_COMPONENT_CONTEXT).map(([code, value]) => ({ code, value })),
      ...activeComponents
        .filter((c) => c.source !== COMPONENT_SOURCE.SYSTEM)
        .map((c) => ({ code: c.code, formula: c.formula })),
    ]

    for (const item of withOverrides) {
      const code = codeById.get(item.componentId) ?? ""
      const validation = this.formulaEngine.validateComponentFormula(
        code,
        item.overrideFormula as string,
        baseNodes,
      )
      if (!validation.valid) {
        throw new AppError(
          PAYROLL_MESSAGES.ERRORS.INVALID_FORMULA(validation.error || "Unknown error"),
          HttpStatusCode.BAD_REQUEST,
          ErrorLayer.SERVICE,
        )
      }
    }
  }
}
