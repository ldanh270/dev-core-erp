import {
  COMPONENT_SOURCE,
  COMPONENT_TYPE,
  FORMULA_IDENTIFIER_REGEX,
  PASS2_AGGREGATE_CODES,
  SYSTEM_COMPONENT_CODE,
} from "@/configs/entities/payroll.config.ts"

import { DetailedCellError, ErrorType, HyperFormula } from "hyperformula"

export type FormulaValidationErrorCode =
  | "SYNTAX_ERROR"
  | "CYCLE_ERROR"
  | "UNKNOWN_IDENTIFIER"
  | "DIV_ZERO"
  | "NON_NUMERIC"
  | "INVALID_CODE"

export interface IFormulaNode {
  code: string
  /** Numeric input (for SYSTEM/runtime values). Takes precedence over `formula` if defined. */
  value?: number
  /** Excel formula string (with or without leading '='). */
  formula?: string
}

export interface IEvaluatedFormulaNode {
  code: string
  value: number
  normalizedFormula: string
  dependencies: string[]
}

export interface IFormulaValidationResult {
  valid: boolean
  previewValue?: number
  dependencies?: string[]
  errorCode?: FormulaValidationErrorCode
  error?: string
}

export interface IValidateSingleFormulaOptions {
  allowedVariables?: readonly string[]
}

export interface IExcelFunctionMetadata {
  name: string
  category: "LOGICAL" | "MATH" | "STATISTICAL" | "CONDITIONAL"
  syntax: string
  descriptionVi: string
  descriptionEn: string
  example: string
}

export interface IPayrollComponentNodeInput {
  code: string
  type: "ADDITION" | "DEDUCTION" | "INFO"
  source: "SYSTEM" | "CONSTANT" | "FORMULA"
  formula: string
  isTaxable: boolean
}

export interface IPayrollAdjustmentNodeInput {
  code: string
  type: "ADDITION" | "DEDUCTION"
  formula: string
  isTaxable: boolean
}

export interface ITwoPassPayrollInput {
  systemContext: Record<string, number>
  components: readonly IPayrollComponentNodeInput[]
  visibleComponentCodes: ReadonlySet<string>
  componentOverrides?: ReadonlyMap<string, string>
  adjustments?: readonly IPayrollAdjustmentNodeInput[]
}

export interface ITwoPassPayrollResult {
  values: Map<string, number>
  formulasUsed: Map<string, string>
  totalAdditions: number
  totalTaxableIncome: number
  totalNonTaxableIncome: number
  totalDeductions: number
  netSalary: number
}

export interface IFormulaEngineService {
  isValidIdentifier(code: string): boolean
  extractIdentifiers(formula: string): string[]
  normalizeFormula(raw: string): {
    isLiteralNumber: boolean
    numericValue?: number
    normalized: string
  }
  evaluateSingle(formula: string, context: Record<string, number>): number
  evaluateGraph(nodes: readonly IFormulaNode[]): Map<string, IEvaluatedFormulaNode>
  evaluateTwoPassPayroll(input: ITwoPassPayrollInput): ITwoPassPayrollResult
  validateSingleFormula(
    formula: string,
    sampleContext: Record<string, number>,
    options?: IValidateSingleFormulaOptions,
  ): IFormulaValidationResult
  validateComponentFormula(
    code: string,
    formula: string,
    allNodes: readonly IFormulaNode[],
  ): IFormulaValidationResult
  listSupportedFunctions(): readonly IExcelFunctionMetadata[]
}

/**
 * Domain error thrown when a payroll HyperFormula expression fails syntax, reference, or evaluation checks.
 *
 * @layer Service
 */
export class FormulaEvaluationError extends Error {
  constructor(
    message: string,
    public readonly errorCode: FormulaValidationErrorCode,
    public readonly targetCode?: string,
  ) {
    super(message)
    this.name = "FormulaEvaluationError"
  }
}

const SHEET_NAME = "PayrollSheet"
const NUMERIC_LITERAL_REGEX = /^-?\d+(\.\d+)?$/
const EXCEL_CELL_REF_REGEX = /^[A-Za-z]{1,3}\d+$/
const EXCEL_R1C1_REF_REGEX = /^[Rr]\d*[Cc]\d*$/
const RESERVED_BOOLEANS = new Set(["TRUE", "FALSE"])
const FORBIDDEN_JS_IDENTIFIERS = new Set([
  "import",
  "evaluate",
  "parse",
  "compile",
  "constructor",
  "prototype",
  "__proto__",
  "process",
  "global",
  "globalThis",
  "require",
])

