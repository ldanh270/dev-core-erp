import { cn } from "@/lib/utils"

import type { HTMLAttributes, ReactNode } from "react"

/** Props accepted by `BoardCard`. */
export interface IBoardCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  /** Applies primary border/ring emphasis when the card is currently selected. */
  isActive?: boolean
  /** Reduces opacity and scales slightly while the card is actively dragged. */
  isDragging?: boolean
}

/**
 * Renders a draggable/selectable card surface inside a `BoardColumn`.
 *
 * @param props - Card content, active/dragging visual states, and div attributes (`IBoardCardProps`).
 */
export function BoardCard({
  children,
  isActive,
  isDragging,
  className,
  ...props
}: IBoardCardProps) {
  return (
    <div
      className={cn(
        "group cursor-pointer rounded-xl border border-border/60 bg-card p-3 shadow-xs transition-all duration-200",
        "hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md",
        isActive && "border-primary ring-1 ring-primary/30",
        isDragging && "opacity-50 shadow-lg scale-[0.98]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
