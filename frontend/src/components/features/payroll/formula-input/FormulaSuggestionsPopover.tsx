import { Badge } from "@/components/ui/badge"
import type { IFormulaSuggestionItem } from "@/hooks/payroll/use-excel-formula-input"
import { cn } from "@/lib/utils"

import { Sparkles } from "lucide-react"

/** Props contract for `FormulaSuggestionsPopover`. */
export interface IFormulaSuggestionsPopoverProps {
  suggestions: IFormulaSuggestionItem[]
  highlightedIndex: number
  onHoverIndex: (index: number) => void
  onSelect: (item: IFormulaSuggestionItem) => void
}

/**
 * Renders the keyboard-navigable IntelliSense autocomplete dropdown for Excel functions
 * and salary component identifiers.
 *
 * @param props - Filtered suggestion entries, active highlight index, and selection handlers (`IFormulaSuggestionsPopoverProps`).
 */
export function FormulaSuggestionsPopover({
  suggestions,
  highlightedIndex,
  onHoverIndex,
  onSelect,
}: IFormulaSuggestionsPopoverProps) {
  return (
    <div className="absolute z-50 inset-x-0 mt-1.5 rounded-xl border border-border bg-popover shadow-lg overflow-hidden">
      <div className="px-3 py-1.5 bg-muted/50 border-b border-border flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1 font-medium">
          <Sparkles className="size-3 text-primary" /> Gợi ý hàm Excel & Thành phần lương
        </span>
        <span>↑↓ di chuyển · Tab/Enter chèn · Esc đóng</span>
      </div>
      <div className="max-h-64 overflow-y-auto divide-y divide-border/50">
        {suggestions.map((item, idx) => (
          <button
            key={`${item.kind}-${item.label}`}
            type="button"
            onMouseDown={(event) => {
              event.preventDefault()
              onSelect(item)
            }}
            onMouseEnter={() => onHoverIndex(idx)}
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
                <span className="text-xs text-muted-foreground truncate">{item.sublabel}</span>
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
  )
}
