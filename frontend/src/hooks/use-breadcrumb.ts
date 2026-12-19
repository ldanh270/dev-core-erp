import { SUBSYSTEMS } from "@/config/subsystem.config"
import { useLocale } from "@/hooks/use-locale"
import {
  getLocalizedNavItemName,
  getLocalizedSubsystemName,
} from "@/utils/navigation/translate-nav-label"

import { useMemo } from "react"

import { useLocation } from "react-router-dom"

export interface IBreadcrumbItem {
  label: string
  path?: string
}

/**
 * useBreadcrumb — Derives localized breadcrumb trail from current URL + subsystem config.
 * Re-computes automatically whenever the active i18n locale changes.
 */
export function useBreadcrumb(): IBreadcrumbItem[] {
  const location = useLocation()
  const { locale } = useLocale()

  return useMemo(() => {
    void locale
    const pathname = location.pathname

    const subsystem = SUBSYSTEMS.find((s) => pathname.startsWith(s.routePrefix))
    if (!subsystem) return []

    let navItem = subsystem.sidebarItems.find((item) => {
      const [itemPathname, itemQuery] = item.path.split("?")
      if (pathname !== itemPathname) return false

      if (itemQuery) {
        const itemParams = new URLSearchParams(itemQuery)
        const currentParams = new URLSearchParams(location.search)
        for (const [key, value] of itemParams.entries()) {
          if (currentParams.get(key) !== value) return false
        }
        return true
      }
      return false
    })

    if (!navItem) {
      navItem = subsystem.sidebarItems.find((item) => {
        if (pathname === item.path) return true
        const isDashboard = item.path === subsystem.sidebarItems[0]?.path
        return !isDashboard && pathname.startsWith(item.path)
      })
    }

    const crumbs: IBreadcrumbItem[] = [
      { label: getLocalizedSubsystemName(subsystem), path: subsystem.sidebarItems[0]?.path },
    ]

    if (navItem) {
      crumbs.push({ label: getLocalizedNavItemName(navItem) })
    }

    return crumbs
  }, [locale, location.pathname, location.search])
}
