import {
  EXCEL_FUNCTION_CATALOG,
  type IFormulaValidationResult,
  type IValidateSingleFormulaOptions,
  formulaEngineService,
} from "@/services/formula-engine.service.ts"

/** Numeric variable scope passed into `FormulaEngine`. */
export type FormulaContext = Record<string, number>

export type { IFormulaValidationResult }
export type IValidateFormulaOptions = IValidateSingleFormulaOptions

/** Supported built-in Excel function names recognized during validation. */
export const EXCEL_FORMULA_HELPER_NAMES = EXCEL_FUNCTION_CATALOG.map(
  (fn) => fn.name,
) as readonly string[]

/** Extracts unique identifier tokens referenced inside a formula string. */
export function extractFormulaIdentifiers(formula: string): string[] {
  return formulaEngineService.extractIdentifiers(formula)
}

/**
 * Evaluates an Excel formula safely via HyperFormula against the provided numeric context.
 *
 * @param formula - Expression string (with or without leading `=`).
 * @param context - Numeric variables available to the formula.
 * @returns Finite numeric evaluation result.
 */
export function evaluateFormula(formula: string, context: FormulaContext): number {
  return formulaEngineService.evaluateSingle(formula, context)
}

/**
 * Validates formula syntax, optional allowed variable whitelist, and numeric output via HyperFormula.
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
  return formulaEngineService.validateSingleFormula(formula, sampleContext, options)
}
