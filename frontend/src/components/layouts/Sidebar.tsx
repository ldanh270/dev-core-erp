import SidebarBrandHeader from "@/components/layouts/SidebarBrandHeader"
import SidebarCollapsedNavGroup from "@/components/layouts/SidebarCollapsedNavGroup"
import SidebarNavGroup from "@/components/layouts/SidebarNavGroup"
import UserMenu from "@/components/layouts/UserMenu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useSidebarNavigation } from "@/hooks/use-sidebar-navigation"
import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

/** Props accepted by `Sidebar`. */
export interface ISidebarProps {
  className?: string
  isMobile?: boolean
  onNavClick?: () => void
  /** Optional trailing control rendered inside the sidebar header (e.g. mobile drawer close button). */
  headerTrailing?: ReactNode
}

/**
 * Renders the application navigation sidebar with brand header, collapsible tree-style
 * subsystem groups, and footer user menu. UI only; filtering and expansion state live in
 * `useSidebarNavigation`.
 *
 * @param props - Responsive layout overrides and link-click callback (`ISidebarProps`).
 */
export default function Sidebar({
  className,
  isMobile = false,
  onNavClick,
  headerTrailing,
}: ISidebarProps = {}) {
  const { groups, effectiveCollapsed, toggleGroup } = useSidebarNavigation({ isMobile })

  return (
    <aside
      className={cn(
        "relative flex flex-col border-r border-border bg-background text-foreground transition-[width] duration-300 motion-reduce:transition-none",
        isMobile
          ? "w-full"
          : effectiveCollapsed
            ? "w-[var(--sidebar-width-collapsed)]"
            : "w-[var(--sidebar-width)]",
        className,
      )}
    >
      {/* Sidebar Header */}
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border px-3">
        <SidebarBrandHeader collapsed={effectiveCollapsed} />
        {headerTrailing && <div className="shrink-0">{headerTrailing}</div>}
      </div>

      {/* Sidebar Navigation */}
      <ScrollArea className="min-h-0 flex-1">
        <nav aria-label="Main navigation" className="space-y-1.5 px-3 py-5">
          {groups.map((group) =>
            effectiveCollapsed ? (
              <SidebarCollapsedNavGroup key={group.id} group={group} onNavClick={onNavClick} />
            ) : (
              <SidebarNavGroup
                key={group.id}
                group={group}
                onToggle={() => toggleGroup(group.id)}
                onNavClick={onNavClick}
              />
            ),
          )}
        </nav>
      </ScrollArea>

      {/* Sidebar Footer */}
      <div className="shrink-0 border-t border-border p-3">
        <UserMenu collapsed={effectiveCollapsed} isMobile={isMobile} />
      </div>
    </aside>
  )
}
