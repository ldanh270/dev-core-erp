import SidebarBrandHeader from "@/components/layouts/SidebarBrandHeader"
import SidebarCollapsedNavGroup from "@/components/layouts/SidebarCollapsedNavGroup"
import SidebarNavGroup from "@/components/layouts/SidebarNavGroup"
import UserMenu from "@/components/layouts/UserMenu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useSidebarNavigation } from "@/hooks/use-sidebar-navigation"
import { cn } from "@/lib/utils"

/** Props accepted by `Sidebar`. */
export interface ISidebarProps {
  className?: string
  isMobile?: boolean
  onNavClick?: () => void
}

/**
 * Renders the application navigation sidebar with brand header, collapsible tree-style
 * subsystem groups, and footer user menu. UI only; filtering and expansion state live in
 * `useSidebarNavigation`.
 *
 * @param props - Responsive layout overrides and link-click callback (`ISidebarProps`).
 */
export default function Sidebar({ className, isMobile = false, onNavClick }: ISidebarProps = {}) {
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
      <div className="flex h-16 shrink-0 items-center border-b border-border px-3">
        <SidebarBrandHeader collapsed={effectiveCollapsed} />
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
      <div className="shrink-0 border-t border-border p-4">
        <UserMenu collapsed={effectiveCollapsed} />
      </div>
    </aside>
  )
}
