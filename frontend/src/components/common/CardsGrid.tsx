import { EmptyState } from "@/components/common/EmptyState"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

import type { CSSProperties, ReactNode } from "react"

import type { LucideIcon } from "lucide-react"

export interface ICardsGridProps<T> {
  items: T[]
  renderItem: (item: T, index: number) => ReactNode
  keyExtractor?: (item: T, index: number) => string | number
  isLoading?: boolean
  loadingCount?: number
  minItemWidth?: number
  maxHeight?: string
  gapClassName?: string
  /** Optional Tailwind grid-cols class override (disables auto-fill inline style). */
  gridColsClassName?: string
  emptyState?: {
    icon?: LucideIcon
    title: string
    description?: string
    action?: ReactNode
  }
  className?: string
}

/**
 * CardsGrid — Universal responsive grid primitive for card layouts.
 * Automatically computes CSS Grid auto-fill columns based on tokenized minItemWidth,
 * provides built-in Skeleton loading and context-aware EmptyState.
 */
export function CardsGrid<T>({
  items,
  renderItem,
  keyExtractor,
  isLoading = false,
  loadingCount = 4,
  minItemWidth = 280,
  maxHeight,
  gapClassName = "gap-section",
  gridColsClassName,
  emptyState,
  className,
}: ICardsGridProps<T>) {
  const gridStyle: CSSProperties = {
    ...(gridColsClassName
      ? {}
      : { gridTemplateColumns: `repeat(auto-fill, minmax(${minItemWidth}px, 1fr))` }),
    ...(maxHeight ? { maxHeight } : {}),
  }

  return isLoading ? (
    <div className={cn("grid", gridColsClassName, gapClassName, className)} style={gridStyle}>
      {Array.from({ length: loadingCount }).map((_, idx) => (
        <Skeleton key={`skeleton-${idx}`} className="h-44 w-full rounded-card" />
      ))}
    </div>
  ) : items.length === 0 && emptyState ? (
    <div className="flex flex-col items-center justify-center py-10 text-center bg-card rounded-card border border-border">
      <EmptyState
        icon={emptyState.icon}
        title={emptyState.title}
        description={emptyState.description}
        action={emptyState.action}
      />
    </div>
  ) : (
    <div
      className={cn(
        "grid",
        gridColsClassName,
        gapClassName,
        maxHeight && "overflow-y-auto p-1 -m-1",
        className,
      )}
      style={gridStyle}
    >
      {items.map((item, idx) => {
        const key = keyExtractor ? keyExtractor(item, idx) : idx
        return (
          <div key={key} className="min-w-0">
            {renderItem(item, idx)}
          </div>
        )
      })}
    </div>
  )
}
