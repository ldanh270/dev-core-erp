import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import type { ISidebarNavGroupView } from "@/hooks/use-sidebar-navigation"
import { cn } from "@/lib/utils"

import { ChevronDown } from "lucide-react"
import { Link } from "react-router-dom"

/** Props accepted by `SidebarNavGroup`. */
export interface ISidebarNavGroupProps {
  group: ISidebarNavGroupView
  onToggle: () => void
  onNavClick?: () => void
}

/**
 * Renders an expanded-mode subsystem entry in the sidebar.
 * Multi-route subsystems always render as a collapsible tree with curved branch connectors
 * (even when permission filtering leaves a single visible item); inherently single-route
 * subsystems (e.g. Chat) render as a direct top-level link.
 *
 * @param props - Subsystem view-model, toggle handler, and link click callback (`ISidebarNavGroupProps`).
 */
export default function SidebarNavGroup({ group, onToggle, onNavClick }: ISidebarNavGroupProps) {
  const Icon = group.icon
  const isHighlighted = group.isActive || group.isOpen
  const directItem = !group.isCollapsible && group.items.length === 1 ? group.items[0] : null

  return directItem ? (
    <Link
      to={directItem.path}
      onClick={onNavClick}
      className={cn(
        "group/nav flex h-10 w-full items-center gap-3 rounded-item px-3 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100",
        group.isActive
          ? "bg-muted font-semibold text-foreground"
          : "font-medium text-foreground/85 hover:bg-muted/60 hover:text-foreground",
      )}
    >
      <Icon
        size={18}
        strokeWidth={group.isActive ? 2 : 1.75}
        className={cn(
          "shrink-0 transition-colors duration-150",
          group.isActive ? "text-primary" : "text-muted-foreground group-hover/nav:text-foreground",
        )}
      />
      <span className="min-w-0 flex-1 truncate">{group.label}</span>
    </Link>
  ) : (
    <Collapsible open={group.isOpen} onOpenChange={onToggle}>
      <CollapsibleTrigger asChild>
        <button
          type="button"
          className={cn(
            "group/nav flex h-10 w-full items-center gap-3 rounded-item px-3 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100",
            isHighlighted
              ? "font-semibold text-foreground hover:bg-muted/60"
              : "font-medium text-foreground/85 hover:bg-muted/60 hover:text-foreground",
          )}
        >
          <Icon
            size={18}
            strokeWidth={isHighlighted ? 2 : 1.75}
            className={cn(
              "shrink-0 transition-colors duration-150",
              isHighlighted
                ? "text-primary"
                : "text-muted-foreground group-hover/nav:text-foreground",
            )}
          />
          <span className="min-w-0 flex-1 truncate text-left">{group.label}</span>
          <ChevronDown
            size={16}
            strokeWidth={1.75}
            className={cn(
              "shrink-0 text-muted-foreground/70 transition-transform duration-200 motion-reduce:transition-none",
              group.isOpen && "rotate-180 text-muted-foreground",
            )}
          />
        </button>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <ul className="mt-1">
          {group.items.map((item, index) => {
            const isLast = index === group.items.length - 1
            return (
              <li key={item.path} className="relative py-0.5 pr-1 pl-9">
                {/* Curved branch elbow connecting the parent spine to this child item */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-[21px] h-1/2 w-3.5 rounded-bl-lg border-b border-l border-border"
                />
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 bottom-0 left-[21px] w-px bg-border"
                  />
                )}
                <Link
                  to={item.path}
                  onClick={onNavClick}
                  aria-current={item.isActive ? "page" : undefined}
                  className={cn(
                    "flex h-9 items-center rounded-item px-3 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100",
                    item.isActive
                      ? "bg-muted font-medium text-foreground"
                      : "font-normal text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                  )}
                >
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  )
}
