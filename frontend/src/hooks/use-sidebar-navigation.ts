import { SUBSYSTEMS } from "@/config/subsystem.config"
import type { INavItem, ISubsystemConfig, SubsystemId } from "@/config/subsystem.config"
import { useLocale } from "@/hooks/use-locale"
import { useMediaQuery } from "@/hooks/use-media-query"
import { useProfile } from "@/hooks/use-profile"
import { useAuthStore } from "@/store/auth-store"
import { useSidebarStore } from "@/store/sidebar-store"
import { filterNavItems } from "@/utils/navigation/filter-nav-items"
import { isNavItemActive } from "@/utils/navigation/is-nav-item-active"
import {
  getLocalizedNavItemName,
  getLocalizedSubsystemName,
} from "@/utils/navigation/translate-nav-label"

import { useCallback, useEffect, useMemo, useState } from "react"

import { useLocation } from "react-router-dom"

const TABLET_MEDIA_QUERY = "(min-width: 768px) and (max-width: 1023px)"

/** Resolved view-model for a single child link inside a sidebar subsystem group. */
export interface ISidebarNavChildView {
  path: string
  label: string
  isActive: boolean
}

/** Resolved view-model for a top-level subsystem group rendered in the sidebar. */
export interface ISidebarNavGroupView {
  id: SubsystemId
  label: string
  icon: ISubsystemConfig["icon"]
  isActive: boolean
  isOpen: boolean
  /** True for multi-route subsystems that should keep their dropdown even when permissions leave 1 visible item. */
  isCollapsible: boolean
  items: ISidebarNavChildView[]
}

/** Options accepted by `useSidebarNavigation`. */
export interface IUseSidebarNavigationOptions {
  isMobile?: boolean
}

/** Return contract of `useSidebarNavigation` consumed by `Sidebar`. */
export interface IUseSidebarNavigationResult {
  groups: ISidebarNavGroupView[]
  effectiveCollapsed: boolean
  toggleGroup: (subsystemId: SubsystemId) => void
}

/**
 * Encapsulates permission-filtered subsystem groups, active route matching,
 * accordion expansion state, and responsive collapse behavior for the main sidebar.
 *
 * @param options - Responsive display overrides (e.g., mobile sheet mode ignores collapse).
 * @returns Localized sidebar groups, collapse state, and memoized accordion toggle handler.
 */
export function useSidebarNavigation({
  isMobile = false,
}: IUseSidebarNavigationOptions = {}): IUseSidebarNavigationResult {
  const { locale } = useLocale()
  const location = useLocation()
  const user = useAuthStore((state) => state.user)
  const { data: profile } = useProfile()
  const { isCollapsed } = useSidebarStore()
  const isTablet = useMediaQuery(TABLET_MEDIA_QUERY)

  const effectiveCollapsed = !isMobile && (isCollapsed || isTablet)

  const visibleSubsystems = useMemo(() => {
    void locale

    return SUBSYSTEMS.reduce<
      Array<{
        config: ISubsystemConfig
        items: INavItem[]
        dashboardPath?: string
      }>
    >((acc, subsystem) => {
      const hasSubsystemPermission =
        !subsystem.permissions ||
        Boolean(
          user &&
          subsystem.permissions.every((permission) => user.permissions.includes(permission)),
        )

      if (!hasSubsystemPermission) return acc

      const filteredItems = filterNavItems(
        subsystem.sidebarItems,
        user,
        profile?.employeeType,
        // workScheduleType gates part-time-only navigation (e.g., availability tab).
        profile?.workScheduleType,
      )

      if (filteredItems.length === 0) return acc

      acc.push({
        config: subsystem,
        items: filteredItems,
        dashboardPath: subsystem.sidebarItems[0]?.path?.split("?")[0],
      })
      return acc
    }, [])
  }, [locale, user, profile?.employeeType, profile?.workScheduleType])

  const activeSubsystemId = useMemo<SubsystemId | null>(() => {
    const matched = visibleSubsystems.find(({ config, items, dashboardPath }) =>
      items.some((item) =>
        isNavItemActive(item, {
          pathname: location.pathname,
          search: location.search,
          routePrefix: config.routePrefix,
          dashboardPath,
          siblings: items,
        }),
      ),
    )

    if (matched) return matched.config.id

    const prefixMatch = visibleSubsystems.find(({ config }) =>
      location.pathname.startsWith(config.routePrefix),
    )
    return prefixMatch?.config.id ?? null
  }, [visibleSubsystems, location.pathname, location.search])

  const [expandedGroupId, setExpandedGroupId] = useState<SubsystemId | null>(activeSubsystemId)

  // Keep the accordion aligned whenever navigation enters a different subsystem via URL or breadcrumb.
  useEffect(() => {
    if (activeSubsystemId) {
      setExpandedGroupId(activeSubsystemId)
    }
  }, [activeSubsystemId])

  const toggleGroup = useCallback((subsystemId: SubsystemId) => {
    setExpandedGroupId((current) => (current === subsystemId ? null : subsystemId))
  }, [])

  const groups = useMemo<ISidebarNavGroupView[]>(() => {
    void locale

    return visibleSubsystems.map(({ config, items, dashboardPath }) => {
      const childViews: ISidebarNavChildView[] = items.map((item) => ({
        path: item.path,
        label: getLocalizedNavItemName(item),
        isActive: isNavItemActive(item, {
          pathname: location.pathname,
          search: location.search,
          routePrefix: config.routePrefix,
          dashboardPath,
          siblings: items,
        }),
      }))

      const isActive = config.id === activeSubsystemId || childViews.some((child) => child.isActive)

      return {
        id: config.id,
        label: getLocalizedSubsystemName(config),
        icon: config.icon,
        isActive,
        isOpen: expandedGroupId === config.id,
        isCollapsible: config.sidebarItems.length > 1,
        items: childViews,
      }
    })
  }, [
    locale,
    visibleSubsystems,
    location.pathname,
    location.search,
    activeSubsystemId,
    expandedGroupId,
  ])

  return {
    groups,
    effectiveCollapsed,
    toggleGroup,
  }
}
