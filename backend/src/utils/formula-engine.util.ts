import * as math from "mathjs"

/** Numeric variable scope passed into `FormulaEngine`. */
export type FormulaContext = Record<string, number>

/** Result returned by `validateFormula`. */
export interface IFormulaValidationResult {
  valid: boolean
  previewValue?: number
  error?: string
}

/** Optional constraints for validating user-authored formulas. */
export interface IValidateFormulaOptions {
  /** When set, rejects any identifier not in this list or `EXCEL_FORMULA_HELPER_NAMES`. */
  allowedVariables?: readonly string[]
}

const FORBIDDEN_FORMULA_IDENTIFIERS = new Set([
  "import",
  "createUnit",
  "evaluate",
  "parse",
  "compile",
  "simplify",
  "derivative",
  "constructor",
  "prototype",
  "__proto__",
  "process",
  "global",
  "globalThis",
  "require",
])

/**
 * Excel-like pure helper functions injected into every formula scope.
 * Keeps user-authored formulas readable for HR/Payroll admins without exposing raw JS.
 */
export const EXCEL_FORMULA_HELPERS = {
  IF: (condition: number | boolean, whenTrue: number, whenFalse: number): number =>
    condition ? whenTrue : whenFalse,
  MIN: (...values: number[]): number => Math.min(...values),
  MAX: (...values: number[]): number => Math.max(...values),
  ROUND: (value: number, decimals = 0): number => {
    const factor = 10 ** decimals
    return Math.round(value * factor) / factor
  },
  FLOOR: (value: number): number => Math.floor(value),
  CEIL: (value: number): number => Math.ceil(value),
  ABS: (value: number): number => Math.abs(value),
} as const

/** Allowed built-in helper names recognized during identifier validation. */
export const EXCEL_FORMULA_HELPER_NAMES = Object.keys(EXCEL_FORMULA_HELPERS) as readonly string[]

/** Extracts unique identifier tokens referenced inside a formula string. */
export function extractFormulaIdentifiers(formula: string): string[] {
  const matches = formula.match(/[a-zA-Z_][a-zA-Z0-9_]*/g) ?? []
  return [...new Set(matches)]
}

/** Ensures a formula string contains no empty body or unsafe mathjs/JS identifiers. */
function assertSafeFormula(formula: string): void {
  if (!formula || !formula.trim()) {
    throw new Error("Formula must not be empty")
  }
  const identifiers = extractFormulaIdentifiers(formula)
  const forbidden = identifiers.find((id) => FORBIDDEN_FORMULA_IDENTIFIERS.has(id))
  if (forbidden) {
    throw new Error(`Forbidden identifier in formula: ${forbidden}`)
  }
}

/**
 * Evaluates a mathematical/Excel-like formula safely against the provided numeric context.
 * Throws if the formula is empty, contains forbidden identifiers, or fails to yield a finite number.
 *
 * @param formula - Expression string (e.g. `IF(hireDay <= 15, 12, 11)`).
 * @param context - Numeric variables available to the formula.
 * @returns Finite numeric evaluation result.
 */
export function evaluateFormula(formula: string, context: FormulaContext): number {
  assertSafeFormula(formula)
  const scope: Record<string, unknown> = {
    ...context,
    ...EXCEL_FORMULA_HELPERS,
  }
  const result: unknown = math.evaluate(formula, scope)
  if (typeof result !== "number" || !Number.isFinite(result)) {
    throw new Error("Formula must evaluate to a finite number")
  }
  return result
}

/**
 * Validates formula syntax, allowed variables, and numeric output against a sample context.
 *
 * @param formula - Expression string authored by admin.
 * @param sampleContext - Sample numeric variable values for dry-run evaluation.
 * @param options - Optional variable whitelist enforcement.
 * @returns Validation result with optional `previewValue` or `error` message.
 */
export function validateFormula(
  formula: string,
  sampleContext: FormulaContext,
  options?: IValidateFormulaOptions,
): IFormulaValidationResult {
  try {
    assertSafeFormula(formula)

    if (options?.allowedVariables) {
      const allowedSet = new Set([...options.allowedVariables, ...EXCEL_FORMULA_HELPER_NAMES])
      const unknownVar = extractFormulaIdentifiers(formula).find((id) => !allowedSet.has(id))
      if (unknownVar) {
        return { valid: false, error: `Unknown variable: ${unknownVar}` }
      }
    }

    const previewValue = evaluateFormula(formula, sampleContext)
    return { valid: true, previewValue }
  } catch (err: unknown) {
    return { valid: false, error: err instanceof Error ? err.message : String(err) }
  }
}
