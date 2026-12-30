import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useSearchInput } from "@/hooks/common/use-search-input"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"

import { Search, X } from "lucide-react"

/** Props accepted by `SearchInput`. */
export interface ISearchInputProps {
  /** Controlled search query synced from URL or parent state. */
  value?: string
  /** Initial uncontrolled search query when `value` is omitted. */
  defaultValue?: string
  /** Optional input placeholder overriding the default localized search hint. */
  placeholder?: string
  /** Debounce delay in milliseconds before firing `onSearch` after keystrokes. */
  debounceMs?: number
  /** Callback invoked with the trimmed search term after debounce, Enter, or trigger click. */
  onSearch: (value: string) => void
  /** Optional callback invoked when the input is cleared via button or Escape. */
  onClear?: () => void
  className?: string
  disabled?: boolean
  autoFocus?: boolean
  ariaLabel?: string
}

/**
 * Renders the standardized pill search input with instant clear and trigger controls.
 * UI only; debounce scheduling and keystroke state live in `useSearchInput`.
 *
 * @param props - Search value, debounce settings, and search/clear callbacks (`ISearchInputProps`).
 */
export function SearchInput({
  value: controlledValue,
  defaultValue = "",
  placeholder,
  debounceMs = 400,
  onSearch,
  onClear,
  className,
  disabled = false,
  autoFocus = false,
  ariaLabel,
}: ISearchInputProps) {
  const { t } = useLocale()
  const { searchTerm, handleChange, handleClear, handleKeyDown, handleTriggerSearch } =
    useSearchInput({
      value: controlledValue,
      defaultValue,
      debounceMs,
      onSearch,
      onClear,
    })

  return (
    <div className={cn("relative flex items-center min-w-50", className)}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={handleTriggerSearch}
        disabled={disabled}
        aria-label={t("search.triggerAriaLabel")}
        className="absolute left-1 p-1.5 aspect-square rounded-full text-muted-foreground hover:text-foreground"
      >
        <Search className="size-4" />
      </Button>

      <Input
        type="text"
        value={searchTerm}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        autoFocus={autoFocus}
        placeholder={placeholder ?? t("search.placeholder")}
        aria-label={ariaLabel ?? t("search.ariaLabel")}
        disabled={disabled}
        className="bg-background border-border/80 pl-10 pr-9 text-foreground placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-primary shadow-none"
      />

      {searchTerm && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={handleClear}
          disabled={disabled}
          aria-label={t("search.clearAriaLabel")}
          className="absolute right-1 p-1.5 aspect-square rounded-full text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </Button>
      )}
    </div>
  )
}
