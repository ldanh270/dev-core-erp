import { QUERY_PARAMS, SYSTEM_CONFIG } from "@/config/system.config"

import { useCallback } from "react"

import { useSearchParams } from "react-router-dom"

/** Configuration options for `useTableUrlState`. */
export interface IUseTableUrlStateOptions {
  /** Default page size when absent or invalid in URL. Defaults to `SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT`. */
  defaultPageSize?: number
  /** Default active tab value when absent in URL. Defaults to `"all"`. */
  defaultTab?: string
  /** URL query parameter key for the active tab. Defaults to `QUERY_PARAMS.TAB`. */
  tabParamKey?: string
  /** URL query parameter key for page size. Defaults to `QUERY_PARAMS.LIMIT`. */
  limitParamKey?: string
}

/**
 * Synchronizes standard table view state (`page`, `pageSize`, `search`, `tab`) with URL search params
 * as the single source of truth (per AGENTS.md 7.4).
 * Omits parameters equal to their defaults to keep URLs clean, uses `replace` for search updates,
 * and resets `page` whenever filters, tabs, search, or page size change.
 *
 * @param options - Optional default values and custom query parameter key overrides.
 * @returns Parsed URL-backed state values and memoized update handlers.
 */
export function useTableUrlState(options: IUseTableUrlStateOptions = {}) {
  const {
    defaultPageSize = SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT,
    defaultTab = "all",
    tabParamKey = QUERY_PARAMS.TAB,
    limitParamKey = QUERY_PARAMS.LIMIT,
  } = options

  const [searchParams, setSearchParams] = useSearchParams()

  const rawPage = Number(searchParams.get(QUERY_PARAMS.PAGE))
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1

  const rawLimit = Number(searchParams.get(limitParamKey))
  const pageSize = Number.isInteger(rawLimit) && rawLimit >= 1 ? rawLimit : defaultPageSize

  const search = searchParams.get(QUERY_PARAMS.SEARCH) ?? ""
  const activeTab = searchParams.get(tabParamKey) ?? defaultTab

  const setPage = useCallback(
    (nextPage: number) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        if (nextPage <= 1) {
          next.delete(QUERY_PARAMS.PAGE)
        } else {
          next.set(QUERY_PARAMS.PAGE, String(nextPage))
        }
        return next
      })
    },
    [setSearchParams],
  )

  const setPageSize = useCallback(
    (nextSize: number) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        if (nextSize === defaultPageSize) {
          next.delete(limitParamKey)
        } else {
          next.set(limitParamKey, String(nextSize))
        }
        next.delete(QUERY_PARAMS.PAGE)
        return next
      })
    },
    [defaultPageSize, limitParamKey, setSearchParams],
  )

  const setSearch = useCallback(
    (nextSearch: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          const trimmed = nextSearch.trim()
          if (trimmed) {
            next.set(QUERY_PARAMS.SEARCH, trimmed)
          } else {
            next.delete(QUERY_PARAMS.SEARCH)
          }
          next.delete(QUERY_PARAMS.PAGE)
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const setActiveTab = useCallback(
    (nextTab: string) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        if (!nextTab || nextTab === defaultTab) {
          next.delete(tabParamKey)
        } else {
          next.set(tabParamKey, nextTab)
        }
        next.delete(QUERY_PARAMS.PAGE)
        return next
      })
    },
    [defaultTab, setSearchParams, tabParamKey],
  )

  const getParam = useCallback(
    (key: string, fallback = "") => searchParams.get(key) ?? fallback,
    [searchParams],
  )

  const setParam = useCallback(
    (key: string, value: string, defaultValue = "", replace = false) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (!value || value === defaultValue) {
            next.delete(key)
          } else {
            next.set(key, value)
          }
          next.delete(QUERY_PARAMS.PAGE)
          return next
        },
        { replace },
      )
    },
    [setSearchParams],
  )

  const resetParams = useCallback(
    (keysToDelete: readonly string[]) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        next.delete(QUERY_PARAMS.PAGE)
        next.delete(QUERY_PARAMS.SEARCH)
        next.delete(tabParamKey)
        for (const key of keysToDelete) {
          next.delete(key)
        }
        return next
      })
    },
    [setSearchParams, tabParamKey],
  )

  return {
    page,
    setPage,
    pageSize,
    setPageSize,
    search,
    setSearch,
    activeTab,
    setActiveTab,
    getParam,
    setParam,
    resetParams,
    searchParams,
    setSearchParams,
  }
}
