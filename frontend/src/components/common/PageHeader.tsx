import { BackButton } from "@/components/common/BackButton"
import { cn } from "@/lib/utils"

import type { HTMLAttributes, ReactNode } from "react"

export interface IPageHeaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Retained for backwards compatibility; page titles are displayed in the top `HeaderBreadcrumb`. */
  title?: string
  /** Retained for backwards compatibility. */
  description?: string
  actions?: ReactNode
  backHref?: string
  fallbackHref?: string
  onBack?: () => void
  backLabel?: string
  backVariant?: "icon" | "pill"
}

/**
 * PageHeader — Slim action/back-navigation bar for pages.
 * Omits redundant `<h1>`/`description` headings (already shown by `HeaderBreadcrumb`)
 * and collapses completely when neither a back button nor action controls are provided.
 */
export function PageHeader({
  actions,
  backHref,
  fallbackHref,
  onBack,
  backLabel,
  backVariant = "icon",
  className,
  ...props
}: IPageHeaderProps) {
  const showBackButton = Boolean(backHref || fallbackHref || onBack)

  if (!showBackButton && !actions) {
    return null
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-4 shrink-0",
        showBackButton ? "justify-between" : "justify-end",
        className,
      )}
      {...props}
    >
      {showBackButton && (
        <div className="flex items-center">
          <BackButton
            backHref={backHref}
            fallbackHref={fallbackHref}
            onBack={onBack}
            label={backLabel}
            variant={backVariant}
          />
        </div>
      )}

      {actions && <div className="flex items-center gap-3 shrink-0">{actions}</div>}
    </div>
  )
}
