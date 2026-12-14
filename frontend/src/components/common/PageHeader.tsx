import { cn } from "@/lib/utils"

import type { HTMLAttributes, ReactNode } from "react"

export interface IPageHeaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Retained for backwards compatibility; page titles are displayed in `HeaderBreadcrumb`. */
  title?: string
  /** Retained for backwards compatibility. */
  description?: string
  actions?: ReactNode
  /** Retained for backwards compatibility. */
  backHref?: string
  /** Retained for backwards compatibility. */
  fallbackHref?: string
  /** Retained for backwards compatibility. */
  onBack?: () => void
  /** Retained for backwards compatibility. */
  backLabel?: string
  /** Retained for backwards compatibility. */
  backVariant?: "icon" | "pill"
}

/**
 * PageHeader — Slim right-aligned actions bar for pages that still pass standalone `actions`.
 * Omits redundant title/description and standalone back buttons; collapses to `null` when empty.
 */
export function PageHeader({ actions, className, ...props }: IPageHeaderProps) {
  if (!actions) {
    return null
  }

  return (
    <div
      className={cn("flex flex-wrap items-center justify-end gap-3 shrink-0", className)}
      {...props}
    >
      {actions}
    </div>
  )
}
