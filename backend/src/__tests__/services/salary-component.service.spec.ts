/// <reference types="jest" />
import {
  COMPONENT_SOURCE,
  COMPONENT_TYPE,
  COMPONENT_VALUE_TYPE,
} from "@/configs/entities/payroll.config.ts"
import { SalaryComponentService } from "@/services/salary-component.service.ts"
import type { ISalaryComponentRepository } from "@/types/payroll.types.ts"

import { jest } from "@jest/globals"
import type { SalaryComponent } from "@prisma/client"

function makeComponent(overrides: Partial<SalaryComponent>): SalaryComponent {
  return {
    id: "comp_1",
    code: "mealAllowance",
    name: "Meal Allowance",
    type: COMPONENT_TYPE.ADDITION,
    source: COMPONENT_SOURCE.FORMULA,
    valueType: COMPONENT_VALUE_TYPE.CURRENCY,
    formula: "700000",
    isTaxable: false,
    isSystem: false,
    description: null,
    isActive: true,
    createdById: "admin_1",
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    ...overrides,
  }
}

describe("SalaryComponentService (Unified HyperFormula Components)", () => {
  let repo: jest.Mocked<ISalaryComponentRepository>
  let service: SalaryComponentService

  beforeEach(() => {
    repo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      findByCode: jest.fn(),
      findActiveAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      softDelete: jest.fn(),
      countUsages: jest.fn(),
    }
    service = new SalaryComponentService(repo)
  })

  it("creates a formula component referencing another component code", async () => {
    repo.findByCode.mockResolvedValue(null)
    repo.findActiveAll.mockResolvedValue([
      makeComponent({
        id: "c_const",
        code: "socialInsuranceRate",
        type: COMPONENT_TYPE.INFO,
        source: COMPONENT_SOURCE.CONSTANT,
        formula: "0.08",
      }),
    ])
    const created = makeComponent({
      id: "c_bhxh",
      code: "bhxh",
      name: "BHXH",
      type: COMPONENT_TYPE.DEDUCTION,
      formula: "ROUND(baseSalary * socialInsuranceRate, 0)",
      isTaxable: false,
    })
    repo.create.mockResolvedValue(created)

    const result = await service.createComponent(
      {
        code: "bhxh",
        name: "BHXH",
        type: COMPONENT_TYPE.DEDUCTION,
        formula: "ROUND(baseSalary * socialInsuranceRate, 0)",
      },
      "admin_1",
    )

    expect(result.code).toBe("bhxh")
    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        code: "bhxh",
        source: COMPONENT_SOURCE.FORMULA,
        isTaxable: false,
      }),
    )
  })

  it("rejects Excel cell-like or reserved function names as component code", async () => {
    await expect(
      service.createComponent(
        {
          code: "SUM",
          name: "Bad Code",
          type: COMPONENT_TYPE.ADDITION,
          formula: "100",
        },
        "admin_1",
      ),
    ).rejects.toThrow("Mã thành phần")
  })

  it("rejects circular formula references", async () => {
    repo.findByCode.mockResolvedValue(null)
    repo.findActiveAll.mockResolvedValue([
      makeComponent({ id: "c_b", code: "compB", formula: "compA * 2" }),
    ])

    await expect(
      service.createComponent(
        {
          code: "compA",
          name: "Comp A",
          type: COMPONENT_TYPE.ADDITION,
          formula: "compB + 100",
        },
        "admin_1",
      ),
    ).rejects.toThrow("#CYCLE!")
  })

  it("blocks modifying or deleting SYSTEM components", async () => {
    repo.findById.mockResolvedValue(
      makeComponent({
        id: "sys_1",
        code: "baseSalary",
        source: COMPONENT_SOURCE.SYSTEM,
        isSystem: true,
      }),
    )

    await expect(service.updateComponent("sys_1", { formula: "100" })).rejects.toThrow(
      "thành phần hệ thống",
    )
    await expect(service.deleteComponent("sys_1")).rejects.toThrow("thành phần hệ thống")
  })

  it("blocks deleting a component referenced in another component's formula", async () => {
    const rateComp = makeComponent({
      id: "c_rate",
      code: "socialInsuranceRate",
      type: COMPONENT_TYPE.INFO,
      source: COMPONENT_SOURCE.CONSTANT,
      formula: "0.08",
    })
    const bhxhComp = makeComponent({
      id: "c_bhxh",
      code: "bhxh",
      type: COMPONENT_TYPE.DEDUCTION,
      formula: "baseSalary * socialInsuranceRate",
    })
    repo.findById.mockResolvedValue(rateComp)
    repo.findActiveAll.mockResolvedValue([rateComp, bhxhComp])

    await expect(service.deleteComponent("c_rate")).rejects.toThrow("bhxh")
  })

  it("returns Excel functions and active components from getFormulaCatalog", async () => {
    repo.findActiveAll.mockResolvedValue([makeComponent({ code: "mealAllowance" })])

    const catalog = await service.getFormulaCatalog()
    expect(catalog.functions.some((f) => f.name === "IFS")).toBe(true)
    expect(catalog.components).toHaveLength(1)
    expect(catalog.components[0].code).toBe("mealAllowance")
  })
})
