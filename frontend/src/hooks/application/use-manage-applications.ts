import { APPLICATION_STATUS } from "@/config/entities/attendance.config"
import { APPLICATION_MESSAGES } from "@/config/messages/application.message"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { APPLICATION_QUERY_KEYS, type StatusFilter } from "@/hooks/application/use-my-applications"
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

/** Fetches and manages applications assigned to the current approver via TanStack Query. */
export function useManageApplications(enabled: boolean = true): IUseManageApplicationsReturn {
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(APPLICATION_STATUS.PENDING)
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [keyword, setKeyword] = useState<string>("")
  const [page, setPage] = useState<number>(SYSTEM_CONFIG.PAGINATION.DEFAULT_PAGE)
  const [pageSize, setPageSize] = useState<number>(SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT)
  const [processingId, setProcessingId] = useState<string | null>(null)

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
