import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

export interface ISplitLayoutProps {
  left: ReactNode
  right: ReactNode
  ratio?: "equal" | "wide-left" | "wide-right"
  gapClassName?: string
  className?: string
}

/**
 * SplitLayout — Standardized dual-pane layout primitive.
 * Enforces strict CSS Grid track sizing (`grid-rows-1`), flexbox constraints,
 * and internal overflow boundaries to guarantee viewport-locked behavior without page jitter.
 */
export function SplitLayout({
  left,
  right,
  ratio = "equal",
  gapClassName = "gap-section",
  className,
}: ISplitLayoutProps) {
  let gridColsClass = "grid-cols-1 lg:grid-cols-2"
  if (ratio === "wide-left") {
    gridColsClass =
      "grid-cols-1 lg:grid-cols-12 [&>*:first-child]:lg:col-span-7 [&>*:last-child]:lg:col-span-5"
  } else if (ratio === "wide-right") {
    gridColsClass =
      "grid-cols-1 lg:grid-cols-12 [&>*:first-child]:lg:col-span-5 [&>*:last-child]:lg:col-span-7"
  }

  return (
    <div
      className={cn(
        "grid grid-rows-1 flex-1 min-h-0 overflow-hidden",
        gridColsClass,
        gapClassName,
        className,
      )}
    >
      <div className="flex flex-col min-w-0 h-full overflow-hidden">{left}</div>
      <div className="flex flex-col min-w-0 h-full overflow-hidden">{right}</div>
    </div>
  )
}
