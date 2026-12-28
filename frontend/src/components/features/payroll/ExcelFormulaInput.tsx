import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { COMPONENT_SOURCE, COMPONENT_TYPE } from "@/config/entities/payroll.config"
import { useFormulaCatalog } from "@/hooks/payroll/use-salary-components"
import { validatePayrollFormula } from "@/lib/api/payroll.api"
import { cn, formatCurrency } from "@/lib/utils"
import type { IFormulaValidationResult } from "@/types/payroll.types"

import { useEffect, useMemo, useRef, useState } from "react"

import { AlertCircle, CheckCircle2, FunctionSquare, Loader2, Sparkles } from "lucide-react"

interface ISuggestionItem {
  kind: "FUNCTION" | "COMPONENT"
  insertText: string
  label: string
  sublabel: string
  description: string
  badge: string
  badgeClass: string
}

export interface ICustomFormulaVariable {
  code: string
  name: string
  description?: string
}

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

function getTokenAtCursor(text: string, cursorPos: number): { token: string; start: number; end: number } {
  const before = text.slice(0, cursorPos)
  const match = before.match(/[a-zA-Z_][a-zA-Z0-9_]*$/)
  if (!match) return { token: "", start: cursorPos, end: cursorPos }
  return {
    token: match[0],
    start: cursorPos - match[0].length,
    end: cursorPos,
  }
}

