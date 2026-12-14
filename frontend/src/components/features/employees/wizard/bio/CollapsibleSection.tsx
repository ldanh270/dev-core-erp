import type { ReactNode } from "react"

import { ChevronDown, ChevronUp } from "lucide-react"

/** Props accepted by `CollapsibleSection`. */
export interface ICollapsibleSectionProps {
  title: string
  isOpen: boolean
  onToggle: () => void
  children: ReactNode
}

/** Expandable card section header and body used in employee wizard steps. */
export function CollapsibleSection({
  title,
  isOpen,
  onToggle,
  children,
}: ICollapsibleSectionProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-background shadow-none">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between border-b border-border bg-muted/50 px-6 py-4 text-left text-sm font-semibold text-foreground"
      >
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">
            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
          <h2 className="font-semibold text-foreground">{title}</h2>
        </div>
      </button>
      {isOpen && <div className="space-y-6 p-6">{children}</div>}
    </div>
  )
}
