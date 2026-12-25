import { APPLICATION_STATUS } from "@/config/entities/attendance.config"
import type { StatusFilter, useAllApplications } from "@/hooks/application/use-all-applications"
import type { useManageApplications } from "@/hooks/application/use-manage-applications"
import type { useMyApplications } from "@/hooks/application/use-my-applications"
import { useLocale } from "@/hooks/use-locale"

import { useCallback, useMemo } from "react"

/** Union of application list data-fetching hook states supported by `ApplicationList`. */
export type ApplicationListHookState =
  | ReturnType<typeof useMyApplications>
  | ReturnType<typeof useManageApplications>
  | ReturnType<typeof useAllApplications>

/**
 * Manages status tab metadata and filter/pagination handlers for `ApplicationList`.
 * Delegates loading/caching directly to the underlying TanStack Query hook without artificial delays.
 *
 * @param hookState - Underlying query state returned by one of the application list hooks.
 * @returns Normalized list state, status tabs, and filter/pagination callbacks.
 */
export function useApplicationList(hookState: ApplicationListHookState) {
  const { t } = useLocale()
  const {
    applications,
    isLoading,
    isRefreshing,
    statusFilter,
    setStatusFilter,
    prefetchStatusTab,
    typeFilter,
    setTypeFilter,
    keyword,
    setKeyword,
    page,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    total,
    stats,
  } = hookState as ReturnType<typeof useMyApplications> &
    ReturnType<typeof useManageApplications> &
    ReturnType<typeof useAllApplications>

  const statusTabs = useMemo(
    () => [
      { id: "all", label: t("application:status.all"), count: stats.total },
      {
        id: APPLICATION_STATUS.PENDING,
        label: t("application:status.pendingTab"),
        count: stats.pending,
      },
      {
        id: APPLICATION_STATUS.APPROVED,
        label: t("application:status.approved"),
        count: stats.approved,
      },
      {
        id: APPLICATION_STATUS.REJECTED,
        label: t("application:status.rejected"),
        count: stats.rejected,
      },
    ],
    [stats, t],
  )

  const handleResetFilters = useCallback(() => {
    setKeyword("")
    setTypeFilter("all")
    setStatusFilter("all")
    setPage(1)
  }, [setKeyword, setPage, setStatusFilter, setTypeFilter])

  const handleTypeFilterChange = useCallback(
    (value: string) => {
      setTypeFilter(value)
      setPage(1)
    },
    [setPage, setTypeFilter],
  )

  const handleTabChange = useCallback(
    (id: string) => {
      setStatusFilter(id as StatusFilter)
    },
    [setStatusFilter],
  )

  const handleTabHover = useCallback(
    (id: string) => {
      prefetchStatusTab(id as StatusFilter)
    },
    [prefetchStatusTab],
  )

  const handleSearch = useCallback(
    (value: string) => {
      setKeyword(value)
    },
    [setKeyword],
  )

  const handleClearSearch = useCallback(() => {
    setKeyword("")
  }, [setKeyword])

  const handlePageChange = useCallback(
    (nextPage: number) => {
      setPage(nextPage)
    },
    [setPage],
  )

  const handleItemsPerPageChange = useCallback(
    (nextPageSize: number) => {
      setPageSize(nextPageSize)
    },
    [setPageSize],
  )

  return {
    applications,
    isLoading,
    isFetching: isRefreshing,
    statusFilter,
    typeFilter,
    keyword,
    page,
    pageSize,
    totalPages: totalPages || 1,
    total,
    statusTabs,
    handleResetFilters,
    handleTypeFilterChange,
    handleTabChange,
    handleTabHover,
    handleSearch,
    handleClearSearch,
    handlePageChange,
    handleItemsPerPageChange,
  }
}
