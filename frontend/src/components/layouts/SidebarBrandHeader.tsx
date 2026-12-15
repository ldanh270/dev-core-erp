import { BRANDING_CONFIG } from "@/config/branding.config"
import { cn } from "@/lib/utils"

/** Props accepted by `SidebarBrandHeader`. */
export interface ISidebarBrandHeaderProps {
  collapsed?: boolean
}

/**
 * Displays the application logo and identity in the sidebar header,
 * collapsing to a centered icon mark in compact sidebar mode.
 *
 * @param props - Collapse state for desktop/tablet icon-only mode (`ISidebarBrandHeaderProps`).
 */
export default function SidebarBrandHeader({ collapsed = false }: ISidebarBrandHeaderProps) {
  return (
    <div
      className={cn(
        "flex h-12 w-full min-w-0 items-center overflow-hidden rounded-xl",
        collapsed ? "justify-center px-0" : "gap-2.5 px-2",
      )}
      title={collapsed ? BRANDING_CONFIG.APP_NAME : undefined}
    >
      <img
        src={BRANDING_CONFIG.LOGO_URL}
        alt={BRANDING_CONFIG.LOGO_ALT}
        className="size-9 shrink-0 rounded-xl object-cover object-center shadow-sm"
      />
      {!collapsed && (
        <div className="flex min-w-0 flex-1 flex-col items-start overflow-hidden text-left leading-tight">
          <span className="max-w-full truncate text-sm font-semibold text-foreground">
            {BRANDING_CONFIG.APP_NAME}
          </span>
          <span className="max-w-full truncate text-xs text-muted-foreground">
            {BRANDING_CONFIG.APP_SUBTITLE}
          </span>
        </div>
      )}
    </div>
  )
}
