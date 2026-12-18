import { API_ENDPOINTS } from "@/config/api.config"
import { QUERY_PARAMS, SYSTEM_CONFIG } from "@/config/system.config"
import { useLocale } from "@/hooks/use-locale"
import { useQueryParamState } from "@/hooks/use-query-param-state"
import apiClient from "@/lib/api-client"
import { toast } from "@/lib/toast"
import type { IRouteManifestEntry } from "@/types/system/route.types"
import { extractErrorMessage } from "@/utils/error-helper"

import { useCallback, useEffect, useMemo } from "react"

import { useQuery } from "@tanstack/react-query"

/** Filter and sorting token constants for the route permission matrix view. */
export const PERMISSION_MATRIX_FILTER = {
  ALL_METHODS: "ALL",
  SORT: {
    DEFAULT: "DEFAULT",
    PATH_ASC: "PATH_ASC",
    PATH_DESC: "PATH_DESC",
    SEC_ASC: "SEC_ASC",
    SEC_DESC: "SEC_DESC",
  },
} as const

const PERMISSION_MATRIX_QUERY_KEY = ["security", "route-manifest"] as const
const PAGE_RESET_KEYS = [QUERY_PARAMS.PAGE] as const

const parsePositiveInt = (raw: string): number | null => {
  const parsed = Number.parseInt(raw, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null
}

/**
 * Fetches the backend route manifest via TanStack Query and manages URL-synced
 * search, HTTP method filter, sorting, and pagination state.
 *
 * @returns Reactive manifest rows, security stats, loading state, and memoized filter/pagination handlers.
 */
export function usePermissionMatrix() {
  const { t } = useLocale()
  const [search, setSearch] = useQueryParamState<string>(QUERY_PARAMS.SEARCH, {
    defaultValue: "",
    resetKeys: PAGE_RESET_KEYS,
    replace: true,
  })
  const [methodFilter, setMethodFilter] = useQueryParamState<string>(QUERY_PARAMS.METHOD, {
    defaultValue: PERMISSION_MATRIX_FILTER.ALL_METHODS,
    resetKeys: PAGE_RESET_KEYS,
  })
  const [sortBy, setSortBy] = useQueryParamState<string>(QUERY_PARAMS.SORT, {
    defaultValue: PERMISSION_MATRIX_FILTER.SORT.DEFAULT,
    resetKeys: PAGE_RESET_KEYS,
  })
  const [currentPage, setCurrentPage] = useQueryParamState<number>(QUERY_PARAMS.PAGE, {
    defaultValue: SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE,
    parse: parsePositiveInt,
  })
  const [pageSize, setPageSize] = useQueryParamState<number>(QUERY_PARAMS.PAGE_SIZE, {
    defaultValue: SYSTEM_CONFIG.PAGINATION.MEDIUM_LIMIT,
    parse: parsePositiveInt,
    resetKeys: PAGE_RESET_KEYS,
  })

  const {
    data: manifest = [],
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: PERMISSION_MATRIX_QUERY_KEY,
    queryFn: async () => {
      const res = await apiClient.get<{ data: IRouteManifestEntry[] }>(
        API_ENDPOINTS.DEBUG.ROUTE_MANIFEST,
      )
      return res.data.data
    },
  })

  useEffect(() => {
    if (error) {
      toast.error(extractErrorMessage(error) || t("security:accessLogs.permissionMatrix.loadError"))
    }
  }, [error, t])

  const stats = useMemo(() => {
    let protectedRoutes = 0
    let publicRoutes = 0
    let permissionRoutes = 0

    manifest.forEach((row) => {
      if (row.authRequired) protectedRoutes++
      else publicRoutes++

      if (row.permissions && row.permissions.length > 0) permissionRoutes++
    })

    return { total: manifest.length, protectedRoutes, publicRoutes, permissionRoutes }
  }, [manifest])

  const filteredManifest = useMemo(() => {
    let result = manifest.filter((row) => {
      const matchSearch =
        row.name.toLowerCase().includes(search.toLowerCase()) ||
        row.path.toLowerCase().includes(search.toLowerCase()) ||
        (row.description && row.description.toLowerCase().includes(search.toLowerCase()))
      const matchMethod =
        methodFilter === PERMISSION_MATRIX_FILTER.ALL_METHODS || row.method === methodFilter

      return matchSearch && matchMethod
    })

    if (sortBy === PERMISSION_MATRIX_FILTER.SORT.PATH_ASC) {
      result = [...result].sort((a, b) => a.path.localeCompare(b.path))
    } else if (sortBy === PERMISSION_MATRIX_FILTER.SORT.PATH_DESC) {
      result = [...result].sort((a, b) => b.path.localeCompare(a.path))
    } else if (sortBy.startsWith("SEC_")) {
      const getSecLevel = (row: IRouteManifestEntry) => {
        if (row.permissions && row.permissions.length > 0) return 3
        if (row.authRequired) return 2
        return 1
      }
      result = [...result].sort((a, b) => {
        if (sortBy === PERMISSION_MATRIX_FILTER.SORT.SEC_ASC) return getSecLevel(a) - getSecLevel(b)
        return getSecLevel(b) - getSecLevel(a)
      })
    }

    return result
  }, [manifest, search, methodFilter, sortBy])

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredManifest.slice(start, start + pageSize)
  }, [filteredManifest, currentPage, pageSize])

  const totalPages = Math.max(1, Math.ceil(filteredManifest.length / pageSize))

  const handleSearch = useCallback(
    (val: string) => {
      setSearch(val, { replace: true })
    },
    [setSearch],
  )

  const handleClearSearch = useCallback(() => {
    setSearch("", { replace: true })
  }, [setSearch])

  const handleSortChange = useCallback(
    (val: string) => {
      setSortBy(val)
    },
    [setSortBy],
  )

  const handleMethodChange = useCallback(
    (val: string) => {
      setMethodFilter(val)
    },
    [setMethodFilter],
  )

  const handlePageChange = useCallback(
    (page: number) => {
      setCurrentPage(page)
    },
    [setCurrentPage],
  )

  const handlePageSizeChange = useCallback(
    (newSize: number) => {
      setPageSize(newSize)
    },
    [setPageSize],
  )

  return {
    loading,
    search,
    methodFilter,
    sortBy,
    currentPage,
    pageSize,
    stats,
    paginatedData,
    totalItems: filteredManifest.length,
    totalPages,
    handleSearch,
    handleClearSearch,
    handleSortChange,
    handleMethodChange,
    handlePageChange,
    handlePageSizeChange,
  }
}
