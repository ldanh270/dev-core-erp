import { BRANDING_CONFIG } from "@/config/branding.config"
import { ROUTES } from "@/config/routes.config"
import { cn } from "@/lib/utils"

import { Link } from "react-router-dom"

/** Props accepted by `SidebarBrandHeader`. */
export interface ISidebarBrandHeaderProps {
  collapsed?: boolean
}

/**
 * Displays the application logo and identity in the sidebar header and links
 * back to the Overview dashboard, collapsing to a centered icon mark in compact mode.
 *
 * @param props - Collapse state for desktop/tablet icon-only mode (`ISidebarBrandHeaderProps`).
 */
export default function SidebarBrandHeader({ collapsed = false }: ISidebarBrandHeaderProps) {
  return (
    <Link
      to={ROUTES.DASHBOARD}
      className={cn(
        "flex h-12 w-full min-w-0 items-center overflow-hidden rounded-xl transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        collapsed ? "justify-center px-0" : "gap-2.5 px-2",
      )}
      title={collapsed ? BRANDING_CONFIG.APP_NAME : undefined}
      aria-label={BRANDING_CONFIG.APP_NAME}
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
    </Link>
  )
}
