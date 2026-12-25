import { type IUsersManagementTab, USERS_MANAGEMENT_TABS } from "@/config/entities/security.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { useLockedAccounts, useUnlockAccount } from "@/hooks/security/queries/use-security-query"
import { useLocale } from "@/hooks/use-locale"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { toast } from "@/lib/toast"
import type { IEmployeeListQuery } from "@/types/employee.types"

import { useCallback, useMemo } from "react"

/**
 * Master hook for the Users Management dashboard page with URL-synced tab, search, and pagination.
 * Keeps `all` tab server-side query independent from `locked` tab client-side search/pagination.
 */
export function useUsersManagementMaster() {
  const { t } = useLocale()
  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    search,
    setSearch,
    activeTab: rawTab,
    setActiveTab,
  } = useTableUrlState({
    defaultPageSize: SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT,
    defaultTab: USERS_MANAGEMENT_TABS.ALL,
  })

  const activeTab: IUsersManagementTab =
    rawTab === USERS_MANAGEMENT_TABS.LOCKED
      ? USERS_MANAGEMENT_TABS.LOCKED
      : USERS_MANAGEMENT_TABS.ALL
  const isAllTab = activeTab === USERS_MANAGEMENT_TABS.ALL

  const {
    data: allUsers,
    isLoading: isLoadingAll,
    isFetching: isFetchingAll,
    isError: isErrorAll,
    refetch: refetchAll,
  } = useEmployees({
    page: isAllTab ? page : SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE,
    limit: isAllTab ? pageSize : SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT,
    search: isAllTab ? search.trim() || undefined : undefined,
  })

  const {
    data: lockedUsers,
    isLoading: isLoadingLocked,
    isFetching: isFetchingLocked,
    isError: isErrorLocked,
    refetch: refetchLocked,
  } = useLockedAccounts()

  const unlockMutation = useUnlockAccount()

  const handleUnlock = useCallback(
    async (id: string) => {
      try {
        await unlockMutation.mutateAsync(id)
        toast.success(t("security:accessLogs.usersManagement.toasts.unlockSuccess"))
      } catch {
        toast.error(t("security:accessLogs.usersManagement.toasts.unlockError"))
      }
    },
    [unlockMutation, t],
  )

  const filteredLockedUsers = useMemo(() => {
    if (!lockedUsers) return []
    const lower = isAllTab ? "" : search.trim().toLowerCase()
    if (!lower) return lockedUsers
    return lockedUsers.filter(
      (u) =>
        (u.employeeName || "").toLowerCase().includes(lower) ||
        (u.email || "").toLowerCase().includes(lower),
    )
  }, [isAllTab, lockedUsers, search])

  const lockedTotalPages = Math.max(1, Math.ceil(filteredLockedUsers.length / pageSize))
  const safeLockedPage = Math.min(Math.max(page, 1), lockedTotalPages)

  const paginatedLockedUsers = useMemo(() => {
    const start = (safeLockedPage - 1) * pageSize
    return filteredLockedUsers.slice(start, start + pageSize)
  }, [filteredLockedUsers, safeLockedPage, pageSize])

  const handleSearch = useCallback(
    (valueOrEvent: React.ChangeEvent<HTMLInputElement> | string) => {
      const val = typeof valueOrEvent === "string" ? valueOrEvent : valueOrEvent.target.value
      setSearch(val)
    },
    [setSearch],
  )

  const setQuery = useCallback(
    (updater: React.SetStateAction<IEmployeeListQuery>) => {
      const current: IEmployeeListQuery = { page, limit: pageSize }
      const next = typeof updater === "function" ? updater(current) : updater
      if (next.limit && next.limit !== pageSize) {
        setPageSize(next.limit)
      } else if (next.page && next.page !== page) {
        setPage(next.page)
      }
    },
    [page, pageSize, setPage, setPageSize],
  )

  const handleTabChange = useCallback(
    (tab: IUsersManagementTab) => {
      setActiveTab(tab)
    },
    [setActiveTab],
  )

  const isLoading = isAllTab ? isLoadingAll : isLoadingLocked
  const isFetching = isAllTab ? isFetchingAll : isFetchingLocked
  const isError = isAllTab ? isErrorAll : isErrorLocked
  const refetch = isAllTab ? refetchAll : refetchLocked

  const displayData = isAllTab ? allUsers?.data : paginatedLockedUsers
  const total = isAllTab
    ? (allUsers?.meta.total ?? SYSTEM_CONFIG.PAGINATION.EMPTY_COUNT)
    : filteredLockedUsers.length
  const totalPages = isAllTab
    ? (allUsers?.meta.totalPages ?? SYSTEM_CONFIG.PAGINATION.EMPTY_COUNT)
    : lockedTotalPages
  const currentPage = isAllTab ? page : safeLockedPage

  return {
    query: { page: currentPage, limit: pageSize } as IEmployeeListQuery,
    setQuery,
    currentPage,
    pageSize,
    activeTab,
    handleTabChange,
    search,
    handleSearch,
    displayData,
    allUsers,
    lockedUsers,
    isLoading,
    isFetching,
    isError,
    refetch,
    handleUnlock,
    unlockMutation,
    total,
    totalPages,
  }
}
