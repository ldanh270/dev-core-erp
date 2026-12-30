import {
  COMPONENT_SOURCE,
  COMPONENT_TYPE,
  SAMPLE_SYSTEM_COMPONENT_CONTEXT,
  SYSTEM_COMPONENT_CODE,
} from "@/configs/entities/payroll.config.ts"
import {
  FormulaEngineService,
  FormulaEvaluationError,
  type IFormulaNode,
  type IPayrollComponentNodeInput,
} from "@/services/formula-engine.service.ts"

describe("FormulaEngineService (HyperFormula)", () => {
  const engine = new FormulaEngineService()

  describe("isValidIdentifier", () => {
    it("accepts valid camelCase and snake_case identifiers", () => {
      expect(engine.isValidIdentifier("baseSalary")).toBe(true)
      expect(engine.isValidIdentifier("thue_tncn")).toBe(true)
      expect(engine.isValidIdentifier("_helper1")).toBe(true)
    })

    it("rejects Excel cell references, Excel functions, and invalid characters", () => {
      expect(engine.isValidIdentifier("A1")).toBe(false)
      expect(engine.isValidIdentifier("R1C1")).toBe(false)
      expect(engine.isValidIdentifier("SUM")).toBe(false)
      expect(engine.isValidIdentifier("if")).toBe(false)
      expect(engine.isValidIdentifier("TRUE")).toBe(false)
      expect(engine.isValidIdentifier("123abc")).toBe(false)
      expect(engine.isValidIdentifier("hello-world")).toBe(false)
    })
  })

  describe("evaluateSingle & legacy LeavePolicy compatibility", () => {
    it("evaluates Excel formulas with or without leading '='", () => {
      expect(
        engine.evaluateSingle("IF(actualWorkingDays >= 20, 500000, 0)", { actualWorkingDays: 22 }),
      ).toBe(500_000)
      expect(
        engine.evaluateSingle("=ROUND(baseSalary * 0.08, 0)", { baseSalary: 15_123_456 }),
      ).toBe(1_209_876)
    })

    it("supports legacy 1-arg FLOOR and CEIL alongside Excel INT and 2-arg FLOOR", () => {
      const ctx = { annualBase: 12, hireDay: 10, hireMonth: 1, seniorityYears: 11 }
      const legacyLeaveFormula =
        "IF(hireDay <= 15, annualBase * (12 - hireMonth + 1) / 12, annualBase * (12 - hireMonth) / 12) + FLOOR(seniorityYears / 5)"
      expect(engine.evaluateSingle(legacyLeaveFormula, ctx)).toBe(14)
      expect(engine.evaluateSingle("CEIL(2.1)", {})).toBe(3)
      expect(engine.evaluateSingle("FLOOR(12345, 1000)", {})).toBe(12_000)
    })

    it("normalizes == and != operators to Excel = and <>", () => {
      expect(engine.evaluateSingle("IF(days == 22, 100, 0)", { days: 22 })).toBe(100)
      expect(engine.evaluateSingle("IF(days != 0, 100, 0)", { days: 5 })).toBe(100)
    })
  })

  describe("evaluateGraph (inter-component DAG & cycle detection)", () => {
    it("resolves multi-hop dependencies regardless of node order", () => {
      const nodes: IFormulaNode[] = [
        { code: "bhxh", formula: "ROUND(insuranceBase * socialInsuranceRate, 0)" },
        { code: "insuranceBase", formula: "MIN(baseSalary, insuranceSalaryCap)" },
        { code: "insuranceSalaryCap", formula: "minimumWage * 20" },
        { code: "minimumWage", formula: "2340000" },
        { code: "socialInsuranceRate", formula: "0.08" },
        { code: "baseSalary", value: 50_000_000 },
      ]

      const evaluated = engine.evaluateGraph(nodes)
      expect(evaluated.get("insuranceSalaryCap")?.value).toBe(46_800_000)
      expect(evaluated.get("insuranceBase")?.value).toBe(46_800_000)
      expect(evaluated.get("bhxh")?.value).toBe(3_744_000)
    })

    it("detects circular dependencies and throws CYCLE_ERROR", () => {
      const nodes: IFormulaNode[] = [
        { code: "compA", formula: "compB + 100" },
        { code: "compB", formula: "compA + 200" },
      ]

      expect(() => engine.evaluateGraph(nodes)).toThrow(FormulaEvaluationError)
      const validation = engine.validateComponentFormula("compA", "compB + 100", [
        { code: "compB", formula: "compA + 200" },
      ])
      expect(validation.valid).toBe(false)
      expect(validation.errorCode).toBe("CYCLE_ERROR")
    })
  })

  describe("evaluateTwoPassPayroll (hidden INFO/CONSTANT + taxable vs non-taxable + progressive PIT)", () => {
    const components: IPayrollComponentNodeInput[] = [
      {
        code: "standardWorkingDays",
        type: COMPONENT_TYPE.INFO,
        source: COMPONENT_SOURCE.CONSTANT,
        formula: "22",
        isTaxable: false,
      },
      {
        code: "minimumWage",
        type: COMPONENT_TYPE.INFO,
        source: COMPONENT_SOURCE.CONSTANT,
        formula: "2340000",
        isTaxable: false,
      },
      {
        code: "personalTaxDeduction",
        type: COMPONENT_TYPE.INFO,
        source: COMPONENT_SOURCE.CONSTANT,
        formula: "11000000",
        isTaxable: false,
      },
      {
        code: "socialInsuranceRate",
        type: COMPONENT_TYPE.INFO,
        source: COMPONENT_SOURCE.CONSTANT,
        formula: "0.08",
        isTaxable: false,
      },
      {
        code: "healthInsuranceRate",
        type: COMPONENT_TYPE.INFO,
        source: COMPONENT_SOURCE.CONSTANT,
        formula: "0.015",
        isTaxable: false,
      },
      {
        code: "unemploymentInsuranceRate",
        type: COMPONENT_TYPE.INFO,
        source: COMPONENT_SOURCE.CONSTANT,
        formula: "0.01",
        isTaxable: false,
      },
      {
        code: "insuranceSalaryCap",
        type: COMPONENT_TYPE.INFO,
        source: COMPONENT_SOURCE.FORMULA,
        formula: "minimumWage * 20",
        isTaxable: false,
      },
      {
        code: "insuranceBase",
        type: COMPONENT_TYPE.INFO,
        source: COMPONENT_SOURCE.FORMULA,
        formula: "MIN(baseSalary, insuranceSalaryCap)",
        isTaxable: false,
      },
      {
        code: "actualBaseSalary",
        type: COMPONENT_TYPE.ADDITION,
        source: COMPONENT_SOURCE.FORMULA,
        formula: "ROUND(baseSalary * (actualWorkingDays / standardWorkingDays), 0)",
        isTaxable: true,
      },
      {
        code: "mealAllowance",
        type: COMPONENT_TYPE.ADDITION,
        source: COMPONENT_SOURCE.FORMULA,
        formula: "700000",
        isTaxable: false,
      },
      {
        code: "bhxh",
        type: COMPONENT_TYPE.DEDUCTION,
        source: COMPONENT_SOURCE.FORMULA,
        formula: "ROUND(insuranceBase * socialInsuranceRate, 0)",
        isTaxable: false,
      },
      {
        code: "bhyt",
        type: COMPONENT_TYPE.DEDUCTION,
        source: COMPONENT_SOURCE.FORMULA,
        formula: "ROUND(insuranceBase * healthInsuranceRate, 0)",
        isTaxable: false,
      },
      {
        code: "bhtn",
        type: COMPONENT_TYPE.DEDUCTION,
        source: COMPONENT_SOURCE.FORMULA,
        formula: "ROUND(baseSalary * unemploymentInsuranceRate, 0)",
        isTaxable: false,
      },
      {
        code: "taxableAssessableIncome",
        type: COMPONENT_TYPE.INFO,
        source: COMPONENT_SOURCE.FORMULA,
        formula: "MAX(0, totalTaxableIncome - bhxh - bhyt - bhtn - personalTaxDeduction)",
        isTaxable: false,
      },
      {
        code: "pit",
        type: COMPONENT_TYPE.DEDUCTION,
        source: COMPONENT_SOURCE.FORMULA,
        formula:
          "ROUND(IFS(taxableAssessableIncome <= 0, 0, taxableAssessableIncome <= 5000000, taxableAssessableIncome * 0.05, taxableAssessableIncome <= 10000000, taxableAssessableIncome * 0.1 - 250000, TRUE, taxableAssessableIncome * 0.15 - 750000), 0)",
        isTaxable: false,
      },
    ]

    it("computes hidden intermediate components, excludes non-taxable meal allowance from PIT, and includes taxable bonus adjustment", () => {
      const visible = new Set(["actualBaseSalary", "mealAllowance", "bhxh", "bhyt", "bhtn", "pit"])
      const result = engine.evaluateTwoPassPayroll({
        systemContext: {
          ...SAMPLE_SYSTEM_COMPONENT_CONTEXT,
          [SYSTEM_COMPONENT_CODE.BASE_SALARY]: 20_000_000,
          [SYSTEM_COMPONENT_CODE.ACTUAL_WORKING_DAYS]: 22,
        },
        components,
        visibleComponentCodes: visible,
        adjustments: [
          {
            code: "bonus_kpi",
            type: COMPONENT_TYPE.ADDITION,
            formula: "baseSalary * 0.1",
            isTaxable: true,
          },
          {
            code: "welfare_gift",
            type: COMPONENT_TYPE.ADDITION,
            formula: "500000",
            isTaxable: false,
          },
        ],
      })

      // Additions: 20M (taxable) + 2M bonus (taxable) + 0.7M meal (non-taxable) + 0.5M gift (non-taxable) = 23.2M
      expect(result.totalAdditions).toBe(23_200_000)
      expect(result.totalTaxableIncome).toBe(22_000_000)
      expect(result.totalNonTaxableIncome).toBe(1_200_000)

      // Insurance on 20M: 1.6M + 0.3M + 0.2M = 2.1M
      expect(result.values.get("bhxh")).toBe(1_600_000)
      expect(result.values.get("bhyt")).toBe(300_000)
      expect(result.values.get("bhtn")).toBe(200_000)

      // Assessable income = 22M - 2.1M - 11M = 8.9M -> Bracket 2: 8.9M * 0.1 - 250k = 640,000
      expect(result.values.get("taxableAssessableIncome")).toBe(8_900_000)
      expect(result.values.get("pit")).toBe(640_000)
      expect(result.totalDeductions).toBe(2_740_000)
      expect(result.netSalary).toBe(20_460_000)
    })
  })
})