/** Curated Excel functions surfaced in the frontend formula autocomplete catalog. */
export const EXCEL_FUNCTION_CATALOG: readonly IExcelFunctionMetadata[] = [
  {
    name: "IF",
    category: "LOGICAL",
    syntax: "IF(condition, value_if_true, value_if_false)",
    descriptionVi: "Kiểm tra điều kiện, trả về giá trị nếu đúng hoặc sai",
    descriptionEn: "Checks a condition and returns one value if TRUE and another if FALSE",
    example: "IF(actualWorkingDays >= 20, 500000, 0)",
  },
  {
    name: "IFS",
    category: "LOGICAL",
    syntax: "IFS(cond1, val1, cond2, val2, ..., TRUE, default)",
    descriptionVi: "Kiểm tra nhiều điều kiện liên tiếp (rất tiện cho biểu thuế TNCN lũy tiến)",
    descriptionEn: "Checks multiple conditions in order and returns the first matching result",
    example: "IFS(taxable <= 5000000, taxable * 0.05, TRUE, taxable * 0.1 - 250000)",
  },
  {
    name: "AND",
    category: "LOGICAL",
    syntax: "AND(cond1, cond2, ...)",
    descriptionVi: "Trả về TRUE nếu tất cả điều kiện đều đúng",
    descriptionEn: "Returns TRUE if all arguments evaluate to TRUE",
    example: "IF(AND(actualWorkingDays >= 20, lateMinutes = 0), 300000, 0)",
  },
  {
    name: "OR",
    category: "LOGICAL",
    syntax: "OR(cond1, cond2, ...)",
    descriptionVi: "Trả về TRUE nếu có ít nhất một điều kiện đúng",
    descriptionEn: "Returns TRUE if any argument evaluates to TRUE",
    example: "IF(OR(absentDays > 2, unpaidLeaveDays > 3), 0, 500000)",
  },
  {
    name: "NOT",
    category: "LOGICAL",
    syntax: "NOT(condition)",
    descriptionVi: "Đảo ngược giá trị logic đúng/sai",
    descriptionEn: "Reverses the logical value of its argument",
    example: "IF(NOT(absentDays > 0), 200000, 0)",
  },
  {
    name: "SWITCH",
    category: "LOGICAL",
    syntax: "SWITCH(expression, val1, res1, ..., default)",
    descriptionVi: "So khớp một biểu thức với danh sách giá trị và trả kết quả tương ứng",
    descriptionEn:
      "Evaluates an expression against a list of values and returns the matching result",
    example: "SWITCH(absentDays, 0, 500000, 1, 200000, 0)",
  },
  {
    name: "IFERROR",
    category: "CONDITIONAL",
    syntax: "IFERROR(value, value_if_error)",
    descriptionVi: "Trả về giá trị dự phòng nếu công thức bị lỗi (vd chia cho 0)",
    descriptionEn: "Returns a fallback value when a formula evaluates to an error",
    example: "IFERROR(baseSalary / standardWorkingDays, 0)",
  },
  {
    name: "SUM",
    category: "MATH",
    syntax: "SUM(num1, num2, ...)",
    descriptionVi: "Tính tổng các giá trị",
    descriptionEn: "Adds all numbers passed as arguments",
    example: "SUM(mealAllowance, transportAllowance)",
  },
  {
    name: "ROUND",
    category: "MATH",
    syntax: "ROUND(number, num_digits)",
    descriptionVi: "Làm tròn số đến chữ số thập phân chỉ định (0 = làm tròn đồng)",
    descriptionEn: "Rounds a number to a specified number of digits",
    example: "ROUND(baseSalary * 0.08, 0)",
  },
  {
    name: "ROUNDUP",
    category: "MATH",
    syntax: "ROUNDUP(number, num_digits)",
    descriptionVi: "Làm tròn lên theo số chữ số chỉ định",
    descriptionEn: "Rounds a number up, away from zero",
    example: "ROUNDUP(overtimePay, -3)",
  },
  {
    name: "ROUNDDOWN",
    category: "MATH",
    syntax: "ROUNDDOWN(number, num_digits)",
    descriptionVi: "Làm tròn xuống theo số chữ số chỉ định",
    descriptionEn: "Rounds a number down, toward zero",
    example: "ROUNDDOWN(actualBaseSalary, -3)",
  },
  {
    name: "INT",
    category: "MATH",
    syntax: "INT(number)",
    descriptionVi: "Làm tròn xuống số nguyên gần nhất",
    descriptionEn: "Rounds a number down to the nearest integer",
    example: "INT(seniorityYears / 5)",
  },
  {
    name: "FLOOR",
    category: "MATH",
    syntax: "FLOOR(number, significance)",
    descriptionVi: "Làm tròn xuống bội số gần nhất của significance",
    descriptionEn: "Rounds a number down to the nearest multiple of significance",
    example: "FLOOR(netBeforeRound, 1000)",
  },
  {
    name: "CEILING",
    category: "MATH",
    syntax: "CEILING(number, significance)",
    descriptionVi: "Làm tròn lên bội số gần nhất của significance",
    descriptionEn: "Rounds a number up to the nearest multiple of significance",
    example: "CEILING(overtimePay, 1000)",
  },
  {
    name: "MIN",
    category: "STATISTICAL",
    syntax: "MIN(num1, num2, ...)",
    descriptionVi: "Trả về giá trị nhỏ nhất (hay dùng để áp trần bảo hiểm)",
    descriptionEn: "Returns the smallest value in a set of values",
    example: "MIN(baseSalary, insuranceSalaryCap)",
  },
  {
    name: "MAX",
    category: "STATISTICAL",
    syntax: "MAX(num1, num2, ...)",
    descriptionVi: "Trả về giá trị lớn nhất (hay dùng chặn số âm MAX(0, ...))",
    descriptionEn: "Returns the largest value in a set of values",
    example: "MAX(0, totalTaxableIncome - 11000000)",
  },
  {
    name: "ABS",
    category: "MATH",
    syntax: "ABS(number)",
    descriptionVi: "Trả về giá trị tuyệt đối của một số",
    descriptionEn: "Returns the absolute value of a number",
    example: "ABS(actualWorkingDays - standardWorkingDays)",
  },
  {
    name: "AVERAGE",
    category: "STATISTICAL",
    syntax: "AVERAGE(num1, num2, ...)",
    descriptionVi: "Tính trung bình cộng các giá trị",
    descriptionEn: "Returns the arithmetic mean of its arguments",
    example: "AVERAGE(baseSalary, actualBaseSalary)",
  },
  {
    name: "MOD",
    category: "MATH",
    syntax: "MOD(number, divisor)",
    descriptionVi: "Trả về số dư của phép chia",
    descriptionEn: "Returns the remainder after a number is divided by a divisor",
    example: "MOD(overtimeMinutes, 60)",
  },
  {
    name: "POWER",
    category: "MATH",
    syntax: "POWER(number, power)",
    descriptionVi: "Tính lũy thừa của một số",
    descriptionEn: "Returns the result of a number raised to a power",
    example: "POWER(1.05, 2)",
  },
  {
    name: "TRUNC",
    category: "MATH",
    syntax: "TRUNC(number, num_digits)",
    descriptionVi: "Cắt bỏ phần thập phân không làm tròn",
    descriptionEn: "Truncates a number to an integer or specified decimal places",
    example: "TRUNC(totalWorkHours, 1)",
  },
] as const

