import { PageCard } from "@/components/common"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { cn } from "@/lib/utils"

import { type ReactNode, useState } from "react"

import { ChevronUp } from "lucide-react"

/** Props accepted by `OverviewCollapsibleCard`. */
export interface IOverviewCollapsibleCardProps {
  title: ReactNode
  icon?: ReactNode
  headerExtra?: ReactNode
  defaultOpen?: boolean
  className?: string
  contentClassName?: string
  children: ReactNode
}

/**
 * Shared collapsible card wrapper used across all Overview Dashboard widgets
 * so header chrome, borders, spacing, and collapse behavior remain consistent (DRY).
 */
export function OverviewCollapsibleCard({
  title,
  icon,
  headerExtra,
  defaultOpen = true,
  className,
  contentClassName,
  children,
}: IOverviewCollapsibleCardProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <PageCard padding="sm" className={cn("shadow-xs", className)}>
      <Collapsible open={open} onOpenChange={setOpen}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-foreground">
            {icon ? <span className="shrink-0 text-primary">{icon}</span> : null}
            <span className="truncate">{title}</span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {headerExtra}
            <CollapsibleTrigger asChild>
              <button
                type="button"
                aria-label={open ? "Collapse section" : "Expand section"}
                className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <ChevronUp
                  className={cn("size-4 transition-transform duration-200", !open && "rotate-180")}
                />
              </button>
            </CollapsibleTrigger>
          </div>
        </div>

        <CollapsibleContent className={cn("pt-3", contentClassName)}>{children}</CollapsibleContent>
      </Collapsible>
    </PageCard>
  )
}
