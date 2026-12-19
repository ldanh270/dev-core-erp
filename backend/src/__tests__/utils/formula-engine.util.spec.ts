/// <reference types="jest" />
import {
  evaluateFormula,
  extractFormulaIdentifiers,
  validateFormula,
} from "@/utils/formula-engine.util.ts"

describe("FormulaEngine utility", () => {
  describe("evaluateFormula", () => {
    it("evaluates Excel-like IF, MIN, MAX, FLOOR, ROUND, CEIL, ABS helpers", () => {
      const result = evaluateFormula(
        "IF(hireDay <= 15, annualBase * (12 - hireMonth + 1) / 12, annualBase * (12 - hireMonth) / 12) + FLOOR(seniorityYears / 5)",
        { annualBase: 12, hireMonth: 7, hireDay: 10, seniorityYears: 10 },
      )
      expect(result).toBe(8)

      expect(
        evaluateFormula("MIN(prevRemaining, maxCarryOver)", { prevRemaining: 8, maxCarryOver: 5 }),
      ).toBe(5)
      expect(evaluateFormula("MAX(0, a - b)", { a: 2, b: 5 })).toBe(0)
      expect(evaluateFormula("ROUND(x, 2)", { x: 1.236 })).toBe(1.24)
      expect(evaluateFormula("CEIL(x)", { x: 1.1 })).toBe(2)
      expect(evaluateFormula("ABS(x)", { x: -4.5 })).toBe(4.5)
    })

    it("rejects empty formula or forbidden identifiers", () => {
      expect(() => evaluateFormula("   ", {})).toThrow("Formula must not be empty")
      expect(() => evaluateFormula("import('fs')", {})).toThrow("Forbidden identifier")
      expect(() => evaluateFormula("evaluate('1+1')", {})).toThrow("Forbidden identifier")
      expect(() => evaluateFormula("x.constructor", { x: 1 })).toThrow("Forbidden identifier")
    })

    it("rejects non-finite numeric results like division by zero", () => {
      expect(() => evaluateFormula("10 / 0", {})).toThrow(
        "Formula must evaluate to a finite number",
      )
    })
  })

  describe("validateFormula", () => {
    it("returns previewValue for valid formula within allowed variables", () => {
      const result = validateFormula(
        "IF(hireDay <= 15, 12, 11) + FLOOR(seniorityYears / 5)",
        { hireDay: 12, seniorityYears: 5 },
        { allowedVariables: ["hireDay", "seniorityYears"] },
      )
      expect(result).toEqual({ valid: true, previewValue: 13 })
    })

    it("rejects unknown variables when allowedVariables is specified", () => {
      const result = validateFormula(
        "hireDay + unknownVar",
        { hireDay: 12 },
        { allowedVariables: ["hireDay"] },
      )
      expect(result.valid).toBe(false)
      expect(result.error).toContain("unknownVar")
    })
  })

  describe("extractFormulaIdentifiers", () => {
    it("returns unique identifier names", () => {
      expect(extractFormulaIdentifiers("a + b * a + IF(c, 1, 2)")).toEqual(["a", "b", "IF", "c"])
    })
  })
})
