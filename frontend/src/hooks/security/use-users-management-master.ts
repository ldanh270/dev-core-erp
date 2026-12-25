import { type IUsersManagementTab, USERS_MANAGEMENT_TABS } from "@/config/entities/security.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { useLockedAccounts, useUnlockAccount } from "@/hooks/security/queries/use-security-query"
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"
import type { IEmployeeListQuery } from "@/types/employee.types"

import { useCallback, useMemo, useState } from "react"

/**
 * Master hook for the Users Management dashboard page.
 * Keeps `all` tab server-side pagination/search decoupled from `locked` tab client-side pagination/search
 * so interacting with locked accounts never triggers redundant `GET /employees` requests.
 */
export function useUsersManagementMaster() {
  const { t } = useLocale()
  const [activeTab, setActiveTab] = useState<IUsersManagementTab>(USERS_MANAGEMENT_TABS.ALL)
  const [allSearch, setAllSearch] = useState("")
  const [lockedSearch, setLockedSearch] = useState("")

  const [allQuery, setAllQuery] = useState<IEmployeeListQuery>({
    page: SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE,
    limit: SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT,
  })
  const [lockedQuery, setLockedQuery] = useState<{ page: number; limit: number }>({
    page: SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE,
    limit: SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT,
  })

  const {
    data: allUsers,
    isLoading: isLoadingAll,
    isFetching: isFetchingAll,
    isError: isErrorAll,
    refetch: refetchAll,
  } = useEmployees({
    ...allQuery,
    search: allSearch.trim() || undefined,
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
    const lower = lockedSearch.trim().toLowerCase()
    if (!lower) return lockedUsers
    return lockedUsers.filter(
      (u) =>
        (u.employeeName || "").toLowerCase().includes(lower) ||
        (u.email || "").toLowerCase().includes(lower),
    )
  }, [lockedUsers, lockedSearch])

  const lockedTotalPages = Math.max(1, Math.ceil(filteredLockedUsers.length / lockedQuery.limit))
  const safeLockedPage = Math.min(Math.max(lockedQuery.page, 1), lockedTotalPages)

  const paginatedLockedUsers = useMemo(() => {
    const start = (safeLockedPage - 1) * lockedQuery.limit
    return filteredLockedUsers.slice(start, start + lockedQuery.limit)
  }, [filteredLockedUsers, safeLockedPage, lockedQuery.limit])

  const isAllTab = activeTab === USERS_MANAGEMENT_TABS.ALL
  const search = isAllTab ? allSearch : lockedSearch

  const handleSearch = useCallback(
    (valueOrEvent: React.ChangeEvent<HTMLInputElement> | string) => {
      const val = typeof valueOrEvent === "string" ? valueOrEvent : valueOrEvent.target.value
      if (activeTab === USERS_MANAGEMENT_TABS.ALL) {
        setAllSearch(val)
        setAllQuery((prev) => ({ ...prev, page: SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE }))
      } else {
        setLockedSearch(val)
        setLockedQuery((prev) => ({ ...prev, page: SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE }))
      }
    },
    [activeTab],
  )

  const setQuery = useCallback(
    (updater: React.SetStateAction<IEmployeeListQuery>) => {
      if (activeTab === USERS_MANAGEMENT_TABS.ALL) {
        setAllQuery(updater)
      } else {
        setLockedQuery((prev) => {
          const next = typeof updater === "function" ? updater(prev) : updater
          return {
            page: next.page || SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE,
            limit: next.limit || SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT,
          }
        })
      }
    },
    [activeTab],
  )

  const handleTabChange = useCallback((tab: IUsersManagementTab) => {
    setActiveTab(tab)
  }, [])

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

  const currentPage = isAllTab
    ? allQuery.page || SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE
    : safeLockedPage
  const pageSize = isAllTab
    ? allQuery.limit || SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT
    : lockedQuery.limit

  return {
    query: isAllTab ? allQuery : lockedQuery,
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
