import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { ISidebarNavGroupView } from "@/hooks/use-sidebar-navigation"
import { cn } from "@/lib/utils"

import { Link } from "react-router-dom"

/** Props accepted by `SidebarCollapsedNavGroup`. */
export interface ISidebarCollapsedNavGroupProps {
  group: ISidebarNavGroupView
  onNavClick?: () => void
}

/**
 * Renders a subsystem icon button for collapsed/tablet sidebar mode.
 * Inherently single-route groups navigate directly with a tooltip; multi-route groups open
 * a right-side flyout menu even when permission filtering leaves a single visible item.
 *
 * @param props - Subsystem view-model and navigation click callback (`ISidebarCollapsedNavGroupProps`).
 */
export default function SidebarCollapsedNavGroup({
  group,
  onNavClick,
}: ISidebarCollapsedNavGroupProps) {
  const Icon = group.icon
  const triggerClassName = cn(
    "mx-auto flex h-10 w-10 items-center justify-center rounded-item transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
    group.isActive
      ? "bg-primary/10 text-primary"
      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
  )

  const directItem = !group.isCollapsible && group.items.length === 1 ? group.items[0] : null

  return directItem ? (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          to={directItem.path}
          onClick={onNavClick}
          aria-label={group.label}
          className={triggerClassName}
        >
          <Icon size={18} strokeWidth={group.isActive ? 2 : 1.75} className="shrink-0" />
        </Link>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={8}>
        {group.label}
      </TooltipContent>
    </Tooltip>
  ) : (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label={group.label} className={triggerClassName}>
              <Icon size={18} strokeWidth={group.isActive ? 2 : 1.75} className="shrink-0" />
            </button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent side="right" sideOffset={8}>
          {group.label}
        </TooltipContent>
      </Tooltip>

      <DropdownMenuContent side="right" align="start" sideOffset={10} className="min-w-52">
        <DropdownMenuLabel className="px-3 py-1.5 text-xs font-semibold text-muted-foreground">
          {group.label}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {group.items.map((item) => (
          <DropdownMenuItem
            key={item.path}
            asChild
            className={cn(
              "cursor-pointer",
              item.isActive && "bg-muted font-medium text-foreground",
            )}
          >
            <Link to={item.path} onClick={onNavClick} className="w-full">
              <span className="truncate">{item.label}</span>
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
