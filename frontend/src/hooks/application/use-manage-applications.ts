import { APPLICATION_STATUS } from "@/config/entities/attendance.config"
import { APPLICATION_MESSAGES } from "@/config/messages/application.message"
import { QUERY_PARAMS, SYSTEM_CONFIG } from "@/config/system.config"
import { APPLICATION_QUERY_KEYS, type StatusFilter } from "@/hooks/application/use-my-applications"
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

export type { StatusFilter }

const { ERRORS, SUCCESS } = APPLICATION_MESSAGES

const EMPTY_APPLICATIONS: IApplicationListItem[] = []
const EMPTY_STATS: IApplicationStatusStats = {
  pending: 0,
  approved: 0,
  rejected: 0,
  cancelled: 0,
  total: 0,
}

interface IUseManageApplicationsReturn {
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
  processingId: string | null
  handleApprove: (id: string) => Promise<void>
  handleReject: (id: string, reason: string) => Promise<void>
  handleSwapConfirm: (id: string) => Promise<void>
  handleSwapReject: (id: string, reason: string) => Promise<void>
}

/** Fetches and manages applications assigned to the current approver via URL-synced TanStack Query. */
export function useManageApplications(enabled: boolean = true): IUseManageApplicationsReturn {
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
    defaultTab: APPLICATION_STATUS.PENDING,
    tabParamKey: QUERY_PARAMS.STATUS,
  })
  const statusFilter = activeTab as StatusFilter
  const typeFilter = getParam(QUERY_PARAMS.TYPE, "all")
  const [processingId, setProcessingId] = useState<string | null>(null)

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
    queryKey: APPLICATION_QUERY_KEYS.MANAGE(query),
    queryFn: () => applicationApi.listApprovals(query),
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
        queryKey: APPLICATION_QUERY_KEYS.MANAGE(nextQuery),
        queryFn: () => applicationApi.listApprovals(nextQuery),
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

  const invalidateAll = useCallback(
    () => queryClient.invalidateQueries({ queryKey: APPLICATION_QUERY_KEYS.ALL }),
    [queryClient],
  )

  const handleApprove = async (id: string) => {
    setProcessingId(id)
    try {
      await applicationApi.approve(id)
      toast.success(SUCCESS.APPROVE)
      await invalidateAll()
    } catch (error) {
      const err = error as { response?: { data?: { error?: { message?: string } } } }
      toast.error(err.response?.data?.error?.message ?? ERRORS.APPROVE_FAILED)
    } finally {
      setProcessingId(null)
    }
  }

  const handleReject = async (id: string, reason: string) => {
    setProcessingId(id)
    try {
      await applicationApi.reject(id, reason)
      toast.success(SUCCESS.REJECT)
      await invalidateAll()
    } catch (error) {
      const err = error as { response?: { data?: { error?: { message?: string } } } }
      toast.error(err.response?.data?.error?.message ?? ERRORS.REJECT_FAILED)
    } finally {
      setProcessingId(null)
    }
  }

  const handleSwapConfirm = async (id: string) => {
    setProcessingId(id)
    try {
      await applicationApi.swapConfirm(id)
      toast.success(SUCCESS.SWAP_CONFIRM)
      await invalidateAll()
    } catch (error) {
      const err = error as { response?: { data?: { error?: { message?: string } } } }
      toast.error(err.response?.data?.error?.message ?? ERRORS.SWAP_CONFIRM_FAILED)
    } finally {
      setProcessingId(null)
    }
  }

  const handleSwapReject = async (id: string, reason: string) => {
    setProcessingId(id)
    try {
      await applicationApi.swapReject(id, reason)
      toast.success(SUCCESS.SWAP_REJECT)
      await invalidateAll()
    } catch (error) {
      const err = error as { response?: { data?: { error?: { message?: string } } } }
      toast.error(err.response?.data?.error?.message ?? ERRORS.SWAP_REJECT_FAILED)
    } finally {
      setProcessingId(null)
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
    processingId,
    handleApprove,
    handleReject,
    handleSwapConfirm,
    handleSwapReject,
  }
}
