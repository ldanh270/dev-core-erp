import { FormulaQuickChips } from "@/components/features/payroll/formula-input/FormulaQuickChips"
import { FormulaSuggestionsPopover } from "@/components/features/payroll/formula-input/FormulaSuggestionsPopover"
import { FormulaValidationFeedback } from "@/components/features/payroll/formula-input/FormulaValidationFeedback"
import { Input } from "@/components/ui/input"
import {
  type ICustomFormulaVariable,
  useExcelFormulaInput,
} from "@/hooks/payroll/use-excel-formula-input"
import { cn } from "@/lib/utils"
import type { IFormulaValidationResult } from "@/types/payroll.types"

import { AlertCircle, CheckCircle2, FunctionSquare, Loader2 } from "lucide-react"

export type { ICustomFormulaVariable }

/** Props contract for `ExcelFormulaInput`. */
export interface IExcelFormulaInputProps {
  value: string
  onChange: (nextValue: string) => void
  componentCode?: string
  placeholder?: string
  disabled?: boolean
  showQuickChips?: boolean
  /** When provided, uses these domain variables instead of Payroll SalaryComponents (e.g. LeavePolicy). */
  customVariables?: readonly ICustomFormulaVariable[]
  /** Skips payroll-specific server validation endpoint (useful when caller has its own preview API). */
  disableServerValidation?: boolean
  className?: string
  onValidationChange?: (result: IFormulaValidationResult | null) => void
}

/**
 * Renders an Excel-style formula editor with live HyperFormula IntelliSense autocomplete,
 * server validation feedback, and quick-insert chips. UI only; parsing and validation live in `useExcelFormulaInput`.
 *
 * @param props - Controlled value, variable catalog overrides, and validation callbacks (`IExcelFormulaInputProps`).
 */
export function ExcelFormulaInput({
  value,
  onChange,
  componentCode,
  placeholder = "VD: IF(actualWorkingDays >= 20, ROUND(baseSalary * 0.1, 0), 0)",
  disabled = false,
  showQuickChips = true,
  customVariables,
  disableServerValidation = false,
  className,
  onValidationChange,
}: IExcelFormulaInputProps) {
  const {
    inputRef,
    containerRef,
    hasCatalog,
    isPopupOpen,
    highlightedIndex,
    setHighlightedIndex,
    isValidating,
    validation,
    filteredSuggestions,
    groupedChips,
    insertSuggestion,
    appendChip,
    handleInputChange,
    handleInputClick,
    handleInputFocus,
    handleInputKeyDown,
  } = useExcelFormulaInput({
    value,
    onChange,
    componentCode,
    disabled,
    customVariables,
    disableServerValidation,
    onValidationChange,
  })

  return (
    <div ref={containerRef} className={cn("space-y-2.5", className)}>
      <div className="relative">
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none flex items-center gap-1">
          <FunctionSquare className="size-4 text-primary" />
        </div>
        <Input
          ref={inputRef}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          className="px-10 font-mono text-sm rounded-xl border-border shadow-none h-10 bg-background"
          onChange={handleInputChange}
          onClick={handleInputClick}
          onFocus={handleInputFocus}
          onKeyDown={handleInputKeyDown}
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
          {isValidating && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
          {!isValidating && validation?.valid && (
            <CheckCircle2 className="size-4 text-emerald-500" />
          )}
          {!isValidating && validation && !validation.valid && (
            <AlertCircle className="size-4 text-destructive" />
          )}
        </div>

        {isPopupOpen && !disabled && filteredSuggestions.length > 0 && (
          <FormulaSuggestionsPopover
            suggestions={filteredSuggestions}
            highlightedIndex={highlightedIndex}
            onHoverIndex={setHighlightedIndex}
            onSelect={insertSuggestion}
          />
        )}
      </div>

      {!isValidating && validation && <FormulaValidationFeedback validation={validation} />}

      {showQuickChips && !disabled && (
        <FormulaQuickChips
          customVariables={customVariables}
          hasCatalog={hasCatalog}
          groupedChips={groupedChips}
          onAppendChip={appendChip}
        />
      )}
    </div>
  )
}
