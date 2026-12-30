import { cn, formatCurrency } from "@/lib/utils"
import type { IFormulaValidationResult } from "@/types/payroll.types"

/** Props contract for `FormulaValidationFeedback`. */
export interface IFormulaValidationFeedbackProps {
  validation: IFormulaValidationResult
}

/**
 * Displays live server-side HyperFormula validation status, sample-employee dry-run preview,
 * and resolved dependency codes below the formula input.
 *
 * @param props - Validation result returned by the backend formula evaluator (`IFormulaValidationFeedbackProps`).
 */
export function FormulaValidationFeedback({ validation }: IFormulaValidationFeedbackProps) {
  return (
    <div
      className={cn(
        "text-xs px-3 py-2 rounded-lg border flex flex-wrap items-center justify-between gap-2",
        validation.valid
          ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-700 dark:text-emerald-400"
          : "bg-destructive/5 border-destructive/20 text-destructive",
      )}
    >
      {validation.valid ? (
        <>
          <span className="font-medium">
            Kết quả thử (NV mẫu):{" "}
            <strong className="font-mono">{formatCurrency(validation.previewValue ?? 0)}</strong>
          </span>
          {validation.dependencies && validation.dependencies.length > 0 && (
            <span className="text-muted-foreground">
              Phụ thuộc:{" "}
              <span className="font-mono text-foreground">
                {validation.dependencies.join(", ")}
              </span>
            </span>
          )}
        </>
      ) : (
        <span className="font-medium">{validation.error}</span>
      )}
    </div>
  )
}
