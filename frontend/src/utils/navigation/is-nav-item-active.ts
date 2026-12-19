import type { INavItem } from "@/config/subsystem.config"

/** Context required to determine whether a sidebar navigation item matches the current URL. */
export interface INavItemMatchContext {
  pathname: string
  search: string
  routePrefix: string
  dashboardPath?: string
  siblings: readonly INavItem[]
}

/**
 * Evaluates whether a sidebar navigation entry matches the active router location,
 * accounting for query-scoped items so sibling links sharing a pathname do not both highlight.
 *
 * @param item - Candidate navigation entry from a subsystem's `sidebarItems`.
 * @param context - Current location and sibling entries within the same subsystem.
 * @returns `true` when `item` is the most specific active match for the current URL.
 */
export function isNavItemActive(item: INavItem, context: INavItemMatchContext): boolean {
  const { pathname, search, routePrefix, dashboardPath, siblings } = context
  const [itemPathname, itemQuery] = item.path.split("?")

  const isPathMatch =
    pathname === itemPathname ||
    (itemPathname !== dashboardPath &&
      pathname.startsWith(`${itemPathname}/`) &&
      itemPathname !== routePrefix)

  if (!isPathMatch) return false

  const currentParams = new URLSearchParams(search)

  if (itemQuery) {
    const itemParams = new URLSearchParams(itemQuery)
    for (const [key, value] of itemParams.entries()) {
      if (currentParams.get(key) !== value) {
        return false
      }
    }
    return true
  }

  if (currentParams.toString() !== "") {
    const hasMoreSpecificSibling = siblings.some((otherItem) => {
      if (otherItem === item) return false
      const [otherPathname, otherQuery] = otherItem.path.split("?")
      if (otherPathname !== itemPathname || !otherQuery) return false

      const otherParams = new URLSearchParams(otherQuery)
      for (const [key, value] of otherParams.entries()) {
        if (currentParams.get(key) !== value) return false
      }
      return true
    })

    if (hasMoreSpecificSibling) return false
  }

  return true
}
