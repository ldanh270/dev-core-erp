import { cn } from "@/lib/utils"

import type { LucideIcon } from "lucide-react"

export interface ISectionHeaderProps {
  title: string
  description?: React.ReactNode
  icon?: LucideIcon
  iconClassName?: string
  action?: React.ReactNode
  hideDivider?: boolean
  className?: string
}

/**
 * SectionHeader — Card title row with optional icon badge, description, and right-side action slot.
 * Provides consistent `border-b` divider and spacing across all cards and toolbars.
 */
export function SectionHeader({
  title,
  description,
  icon: Icon,
  iconClassName,
  action,
  hideDivider = false,
  className,
}: ISectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3",
        !hideDivider && "mb-4 border-b border-border/40 pb-2.5",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {Icon ? (
          <div
            className={cn("shrink-0 rounded-full bg-primary/10 p-2 text-primary", iconClassName)}
          >
            <Icon className="size-4" />
          </div>
        ) : null}
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold text-foreground">{title}</h3>
          {description ? (
            <div className="mt-0.5 text-xs text-muted-foreground">{description}</div>
          ) : null}
        </div>
      </div>
      {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
    </div>
  )
}