const REGISTERED_EXCEL_FUNCTIONS: ReadonlySet<string> = new Set(
  HyperFormula.getRegisteredFunctionNames("enGB").map((fn) => fn.toUpperCase()),
)

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

/**
 * Rewrites single-argument legacy `FLOOR(expr)` -> `INT(expr)` and `CEIL(expr)` -> `CEILING(expr, 1)`
 * while preserving 2-argument Excel `FLOOR(expr, significance)`.
 */
function rewriteLegacyUnaryRounding(expression: string): string {
  const rewriteCall = (input: string, fnName: "FLOOR" | "CEIL"): string => {
    const regex = new RegExp(`\\b${fnName}\\s*\\(`, "gi")
    let result = ""
    let cursor = 0
    let match: RegExpExecArray | null

    while ((match = regex.exec(input)) !== null) {
      const callStart = match.index
      const argsStart = regex.lastIndex
      let depth = 1
      let pos = argsStart
      let hasTopLevelComma = false
      let inString = false

      while (pos < input.length && depth > 0) {
        const ch = input[pos]
        if (ch === '"') {
          inString = !inString
        } else if (!inString) {
          if (ch === "(") depth += 1
          else if (ch === ")") depth -= 1
          else if (ch === "," && depth === 1) hasTopLevelComma = true
        }
        pos += 1
      }

      if (depth !== 0) {
        break
      }

      const innerRaw = input.slice(argsStart, pos - 1)
      const innerRewritten = rewriteCall(innerRaw, fnName)
      result += input.slice(cursor, callStart)

      if (fnName === "FLOOR" && !hasTopLevelComma) {
        result += `INT(${innerRewritten})`
      } else if (fnName === "CEIL" && !hasTopLevelComma) {
        result += `CEILING(${innerRewritten}, 1)`
      } else if (fnName === "CEIL") {
        result += `CEILING(${innerRewritten})`
      } else {
        result += `FLOOR(${innerRewritten})`
      }

      cursor = pos
      regex.lastIndex = pos
    }

    result += input.slice(cursor)
    return result
  }

  return rewriteCall(rewriteCall(expression, "FLOOR"), "CEIL")
}

