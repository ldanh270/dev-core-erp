import { QUERY_PARAMS, SYSTEM_CONFIG } from "@/config/system.config"
import { useActivityLogs } from "@/hooks/security/queries/use-security-query"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import type { IActivityLogQuery } from "@/types/security.types"

import { useCallback, useMemo, useState } from "react"

/**
 * Master hook for managing Activity Logs page state and logic with URL search params
 * as the single source of truth (no dual-state `useEffect` race or double debounce).
 */
export function useActivityLogsMaster() {
  const {
    page: currentPage,
    setPage,
    pageSize,
    setPageSize,
    search: searchTerm,
    setSearch,
    getParam,
    setSearchParams,
  } = useTableUrlState({
    defaultPageSize: SYSTEM_CONFIG.PAGINATION.MEDIUM_LIMIT,
  })

  const category = getParam(QUERY_PARAMS.CATEGORY) || undefined
  const actionType = getParam(QUERY_PARAMS.ACTION_TYPE) || undefined
  const fromDate = getParam(QUERY_PARAMS.FROM_DATE) || undefined
  const toDate = getParam(QUERY_PARAMS.TO_DATE) || undefined

  const [viewingLogId, setViewingLogId] = useState<string | null>(null)

  const query = useMemo<IActivityLogQuery>(
    () => ({
      page: currentPage,
      limit: pageSize,
      category,
      actionType,
      fromDate,
      toDate,
      search: searchTerm.trim() || undefined,
    }),
    [actionType, category, currentPage, fromDate, pageSize, searchTerm, toDate],
  )

  const { data, isLoading, isFetching, isError, refetch } = useActivityLogs(query)

  const setQuery = useCallback(
    (updater: React.SetStateAction<IActivityLogQuery>) => {
      const next = typeof updater === "function" ? updater(query) : updater
      if (next.limit && next.limit !== pageSize) {
        setPageSize(next.limit)
      } else if (next.page && next.page !== currentPage) {
        setPage(next.page)
      }
    },
    [currentPage, pageSize, query, setPage, setPageSize],
  )

  const handleSearch = useCallback(
    (valueOrEvent: React.ChangeEvent<HTMLInputElement> | string) => {
      const value = typeof valueOrEvent === "string" ? valueOrEvent : valueOrEvent.target.value
      setSearch(value)
    },
    [setSearch],
  )

  const handleFilterChange = useCallback(
    (key: keyof IActivityLogQuery, value: IActivityLogQuery[keyof IActivityLogQuery]) => {
      const paramKeyMap: Partial<Record<keyof IActivityLogQuery, string>> = {
        category: QUERY_PARAMS.CATEGORY,
        actionType: QUERY_PARAMS.ACTION_TYPE,
        fromDate: QUERY_PARAMS.FROM_DATE,
        toDate: QUERY_PARAMS.TO_DATE,
      }
      const paramKey = Reflect.get(paramKeyMap, key) as string | undefined
      if (!paramKey) return

      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        const strVal = typeof value === "string" ? value.trim() : ""
        if (!strVal || (key === "category" && strVal.toUpperCase() === "ALL")) {
          next.delete(paramKey)
        } else {
          next.set(paramKey, strVal)
        }
        next.delete(QUERY_PARAMS.PAGE)
        return next
      })
    },
    [setSearchParams],
  )

  const totalPages = data?.meta.totalPages ?? SYSTEM_CONFIG.PAGINATION.EMPTY_COUNT
  const totalItems = data?.meta.total ?? SYSTEM_CONFIG.PAGINATION.EMPTY_COUNT

  return {
    query,
    setQuery,
    currentPage,
    pageSize,
    totalPages,
    totalItems,
    searchTerm,
    handleSearch,
    handleFilterChange,
    viewingLogId,
    setViewingLogId,
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  }
}
