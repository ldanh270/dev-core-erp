import { cn } from "@/lib/utils"

import type { HTMLAttributes } from "react"

/** Props accepted by `BoardContainer`. */
export interface IBoardContainerProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

/**
 * Renders a horizontally scrollable flex track for laying out `BoardColumn` elements side by side.
 *
 * @param props - Column children and native container div attributes (`IBoardContainerProps`).
 */
export function BoardContainer({ children, className, ...props }: IBoardContainerProps) {
  return (
    <div
      className={cn("flex w-full items-start gap-3.5 overflow-x-auto pb-4 pt-1", className)}
      {...props}
    >
      {children}
    </div>
  )
}
