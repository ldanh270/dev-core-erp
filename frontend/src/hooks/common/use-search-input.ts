import {
  type ChangeEvent,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react"

/** Options accepted by `useSearchInput`. */
export interface IUseSearchInputOptions {
  /** Controlled input value synchronized from the parent URL or store state. */
  value?: string
  /** Initial input value used only when running uncontrolled. */
  defaultValue?: string
  /** Debounce delay in milliseconds before invoking `onSearch` after keystrokes. */
  debounceMs?: number
  /** Callback invoked with the trimmed query after debounce, Enter, or manual trigger. */
  onSearch: (value: string) => void
  /** Optional callback invoked immediately when the input is cleared via button or Escape. */
  onClear?: () => void
}

/**
 * Manages local keystroke state, controlled-value synchronization, and debounced search dispatch.
 * Keeps typing responsive at 60fps while preventing redundant searches on parent re-renders.
 *
 * @param options - Controlled value, debounce timing, and search/clear callbacks.
 * @returns Current input value and memoized keyboard/input/button handlers.
 */
export function useSearchInput({
  value: controlledValue,
  defaultValue = "",
  debounceMs = 400,
  onSearch,
  onClear,
}: IUseSearchInputOptions) {
  const isControlled = controlledValue !== undefined
  const [searchTerm, setSearchTerm] = useState(isControlled ? controlledValue : defaultValue)
  const isFirstRender = useRef(true)
  const prevSearchTermRef = useRef(searchTerm)
  const onSearchRef = useRef(onSearch)

  // Keep the latest callback ref so parent re-renders do not re-trigger debounce timers.
  useEffect(() => {
    onSearchRef.current = onSearch
  }, [onSearch])

  // Sync local input state whenever the controlled value changes externally.
  useEffect(() => {
    if (isControlled && controlledValue !== searchTerm) {
      prevSearchTermRef.current = controlledValue
      setSearchTerm(controlledValue)
    }
  }, [controlledValue, isControlled, searchTerm])

  // Debounce search dispatch when the user edits the query locally.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }

    if (prevSearchTermRef.current === searchTerm) {
      return
    }

    prevSearchTermRef.current = searchTerm

    const timer = setTimeout(() => {
      onSearchRef.current(searchTerm.trim())
    }, debounceMs)

    return () => {
      clearTimeout(timer)
    }
  }, [searchTerm, debounceMs])

  const handleChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
  }, [])

  const handleClear = useCallback(() => {
    setSearchTerm("")
    prevSearchTermRef.current = ""
    onSearchRef.current("")
    onClear?.()
  }, [onClear])

  const handleTriggerSearch = useCallback(() => {
    prevSearchTermRef.current = searchTerm
    onSearchRef.current(searchTerm.trim())
  }, [searchTerm])

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault()
        onSearchRef.current(searchTerm.trim())
      } else if (e.key === "Escape") {
        e.preventDefault()
        handleClear()
      }
    },
    [handleClear, searchTerm],
  )

  return {
    searchTerm,
    handleChange,
    handleClear,
    handleKeyDown,
    handleTriggerSearch,
  }
}
