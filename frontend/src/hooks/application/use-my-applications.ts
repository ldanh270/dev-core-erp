import { APPLICATION_STATUS } from "@/config/entities/attendance.config"
import { APPLICATION_MESSAGES } from "@/config/messages/application.message"
import { QUERY_PARAMS, SYSTEM_CONFIG } from "@/config/system.config"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import {
  type IApplicationListItem,
  type IApplicationStatusStats,
  type IListApplicationsQuery,
  applicationApi,
} from "@/lib/api/application.api"
import { toast } from "@/lib/toast"

import { useCallback, useMemo, useState } from "react"

import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query"

const { ERRORS, SUCCESS } = APPLICATION_MESSAGES

const EMPTY_APPLICATIONS: IApplicationListItem[] = []
const EMPTY_STATS: IApplicationStatusStats = {
  pending: 0,
  approved: 0,
  rejected: 0,
  cancelled: 0,
  total: 0,
}

/** Shared TanStack Query keys for application lists across mine, approvals, and organization views. */
export const APPLICATION_QUERY_KEYS = {
  ALL: ["applications"] as const,
  MINE: (query: IListApplicationsQuery) => ["applications", "mine", query] as const,
  MANAGE: (query: IListApplicationsQuery) => ["applications", "manage", query] as const,
  ALL_LIST: (query: IListApplicationsQuery) => ["applications", "all", query] as const,
} as const

export type StatusFilter = "all" | (typeof APPLICATION_STATUS)[keyof typeof APPLICATION_STATUS]

interface IUseMyApplicationsReturn {
  applications: IApplicationListItem[]
  isLoading: boolean
  isRefreshing: boolean
  statusFilter: StatusFilter
  setStatusFilter: (v: StatusFilter) => void
  prefetchStatusTab: (status: StatusFilter) => void
  typeFilter: string
  setTypeFilter: (v: string) => void
  keyword: string
  setKeyword: (v: string) => void
  page: number
  setPage: (v: number) => void
  pageSize: number
  setPageSize: (v: number) => void
  totalPages: number
  total: number
  refetch: () => void
  stats: IApplicationStatusStats
  cancellingId: string | null
  handleCancel: (id: string) => Promise<void>
}

/** Fetches and manages applications submitted by the current employee via URL-synced TanStack Query. */
export function useMyApplications(enabled: boolean = true): IUseMyApplicationsReturn {
  const queryClient = useQueryClient()
  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    search: keyword,
    setSearch: setKeyword,
    activeTab,
    setActiveTab,
    getParam,
    setParam,
  } = useTableUrlState({
    defaultPageSize: SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT,
    tabParamKey: QUERY_PARAMS.STATUS,
  })
  const statusFilter = activeTab as StatusFilter
  const typeFilter = getParam(QUERY_PARAMS.TYPE, "all")
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  const setStatusFilter = useCallback(
    (v: StatusFilter) => {
      setActiveTab(v)
    },
    [setActiveTab],
  )

  const setTypeFilter = useCallback(
    (v: string) => {
      setParam(QUERY_PARAMS.TYPE, v, "all")
    },
    [setParam],
  )

  const query = useMemo<IListApplicationsQuery>(() => {
    const params: IListApplicationsQuery = { page, pageSize }
    if (statusFilter !== "all") params.status = statusFilter
    if (typeFilter !== "all") params.type = typeFilter
    if (keyword.trim() !== "") params.keyword = keyword.trim()
    return params
  }, [statusFilter, typeFilter, keyword, page, pageSize])

  const {
    data,
    isLoading,
    isFetching,
    refetch: triggerRefetch,
  } = useQuery({
    queryKey: APPLICATION_QUERY_KEYS.MINE(query),
    queryFn: () => applicationApi.listMine(query),
    enabled,
    placeholderData: keepPreviousData,
  })

  const prefetchStatusTab = useCallback(
    (nextStatus: StatusFilter) => {
      if (!enabled) return
      const nextQuery: IListApplicationsQuery = { page: 1, pageSize }
      if (nextStatus !== "all") nextQuery.status = nextStatus
      if (typeFilter !== "all") nextQuery.type = typeFilter
      if (keyword.trim() !== "") nextQuery.keyword = keyword.trim()
      void queryClient.prefetchQuery({
        queryKey: APPLICATION_QUERY_KEYS.MINE(nextQuery),
        queryFn: () => applicationApi.listMine(nextQuery),
      })
    },
    [enabled, keyword, pageSize, queryClient, typeFilter],
  )

  const applications = data?.data ?? EMPTY_APPLICATIONS
  const stats = data?.meta?.stats ?? EMPTY_STATS
  const totalPages = data?.meta?.totalPages ?? 1
  const total = data?.meta?.total ?? applications.length

  const refetch = useCallback(() => {
    if (!enabled) return
    void triggerRefetch()
  }, [enabled, triggerRefetch])

  const handleCancel = async (id: string) => {
    setCancellingId(id)
    try {
      await applicationApi.cancel(id)
      toast.success(SUCCESS.CANCEL)
      await queryClient.invalidateQueries({ queryKey: APPLICATION_QUERY_KEYS.ALL })
    } catch (error) {
      const err = error as { response?: { data?: { error?: { message?: string } } } }
      toast.error(err.response?.data?.error?.message ?? ERRORS.CANCEL_FAILED)
    } finally {
      setCancellingId(null)
    }
  }

  return {
    applications,
    isLoading,
    isRefreshing: isFetching,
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
    refetch,
    stats,
    cancellingId,
    handleCancel,
  }
}
