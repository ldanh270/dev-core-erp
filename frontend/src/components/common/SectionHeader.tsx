import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"

/** Declarative navigation link rendered on the trailing side of `SectionHeader`. */
export interface ISectionHeaderLinkAction {
  label: string
  to: string
}

export interface ISectionHeaderProps {
  title: string
  /** Optional item count rendered as a muted pill beside the title. */
  count?: number | string
  /** Plain-text subtitle rendered beneath the title. */
  description?: string
  /** Declarative navigation link rendered as a compact trailing action. */
  actionLink?: ISectionHeaderLinkAction
  /** Custom trailing control slot for interactive widgets (e.g. date picker, live clock). Prefer `actionLink` for links. */
  action?: ReactNode
  hideDivider?: boolean
  className?: string
}

/**
 * SectionHeader — Unified compact card/section title row used across the app.
 * Enforces consistent typography, count pill, trailing link style, height, and `border-b` divider.
 */
export function SectionHeader({
  title,
  count,
  description,
  actionLink,
  action,
  hideDivider = false,
  className,
}: ISectionHeaderProps) {
  const hasTrailing = Boolean(actionLink || action)

  return (
    <div
      className={cn(
        "flex min-h-7 items-center justify-between gap-3",
        !hideDivider && "mb-4 border-b border-border/70 pb-2.5",
        className,
      )}
    >
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="truncate text-sm font-bold text-foreground">{title}</h3>
          {count !== undefined ? (
            <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full border border-border bg-muted px-2 text-xs leading-none font-semibold text-muted-foreground tabular-nums">
              {count}
            </span>
          ) : null}
        </div>
        {description ? <p className="mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
      </div>

      {hasTrailing ? (
        <div className="flex shrink-0 items-center gap-2">
          {actionLink ? (
            <Link
              to={actionLink.to}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
            >
              <span>{actionLink.label}</span>
              <ArrowRight className="size-3.5" />
            </Link>
          ) : null}
          {action}
        </div>
      ) : null}
    </div>
  )
}
