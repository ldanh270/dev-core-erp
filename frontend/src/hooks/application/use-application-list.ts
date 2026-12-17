import { APPLICATION_STATUS } from "@/config/entities/attendance.config"
import type { StatusFilter, useAllApplications } from "@/hooks/application/use-all-applications"
import type { useManageApplications } from "@/hooks/application/use-manage-applications"
import type { useMyApplications } from "@/hooks/application/use-my-applications"
import { useLocale } from "@/hooks/use-locale"

import { useCallback, useEffect, useMemo, useState } from "react"

/** Union of application list data-fetching hook states supported by `ApplicationList`. */
export type ApplicationListHookState =
  | ReturnType<typeof useMyApplications>
  | ReturnType<typeof useManageApplications>
  | ReturnType<typeof useAllApplications>

const TRANSITION_DELAY_MS = 150

/**
 * Manages transition loading feedback, status tab metadata, and filter/pagination handlers
 * for `ApplicationList`.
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

  const [isTransitionLoading, setIsTransitionLoading] = useState(true)
  const showLoading = isLoading || isRefreshing || isTransitionLoading

  const beginTransition = useCallback(() => {
    setIsTransitionLoading(true)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsTransitionLoading(false)
    }, TRANSITION_DELAY_MS)
    return () => clearTimeout(timer)
  }, [applications, statusFilter, typeFilter, keyword, page, pageSize])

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
    beginTransition()
    setKeyword("")
    setTypeFilter("all")
    setPage(1)
  }, [beginTransition, setKeyword, setPage, setTypeFilter])

  const handleTypeFilterChange = useCallback(
    (value: string) => {
      beginTransition()
      setTypeFilter(value)
      setPage(1)
    },
    [beginTransition, setPage, setTypeFilter],
  )

  const handleTabChange = useCallback(
    (id: string) => {
      beginTransition()
      setStatusFilter(id as StatusFilter)
      setPage(1)
    },
    [beginTransition, setPage, setStatusFilter],
  )

  const handleSearch = useCallback(
    (value: string) => {
      beginTransition()
      setKeyword(value)
      setPage(1)
    },
    [beginTransition, setKeyword, setPage],
  )

  const handleClearSearch = useCallback(() => {
    beginTransition()
    setKeyword("")
    setPage(1)
  }, [beginTransition, setKeyword, setPage])

  const handlePageChange = useCallback(
    (nextPage: number) => {
      beginTransition()
      setPage(nextPage)
    },
    [beginTransition, setPage],
  )

  const handleItemsPerPageChange = useCallback(
    (nextPageSize: number) => {
      beginTransition()
      setPageSize(nextPageSize)
      setPage(1)
    },
    [beginTransition, setPage, setPageSize],
  )

  return {
    applications,
    showLoading,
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
    handleSearch,
    handleClearSearch,
    handlePageChange,
    handleItemsPerPageChange,
  }
}
