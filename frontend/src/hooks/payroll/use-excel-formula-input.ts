import { COMPONENT_SOURCE, COMPONENT_TYPE } from "@/config/entities/payroll.config"
import { useFormulaCatalog } from "@/hooks/payroll/use-salary-components"
import { validatePayrollFormula } from "@/lib/api/payroll.api"
import type { IFormulaCatalog, IFormulaValidationResult } from "@/types/payroll.types"

import {
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"

/** Single autocomplete suggestion entry rendered inside the formula IntelliSense popover. */
export interface IFormulaSuggestionItem {
  kind: "FUNCTION" | "COMPONENT"
  insertText: string
  label: string
  sublabel: string
  description: string
  badge: string
  badgeClass: string
}

/** Custom domain variable descriptor accepted when reusing the formula editor outside payroll. */
export interface ICustomFormulaVariable {
  code: string
  name: string
  description?: string
}

/** Catalog salary component entry returned by the formula metadata endpoint. */
export type FormulaCatalogComponent = IFormulaCatalog["components"][number]

/** Grouped salary component chips displayed for one-click insertion below the formula input. */
export interface IGroupedFormulaChips {
  system: FormulaCatalogComponent[]
  constant: FormulaCatalogComponent[]
  formula: FormulaCatalogComponent[]
}

/** Configuration parameters accepted by `useExcelFormulaInput`. */
export interface IUseExcelFormulaInputParams {
  value: string
  onChange: (nextValue: string) => void
  componentCode?: string
  disabled?: boolean
  customVariables?: readonly ICustomFormulaVariable[]
  disableServerValidation?: boolean
  onValidationChange?: (result: IFormulaValidationResult | null) => void
}

interface ICursorToken {
  token: string
  start: number
  end: number
}

const VALIDATION_DEBOUNCE_MS = 400
const MAX_DEFAULT_SUGGESTIONS = 14
const MAX_FILTERED_SUGGESTIONS = 12

/**
 * Extracts the identifier token immediately preceding the caret for autocomplete filtering.
 *
 * @param text - Full formula string currently in the input.
 * @param cursorPos - Caret offset (0-based character index).
 * @returns Matched identifier text and its `[start, end)` replacement bounds.
 */
function getTokenAtCursor(text: string, cursorPos: number): ICursorToken {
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
 * Resolves the Vietnamese category badge label and semantic badge utility classes for a catalog component.
 *
 * @param component - Catalog component returned by the formula metadata endpoint.
 * @returns Badge text and Tailwind class string reflecting component source/type.
 */
function resolveComponentBadge(component: FormulaCatalogComponent): {
  badge: string
  badgeClass: string
} {
  if (component.source === COMPONENT_SOURCE.SYSTEM) {
    return {
      badge: "Hệ thống",
      badgeClass: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20",
    }
  }
  if (component.source === COMPONENT_SOURCE.CONSTANT) {
    return {
      badge: "Hằng số",
      badgeClass: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
    }
  }
  if (component.type === COMPONENT_TYPE.DEDUCTION) {
    return {
      badge: "Khấu trừ",
      badgeClass: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20",
    }
  }
  if (component.type === COMPONENT_TYPE.INFO) {
    return {
      badge: "Trung gian",
      badgeClass: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20",
    }
  }
  return {
    badge: "Công thức",
    badgeClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
  }
}

/**
 * Encapsulates cursor-aware token parsing, HyperFormula IntelliSense suggestions,
 * keyboard navigation, chip insertion, and debounced server validation for `ExcelFormulaInput`.
 *
 * @param params - Controlled value, change callback, validation mode, and optional variable overrides.
 * @returns Input/container refs, popup state, filtered suggestions, validation result, and event handlers.
 */
export function useExcelFormulaInput({
  value,
  onChange,
  componentCode,
  disabled = false,
  customVariables,
  disableServerValidation = false,
  onValidationChange,
}: IUseExcelFormulaInputParams) {
  const { data: catalog } = useFormulaCatalog()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const [cursorPos, setCursorPos] = useState(0)
  const [isPopupOpen, setIsPopupOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const [isValidating, setIsValidating] = useState(false)
  const [validation, setValidation] = useState<IFormulaValidationResult | null>(null)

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
    }, VALIDATION_DEBOUNCE_MS)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [value, componentCode, disableServerValidation, onValidationChange])

  useEffect(() => {
    const handleClickOutside = (event: globalThis.MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsPopupOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const allSuggestions = useMemo<IFormulaSuggestionItem[]>(() => {
    const fnItems: IFormulaSuggestionItem[] = (catalog?.functions ?? []).map((fn) => ({
      kind: "FUNCTION",
      insertText: `${fn.name}()`,
      label: fn.name,
      sublabel: fn.syntax,
      description: fn.descriptionVi,
      badge: "fx",
      badgeClass: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
    }))

    if (customVariables) {
      const customItems: IFormulaSuggestionItem[] = customVariables.map((v) => ({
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

    const compItems: IFormulaSuggestionItem[] = catalog.components
      .filter((c) => !componentCode || c.code.toLowerCase() !== componentCode.toLowerCase())
      .map((c) => {
        const { badge, badgeClass } = resolveComponentBadge(c)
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
    if (!query) return allSuggestions.slice(0, MAX_DEFAULT_SUGGESTIONS)
    return allSuggestions
      .filter(
        (item) =>
          item.label.toLowerCase().includes(query) || item.sublabel.toLowerCase().includes(query),
      )
      .sort((a, b) => {
        const aStarts = a.label.toLowerCase().startsWith(query) ? 0 : 1
        const bStarts = b.label.toLowerCase().startsWith(query) ? 0 : 1
        return aStarts - bStarts
      })
      .slice(0, MAX_FILTERED_SUGGESTIONS)
  }, [allSuggestions, activeToken.token])

  const insertSuggestion = useCallback(
    (item: IFormulaSuggestionItem) => {
      const { start, end } = activeToken
      const nextValue = `${value.slice(0, start)}${item.insertText}${value.slice(end)}`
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
    },
    [activeToken, onChange, value],
  )

  const appendChip = useCallback(
    (code: string) => {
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
    },
    [onChange, value],
  )

  const groupedChips = useMemo<IGroupedFormulaChips>(() => {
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

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange(event.target.value)
      const pos = event.target.selectionStart ?? event.target.value.length
      setCursorPos(pos)
      setHighlightedIndex(0)
      setIsPopupOpen(true)
    },
    [onChange],
  )

  const handleInputClick = useCallback(
    (event: MouseEvent<HTMLInputElement>) => {
      const pos = event.currentTarget.selectionStart ?? value.length
      setCursorPos(pos)
    },
    [value.length],
  )

  const handleInputFocus = useCallback(() => {
    if (!disabled) setIsPopupOpen(true)
  }, [disabled])

  const handleInputKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (!isPopupOpen || filteredSuggestions.length === 0) return
      if (event.key === "ArrowDown") {
        event.preventDefault()
        setHighlightedIndex((prev) => (prev + 1) % filteredSuggestions.length)
      } else if (event.key === "ArrowUp") {
        event.preventDefault()
        setHighlightedIndex(
          (prev) => (prev - 1 + filteredSuggestions.length) % filteredSuggestions.length,
        )
      } else if (event.key === "Enter" || event.key === "Tab") {
        if (activeToken.token.length > 0) {
          event.preventDefault()
          const chosen = filteredSuggestions.at(highlightedIndex) ?? filteredSuggestions[0]
          if (chosen) insertSuggestion(chosen)
        }
      } else if (event.key === "Escape") {
        setIsPopupOpen(false)
      }
    },
    [
      activeToken.token.length,
      filteredSuggestions,
      highlightedIndex,
      insertSuggestion,
      isPopupOpen,
    ],
  )

  return {
    inputRef,
    containerRef,
    hasCatalog: Boolean(catalog),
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
  }
}
