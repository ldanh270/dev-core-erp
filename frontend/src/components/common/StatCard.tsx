import { IconBox } from "@/components/common/IconBox"
import { PageCard } from "@/components/common/PageCard"
import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

import { ChevronRight, type LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"

export interface IStatCardProps {
  label: string
  value: ReactNode
  description?: ReactNode
  icon: LucideIcon
  /** Tailwind classes for the `IconBox` background and icon color. */
  iconClassName?: string
  valueClassName?: string
  /** `"default"` renders a stacked KPI card; `"inline"` renders a compact horizontal row. */
  variant?: "default" | "inline"
  /** Optional navigation destination; wraps the main content in `<Link>`. */
  to?: string
  /** Optional click handler for drill-down cards. */
  onClick?: () => void
  /** Optional right-aligned action rendered inside the card footer row. */
  footerAction?: ReactNode
  /** Overrides trailing chevron visibility (defaults to true when `to` or `onClick` is set). */
  showChevron?: boolean
  /** Removes outer `PageCard` border/shadow when embedded inside a divided strip container. */
  frameless?: boolean
  className?: string
}

/**
 * StatCard — Shared KPI / metric card primitive for dashboards and summary strips.
 * Enforces consistent icon sizing, typography, hover state, chevron affordance, and footer layout.
 */
export function StatCard({
  label,
  value,
  description,
  icon,
  iconClassName = "bg-primary/10 text-primary",
  valueClassName,
  variant = "default",
  to,
  onClick,
  footerAction,
  showChevron,
  frameless = false,
  className,
}: IStatCardProps) {
  const isInteractive = Boolean(to || onClick)
  const shouldShowChevron = showChevron ?? isInteractive

  const content =
    variant === "inline" ? (
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <IconBox icon={icon} colorClass={iconClassName} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="truncate text-xs font-medium text-muted-foreground">{label}</span>
            <span
              className={cn(
                "shrink-0 text-sm font-bold text-foreground tabular-nums",
                valueClassName,
              )}
            >
              {value}
            </span>
          </div>
          {description ? (
            <div className="mt-0.5 truncate text-[11px] text-muted-foreground">{description}</div>
          ) : null}
        </div>
        {shouldShowChevron ? (
          <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
        ) : null}
      </div>
    ) : (
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <IconBox icon={icon} colorClass={iconClassName} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
            <p
              className={cn(
                "mt-0.5 text-xl font-bold tracking-tight text-foreground tabular-nums",
                valueClassName,
              )}
            >
              {value}
            </p>
          </div>
        </div>
        {shouldShowChevron ? (
          <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
        ) : null}
      </div>
    )

  const body = to ? (
    <Link to={to} className="flex min-w-0 flex-1 items-center">
      {content}
    </Link>
  ) : (
    content
  )

  const footer =
    variant === "default" && (description || footerAction) ? (
      <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-2.5">
        {description ? (
          to ? (
            <Link
              to={to}
              className="min-w-0 truncate text-xs text-muted-foreground transition-colors group-hover:text-foreground"
            >
              {description}
            </Link>
          ) : (
            <div className="min-w-0 truncate text-xs text-muted-foreground">{description}</div>
          )
        ) : (
          <span />
        )}
        {footerAction ? <div className="shrink-0">{footerAction}</div> : null}
      </div>
    ) : null

  if (frameless) {
    return (
      <div
        onClick={onClick}
        className={cn(
          "group flex items-center justify-between gap-2 px-4 py-3 transition-colors hover:bg-muted/30",
          onClick && "cursor-pointer",
          className,
        )}
      >
        {body}
        {footerAction ? <div className="shrink-0">{footerAction}</div> : null}
      </div>
    )
  }

  return (
    <PageCard
      padding="sm"
      onClick={onClick}
      className={cn(
        "group flex flex-col transition-colors",
        variant === "default" && "justify-between gap-3",
        isInteractive && "cursor-pointer hover:border-primary/40 hover:bg-muted/20",
        className,
      )}
    >
      {body}
      {footer}
    </PageCard>
  )
}