/**
 * Excel-like formula input with live HyperFormula IntelliSense autocomplete
 * (Excel functions + active SalaryComponents) and debounced server validation + preview.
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
  const { data: catalog } = useFormulaCatalog()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const [cursorPos, setCursorPos] = useState(0)
  const [isPopupOpen, setIsPopupOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const [isValidating, setIsValidating] = useState(false)
  const [validation, setValidation] = useState<IFormulaValidationResult | null>(null)

  // Debounced server-side HyperFormula validation & dry-run preview
  useEffect(() => {
    if (disableServerValidation) {
      setValidation(null)
      setIsValidating(false)
      return
    }
    const trimmed = value.trim()
    if (!trimmed) {
      setValidation(null)
      setIsValidating(false)
      onValidationChange?.(null)
      return
    }

    let cancelled = false
    setIsValidating(true)
    const timer = setTimeout(async () => {
      const res = await validatePayrollFormula({
        formula: trimmed,
        code: componentCode?.trim() || undefined,
      })
      if (cancelled) return
      setValidation(res)
      setIsValidating(false)
      onValidationChange?.(res)
    }, 400)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [value, componentCode, disableServerValidation, onValidationChange])

  // Close autocomplete popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsPopupOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const allSuggestions = useMemo<ISuggestionItem[]>(() => {
    const fnItems: ISuggestionItem[] = (catalog?.functions ?? []).map((fn) => ({
      kind: "FUNCTION",
      insertText: `${fn.name}()`,
      label: fn.name,
      sublabel: fn.syntax,
      description: fn.descriptionVi,
      badge: "fx",
      badgeClass: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
    }))

    if (customVariables) {
      const customItems: ISuggestionItem[] = customVariables.map((v) => ({
        kind: "COMPONENT",
        insertText: v.code,
        label: v.code,
        sublabel: v.name,
        description: v.description || v.name,
        badge: "Biến",
        badgeClass: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20",
      }))
      return [...fnItems, ...customItems]
    }

    if (!catalog) return []

    const compItems: ISuggestionItem[] = catalog.components
      .filter((c) => !componentCode || c.code.toLowerCase() !== componentCode.toLowerCase())
      .map((c) => {
        let badge = "Công thức"
        let badgeClass = "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
        if (c.source === COMPONENT_SOURCE.SYSTEM) {
          badge = "Hệ thống"
          badgeClass = "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20"
        } else if (c.source === COMPONENT_SOURCE.CONSTANT) {
          badge = "Hằng số"
          badgeClass = "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20"
        } else if (c.type === COMPONENT_TYPE.DEDUCTION) {
          badge = "Khấu trừ"
          badgeClass = "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20"
        } else if (c.type === COMPONENT_TYPE.INFO) {
          badge = "Trung gian"
          badgeClass = "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20"
        }

        return {
          kind: "COMPONENT",
          insertText: c.code,
          label: c.code,
          sublabel: c.name,
          description: c.description || `Giá trị/Công thức: ${c.formula}`,
          badge,
          badgeClass,
        }
      })

    return [...fnItems, ...compItems]
  }, [catalog, componentCode, customVariables])

  const activeToken = useMemo(() => getTokenAtCursor(value, cursorPos), [value, cursorPos])

  const filteredSuggestions = useMemo(() => {
    const query = activeToken.token.toLowerCase()
    if (!query) return allSuggestions.slice(0, 14)
    return allSuggestions
      .filter(
        (item) =>
          item.label.toLowerCase().includes(query) ||
          item.sublabel.toLowerCase().includes(query),
      )
      .sort((a, b) => {
        const aStarts = a.label.toLowerCase().startsWith(query) ? 0 : 1
        const bStarts = b.label.toLowerCase().startsWith(query) ? 0 : 1
        return aStarts - bStarts
      })
      .slice(0, 12)
  }, [allSuggestions, activeToken.token])

  const insertSuggestion = (item: ISuggestionItem) => {
    const { start, end } = activeToken
    const before = value.slice(0, start)
    const after = value.slice(end)
    const nextValue = `${before}${item.insertText}${after}`
    onChange(nextValue)
    setIsPopupOpen(false)

    // Place caret inside parentheses for functions, or after identifier for components
    const nextCaret =
      item.kind === "FUNCTION"
        ? start + item.insertText.length - 1
        : start + item.insertText.length

    requestAnimationFrame(() => {
      if (inputRef.current) {
        inputRef.current.focus()
        inputRef.current.setSelectionRange(nextCaret, nextCaret)
        setCursorPos(nextCaret)
      }
    })
  }

  const appendChip = (code: string) => {
    const separator = value && !/[\s(,+\-*/]$/.test(value) ? " " : ""
    const next = `${value}${separator}${code}`
    onChange(next)
    requestAnimationFrame(() => {
      if (inputRef.current) {
        inputRef.current.focus()
        inputRef.current.setSelectionRange(next.length, next.length)
        setCursorPos(next.length)
      }
    })
  }

  const groupedChips = useMemo(() => {
    if (!catalog) return { system: [], constant: [], formula: [] }
    const filtered = catalog.components.filter(
      (c) => !componentCode || c.code.toLowerCase() !== componentCode.toLowerCase(),
    )
    return {
      system: filtered.filter((c) => c.source === COMPONENT_SOURCE.SYSTEM),
      constant: filtered.filter((c) => c.source === COMPONENT_SOURCE.CONSTANT),
      formula: filtered.filter((c) => c.source === COMPONENT_SOURCE.FORMULA),
    }
  }, [catalog, componentCode])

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
          onChange={(e) => {
            onChange(e.target.value)
            const pos = e.target.selectionStart ?? e.target.value.length
            setCursorPos(pos)
            setHighlightedIndex(0)
            setIsPopupOpen(true)
          }}
          onClick={(e) => {
            const pos = (e.target as HTMLInputElement).selectionStart ?? value.length
            setCursorPos(pos)
          }}
          onFocus={() => {
            if (!disabled) setIsPopupOpen(true)
          }}
          onKeyDown={(e) => {
            if (!isPopupOpen || filteredSuggestions.length === 0) return
            if (e.key === "ArrowDown") {
              e.preventDefault()
              setHighlightedIndex((prev) => (prev + 1) % filteredSuggestions.length)
            } else if (e.key === "ArrowUp") {
              e.preventDefault()
              setHighlightedIndex(
                (prev) => (prev - 1 + filteredSuggestions.length) % filteredSuggestions.length,
              )
            } else if (e.key === "Enter" || e.key === "Tab") {
              if (activeToken.token.length > 0) {
                e.preventDefault()
                const chosen = filteredSuggestions.at(highlightedIndex) ?? filteredSuggestions[0]
                if (chosen) insertSuggestion(chosen)
              }
            } else if (e.key === "Escape") {
              setIsPopupOpen(false)
            }
          }}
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

        {/* Excel IntelliSense Autocomplete Popover */}
        {isPopupOpen && !disabled && filteredSuggestions.length > 0 && (
          <div className="absolute z-50 inset-x-0 mt-1.5 rounded-xl border border-border bg-popover shadow-lg overflow-hidden">
            <div className="px-3 py-1.5 bg-muted/50 border-b border-border flex items-center justify-between text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1 font-medium">
                <Sparkles className="size-3 text-primary" /> Gợi ý hàm Excel & Thành phần lương
              </span>
              <span>↑↓ di chuyển · Tab/Enter chèn · Esc đóng</span>
            </div>
            <div className="max-h-64 overflow-y-auto divide-y divide-border/50">
              {filteredSuggestions.map((item, idx) => (
                <button
                  key={`${item.kind}-${item.label}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    insertSuggestion(item)
                  }}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={cn(
                    "w-full text-left px-3 py-2 flex items-start justify-between gap-3 transition-colors cursor-pointer",
                    idx === highlightedIndex ? "bg-accent" : "hover:bg-muted/50",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-foreground">
                        {item.label}
                      </span>
                      <span className="text-xs text-muted-foreground truncate">
                        {item.sublabel}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                      {item.description}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn("text-[10px] shrink-0 font-medium", item.badgeClass)}
                  >
                    {item.badge}
                  </Badge>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Live validation & preview feedback bar */}
      {!isValidating && validation && (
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
                <strong className="font-mono">
                  {formatCurrency(validation.previewValue ?? 0)}
                </strong>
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
      )}

      {/* Quick-insert component chips */}
      {showQuickChips && !disabled && customVariables && customVariables.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {customVariables.map((v) => (
            <button
              key={v.code}
              type="button"
              onClick={() => appendChip(v.code)}
              title={v.description || v.name}
              className="px-2 py-0.5 rounded-full border border-sky-500/20 bg-sky-500/5 hover:bg-sky-500/15 text-sky-700 dark:text-sky-300 text-[11px] font-mono cursor-pointer transition-colors"
            >
              {v.code}
            </button>
          ))}
        </div>
      )}

      {showQuickChips && !disabled && !customVariables && catalog && (
        <div className="space-y-2.5 pt-1">
          {groupedChips.system.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Thành phần hệ thống (Mặc định)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {groupedChips.system.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => appendChip(c.code)}
                    title={c.name}
                    className="px-2 py-0.5 rounded-full border border-sky-500/20 bg-sky-500/5 hover:bg-sky-500/15 text-sky-700 dark:text-sky-300 text-[11px] font-mono cursor-pointer transition-colors"
                  >
                    {c.code}
                  </button>
                ))}
              </div>
            </div>
          )}

          {groupedChips.constant.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Thành phần hằng số
              </div>
              <div className="flex flex-wrap gap-1.5">
                {groupedChips.constant.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => appendChip(c.code)}
                    title={`${c.name} = ${c.formula}`}
                    className="px-2 py-0.5 rounded-full border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-mono cursor-pointer transition-colors"
                  >
                    {c.code}
                  </button>
                ))}
              </div>
            </div>
          )}

          {groupedChips.formula.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Thành phần công thức khác (Gọi chéo làm biến)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {groupedChips.formula.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => appendChip(c.code)}
                    title={`${c.name} = ${c.formula}`}
                    className="px-2 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-mono cursor-pointer transition-colors"
                  >
                    {c.code}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