/**
 * Converts JS-style `==` / `!=` operators into Excel `=` / `<>` and rewrites bare boolean
 * literals `TRUE` / `FALSE` into HyperFormula's `TRUE()` / `FALSE()` outside string literals.
 */
function normalizeExcelOperatorsAndBooleans(expression: string): string {
  const segments = expression.split(/("(?:[^"\\]|\\.)*")/g)
  return segments
    .map((segment, idx) => {
      // Odd segments are quoted string literals — preserve verbatim
      if (idx % 2 === 1) return segment
      return segment
        .replace(/==/g, "=")
        .replace(/!=/g, "<>")
        .replace(/\b(TRUE|FALSE)\b(?!\s*\()/gi, (m) => `${m.toUpperCase()}()`)
    })
    .join("")
}

function mapHyperFormulaError(
  error: DetailedCellError,
  targetCode?: string,
): FormulaEvaluationError {
  switch (error.type) {
    case ErrorType.CYCLE:
      return new FormulaEvaluationError(
        `Phát hiện tham chiếu vòng (#CYCLE!)${targetCode ? ` tại ${targetCode}` : ""}`,
        "CYCLE_ERROR",
        targetCode,
      )
    case ErrorType.NAME:
      return new FormulaEvaluationError(
        `Tên hàm hoặc mã thành phần không tồn tại (#NAME?)${targetCode ? ` tại ${targetCode}` : ""}`,
        "UNKNOWN_IDENTIFIER",
        targetCode,
      )
    case ErrorType.DIV_BY_ZERO:
      return new FormulaEvaluationError(
        `Lỗi chia cho 0 (#DIV/0!)${targetCode ? ` tại ${targetCode}` : ""}`,
        "DIV_ZERO",
        targetCode,
      )
    default:
      return new FormulaEvaluationError(
        `Lỗi công thức (${error.value}: ${error.message})${targetCode ? ` tại ${targetCode}` : ""}`,
        "SYNTAX_ERROR",
        targetCode,
      )
  }
}

/**
 * Facade over HyperFormula providing Excel formula normalization, DAG dependency evaluation,
 * cycle detection, and 2-pass payroll computation.
 *
 * @pattern Facade
 */
export class FormulaEngineService implements IFormulaEngineService {
  isValidIdentifier(code: string): boolean {
    if (!FORMULA_IDENTIFIER_REGEX.test(code)) return false
    if (EXCEL_CELL_REF_REGEX.test(code) || EXCEL_R1C1_REF_REGEX.test(code)) return false
    const upper = code.toUpperCase()
    if (RESERVED_BOOLEANS.has(upper)) return false
    if (REGISTERED_EXCEL_FUNCTIONS.has(upper)) return false
    if (FORBIDDEN_JS_IDENTIFIERS.has(code)) return false
    return true
  }

  extractIdentifiers(formula: string): string[] {
    // Strip double-quoted string literals before scanning tokens
    const stripped = formula.replace(/"(?:[^"\\]|\\.)*"/g, " ")
    const tokens = new Set<string>()
    const regex = /([a-zA-Z_][a-zA-Z0-9_]*)(\s*\()?/g
    let match: RegExpExecArray | null

    while ((match = regex.exec(stripped)) !== null) {
      const name = match[1]
      const isFunctionCall = Boolean(match[2])
      if (isFunctionCall) continue
      if (RESERVED_BOOLEANS.has(name.toUpperCase())) continue
      tokens.add(name)
    }

    return [...tokens]
  }

  normalizeFormula(raw: string): {
    isLiteralNumber: boolean
    numericValue?: number
    normalized: string
  } {
    const trimmed = raw.trim()
    if (!trimmed) {
      throw new FormulaEvaluationError("Công thức không được để trống", "SYNTAX_ERROR")
    }

    if (NUMERIC_LITERAL_REGEX.test(trimmed)) {
      const numericValue = Number(trimmed)
      if (!Number.isFinite(numericValue)) {
        throw new FormulaEvaluationError("Giá trị số không hợp lệ", "NON_NUMERIC")
      }
      return { isLiteralNumber: true, numericValue, normalized: trimmed }
    }

    const bodyRaw = trimmed.startsWith("=") ? trimmed.slice(1).trim() : trimmed
    if (!bodyRaw) {
      throw new FormulaEvaluationError("Công thức không được để trống", "SYNTAX_ERROR")
    }

    if (NUMERIC_LITERAL_REGEX.test(bodyRaw)) {
      const numericValue = Number(bodyRaw)
      return { isLiteralNumber: true, numericValue, normalized: bodyRaw }
    }

    // Reject dangerous JS identifiers early (both standalone and call-style tokens)
    const allWordTokens = bodyRaw.match(/[a-zA-Z_][a-zA-Z0-9_]*/g) ?? []
    for (const token of allWordTokens) {
      if (FORBIDDEN_JS_IDENTIFIERS.has(token)) {
        throw new FormulaEvaluationError(
          `Định danh không được phép trong công thức: ${token}`,
          "SYNTAX_ERROR",
        )
      }
    }

    const normalizedBody = rewriteLegacyUnaryRounding(normalizeExcelOperatorsAndBooleans(bodyRaw))
    return { isLiteralNumber: false, normalized: `=${normalizedBody}` }
  }

  evaluateSingle(formula: string, context: Record<string, number>): number {
    const nodes: IFormulaNode[] = Object.entries(context).map(([code, value]) => ({
      code,
      value: Number.isFinite(value) ? value : 0,
    }))
    const targetCode = "__eval_target__"
    nodes.push({ code: targetCode, formula })
    const result = this.evaluateGraph(nodes).get(targetCode)
    if (!result) {
      throw new FormulaEvaluationError("Không thể tính toán công thức", "SYNTAX_ERROR")
    }
    return result.value
  }

  evaluateGraph(nodes: readonly IFormulaNode[]): Map<string, IEvaluatedFormulaNode> {
    if (nodes.length === 0) return new Map()

    // Deduplicate case-insensitively (last wins if caller overrides a code)
    const deduped: IFormulaNode[] = []
    const indexByLower = new Map<string, number>()
    for (const node of nodes) {
      const key = node.code.toLowerCase()
      const existingIdx = indexByLower.get(key)
      if (existingIdx !== undefined) {
        deduped[existingIdx] = node
      } else {
        indexByLower.set(key, deduped.length)
        deduped.push(node)
      }
    }

    const initialSheet: number[][] = deduped.map(() => [0])
    const hf = HyperFormula.buildFromSheets(
      { [SHEET_NAME]: initialSheet },
      { licenseKey: "gpl-v3" },
    )

    try {
      const normalizedMeta: Array<{
        node: IFormulaNode
        normalizedFormula: string
        dependencies: string[]
      }> = []

      hf.batch(() => {
        // Step 1: Register every named expression pointing to its cell A{row+1}
        deduped.forEach((node, rowIdx) => {
          const cellRef = `=${SHEET_NAME}!$A$${rowIdx + 1}`
          hf.addNamedExpression(node.code, cellRef)
        })

        // Step 2: Populate numeric values and Excel formulas
        deduped.forEach((node, rowIdx) => {
          if (node.value !== undefined) {
            const safeVal = Number.isFinite(node.value) ? node.value : 0
            hf.setCellContents({ sheet: 0, row: rowIdx, col: 0 }, [[safeVal]])
            normalizedMeta.push({
              node,
              normalizedFormula: String(safeVal),
              dependencies: [],
            })
            return
          }

          const raw = node.formula ?? "0"
          const parsed = this.normalizeFormula(raw)
          if (parsed.isLiteralNumber) {
            hf.setCellContents({ sheet: 0, row: rowIdx, col: 0 }, [[parsed.numericValue ?? 0]])
            normalizedMeta.push({
              node,
              normalizedFormula: parsed.normalized,
              dependencies: [],
            })
          } else {
            hf.setCellContents({ sheet: 0, row: rowIdx, col: 0 }, [[parsed.normalized]])
            normalizedMeta.push({
              node,
              normalizedFormula: parsed.normalized,
              dependencies: this.extractIdentifiers(parsed.normalized),
            })
          }
        })
      })

      const results = new Map<string, IEvaluatedFormulaNode>()
      normalizedMeta.forEach((meta, rowIdx) => {
        const rawVal = hf.getCellValue({ sheet: 0, row: rowIdx, col: 0 })
        if (rawVal instanceof DetailedCellError) {
          throw mapHyperFormulaError(rawVal, meta.node.code)
        }
        if (typeof rawVal !== "number" || !Number.isFinite(rawVal)) {
          throw new FormulaEvaluationError(
            `Công thức phải trả về một số hợp lệ (${meta.node.code})`,
            "NON_NUMERIC",
            meta.node.code,
          )
        }
        results.set(meta.node.code, {
          code: meta.node.code,
          value: rawVal,
          normalizedFormula: meta.normalizedFormula,
          dependencies: meta.dependencies,
        })
      })

      return results
    } finally {
      hf.destroy()
    }
  }

  evaluateTwoPassPayroll(input: ITwoPassPayrollInput): ITwoPassPayrollResult {
    const adjustments = input.adjustments ?? []
    const componentOverrides = input.componentOverrides ?? new Map<string, string>()

    const effectiveFormulaByCode = new Map<string, string>()
    const depMap = new Map<string, string[]>()

    for (const comp of input.components) {
      if (comp.source === COMPONENT_SOURCE.SYSTEM) continue
      const formula = componentOverrides.get(comp.code) ?? comp.formula
      effectiveFormulaByCode.set(comp.code, formula)
      depMap.set(comp.code, this.extractIdentifiers(formula))
    }

    for (const adj of adjustments) {
      const formula = componentOverrides.get(adj.code) ?? adj.formula
      effectiveFormulaByCode.set(adj.code, formula)
      depMap.set(adj.code, this.extractIdentifiers(formula))
    }

    // Identify codes belonging to Pass 2:
    // - All DEDUCTION components & DEDUCTION adjustments
    // - Any INFO component that transitively depends on PASS2_AGGREGATE_CODES or a DEDUCTION code
    const deductionCodes = new Set<string>([
      ...input.components
        .filter((c) => c.type === COMPONENT_TYPE.DEDUCTION)
        .map((c) => c.code.toLowerCase()),
      ...adjustments
        .filter((a) => a.type === COMPONENT_TYPE.DEDUCTION)
        .map((a) => a.code.toLowerCase()),
    ])
    const pass2LowerSeeds = new Set<string>([
      ...[...PASS2_AGGREGATE_CODES].map((c) => c.toLowerCase()),
      ...deductionCodes,
    ])

    const dependsOnPass2 = (code: string, visited = new Set<string>()): boolean => {
      const lower = code.toLowerCase()
      if (pass2LowerSeeds.has(lower)) return true
      if (visited.has(lower)) return false
      visited.add(lower)
      const deps = depMap.get(code) ?? []
      return deps.some((dep) => {
        const depLower = dep.toLowerCase()
        if (pass2LowerSeeds.has(depLower)) return true
        const matchingKey = [...depMap.keys()].find((k) => k.toLowerCase() === depLower)
        return matchingKey ? dependsOnPass2(matchingKey, visited) : false
      })
    }

    // Pass 1 nodes: SYSTEM (excluding Pass-2 aggregates) + CONSTANT + Pass-1 INFO + ADDITION
    const pass1Nodes: IFormulaNode[] = []
    for (const [code, value] of Object.entries(input.systemContext)) {
      if (PASS2_AGGREGATE_CODES.has(code)) continue
      pass1Nodes.push({ code, value })
    }

    const pass2Components: IPayrollComponentNodeInput[] = []
    for (const comp of input.components) {
      if (comp.source === COMPONENT_SOURCE.SYSTEM) continue
      const formula = effectiveFormulaByCode.get(comp.code) ?? comp.formula
      if (
        comp.type === COMPONENT_TYPE.DEDUCTION ||
        (comp.type === COMPONENT_TYPE.INFO && dependsOnPass2(comp.code))
      ) {
        pass2Components.push(comp)
      } else {
        pass1Nodes.push({ code: comp.code, formula })
      }
    }

    const pass2Adjustments: IPayrollAdjustmentNodeInput[] = []
    for (const adj of adjustments) {
      const formula = effectiveFormulaByCode.get(adj.code) ?? adj.formula
      if (adj.type === COMPONENT_TYPE.DEDUCTION) {
        pass2Adjustments.push(adj)
      } else {
        pass1Nodes.push({ code: adj.code, formula })
      }
    }

    const pass1Evaluated = this.evaluateGraph(pass1Nodes)

    // Roll up Pass 1 totals from visible ADDITION components + matched ADDITION adjustments
    let totalAdditions = 0
    let totalTaxableIncome = 0
    let totalNonTaxableIncome = 0

    for (const comp of input.components) {
      if (comp.type !== COMPONENT_TYPE.ADDITION || !input.visibleComponentCodes.has(comp.code)) {
        continue
      }
      const val = Math.max(0, round2(pass1Evaluated.get(comp.code)?.value ?? 0))
      totalAdditions = round2(totalAdditions + val)
      if (comp.isTaxable) totalTaxableIncome = round2(totalTaxableIncome + val)
      else totalNonTaxableIncome = round2(totalNonTaxableIncome + val)
    }

    for (const adj of adjustments) {
      if (adj.type !== COMPONENT_TYPE.ADDITION) continue
      const val = Math.max(0, round2(pass1Evaluated.get(adj.code)?.value ?? 0))
      totalAdditions = round2(totalAdditions + val)
      if (adj.isTaxable) totalTaxableIncome = round2(totalTaxableIncome + val)
      else totalNonTaxableIncome = round2(totalNonTaxableIncome + val)
    }

    // Pass 2 nodes: freeze Pass-1 values + inject aggregate system values + Pass-2 formulas
    const pass2Nodes: IFormulaNode[] = []
    for (const [code, evaluated] of pass1Evaluated.entries()) {
      pass2Nodes.push({ code, value: evaluated.value })
    }
    pass2Nodes.push(
      { code: SYSTEM_COMPONENT_CODE.TOTAL_ADDITIONS, value: totalAdditions },
      { code: SYSTEM_COMPONENT_CODE.TOTAL_TAXABLE_INCOME, value: totalTaxableIncome },
      { code: SYSTEM_COMPONENT_CODE.TOTAL_NON_TAXABLE_INCOME, value: totalNonTaxableIncome },
    )

    for (const comp of pass2Components) {
      const formula = effectiveFormulaByCode.get(comp.code) ?? comp.formula
      pass2Nodes.push({ code: comp.code, formula })
    }
    for (const adj of pass2Adjustments) {
      const formula = effectiveFormulaByCode.get(adj.code) ?? adj.formula
      pass2Nodes.push({ code: adj.code, formula })
    }

    const pass2Evaluated = this.evaluateGraph(pass2Nodes)

    // Roll up Pass 2 DEDUCTION totals
    let totalDeductions = 0
    for (const comp of input.components) {
      if (comp.type !== COMPONENT_TYPE.DEDUCTION || !input.visibleComponentCodes.has(comp.code)) {
        continue
      }
      const val = Math.max(0, round2(pass2Evaluated.get(comp.code)?.value ?? 0))
      totalDeductions = round2(totalDeductions + val)
    }
    for (const adj of adjustments) {
      if (adj.type !== COMPONENT_TYPE.DEDUCTION) continue
      const val = Math.max(0, round2(pass2Evaluated.get(adj.code)?.value ?? 0))
      totalDeductions = round2(totalDeductions + val)
    }

    const values = new Map<string, number>()
    for (const [code, evaluated] of pass2Evaluated.entries()) {
      values.set(code, round2(evaluated.value))
    }

    const formulasUsed = new Map<string, string>()
    for (const [code, formula] of effectiveFormulaByCode.entries()) {
      formulasUsed.set(code, formula)
    }

    return {
      values,
      formulasUsed,
      totalAdditions,
      totalTaxableIncome,
      totalNonTaxableIncome,
      totalDeductions,
      netSalary: round2(totalAdditions - totalDeductions),
    }
  }

  validateSingleFormula(
    formula: string,
    sampleContext: Record<string, number>,
    options?: IValidateSingleFormulaOptions,
  ): IFormulaValidationResult {
    try {
      const parsed = this.normalizeFormula(formula)
      const deps = parsed.isLiteralNumber ? [] : this.extractIdentifiers(parsed.normalized)

      if (options?.allowedVariables) {
        const allowedLower = new Set(options.allowedVariables.map((v) => v.toLowerCase()))
        const unknown = deps.find((id) => !allowedLower.has(id.toLowerCase()))
        if (unknown) {
          return {
            valid: false,
            errorCode: "UNKNOWN_IDENTIFIER",
            error: `Unknown variable: ${unknown}`,
          }
        }
      }

      const previewValue = this.evaluateSingle(formula, sampleContext)
      return {
        valid: true,
        previewValue: round2(previewValue),
        dependencies: deps,
      }
    } catch (err: unknown) {
      if (err instanceof FormulaEvaluationError) {
        return { valid: false, errorCode: err.errorCode, error: err.message }
      }
      return {
        valid: false,
        errorCode: "SYNTAX_ERROR",
        error: err instanceof Error ? err.message : String(err),
      }
    }
  }

  validateComponentFormula(
    code: string,
    formula: string,
    allNodes: readonly IFormulaNode[],
  ): IFormulaValidationResult {
    if (code && !this.isValidIdentifier(code)) {
      return {
        valid: false,
        errorCode: "INVALID_CODE",
        error: `Mã thành phần không hợp lệ: ${code}`,
      }
    }

    try {
      const parsed = this.normalizeFormula(formula)
      const deps = parsed.isLiteralNumber ? [] : this.extractIdentifiers(parsed.normalized)

      const knownCodes = new Set(allNodes.map((n) => n.code.toLowerCase()))
      if (code) knownCodes.add(code.toLowerCase())

      const unknown = deps.find((id) => !knownCodes.has(id.toLowerCase()))
      if (unknown) {
        return {
          valid: false,
          errorCode: "UNKNOWN_IDENTIFIER",
          error: `Không tìm thấy mã thành phần: ${unknown}`,
        }
      }

      const targetCode = code || "__preview_component__"
      const mergedNodes: IFormulaNode[] = [
        ...allNodes.filter((n) => n.code.toLowerCase() !== targetCode.toLowerCase()),
        { code: targetCode, formula },
      ]

      const evaluated = this.evaluateGraph(mergedNodes)
      const targetResult = evaluated.get(targetCode)
      return {
        valid: true,
        previewValue: targetResult ? round2(targetResult.value) : 0,
        dependencies: deps,
      }
    } catch (err: unknown) {
      if (err instanceof FormulaEvaluationError) {
        return { valid: false, errorCode: err.errorCode, error: err.message }
      }
      return {
        valid: false,
        errorCode: "SYNTAX_ERROR",
        error: err instanceof Error ? err.message : String(err),
      }
    }
  }

  listSupportedFunctions(): readonly IExcelFunctionMetadata[] {
    return EXCEL_FUNCTION_CATALOG
  }
}

/** Shared singleton instance wired at composition level & util facade. */
export const formulaEngineService = new FormulaEngineService()
