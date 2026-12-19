import { APPLICATION_STATUS } from "@/config/entities/attendance.config"
import { APPLICATION_MESSAGES } from "@/config/messages/application.message"
import {
  type IApplicationListItem,
  type IListApplicationsQuery,
  applicationApi,
} from "@/lib/api/application.api"
import { toast } from "@/lib/toast"

import { useCallback, useEffect, useRef, useState } from "react"

const { ERRORS, SUCCESS } = APPLICATION_MESSAGES

export type StatusFilter = "all" | (typeof APPLICATION_STATUS)[keyof typeof APPLICATION_STATUS]

interface IUseMyApplicationsReturn {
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
  stats: {
    pending: number
    approved: number
    rejected: number
    cancelled: number
    total: number
  }
  cancellingId: string | null
  handleCancel: (id: string) => Promise<void>
}

/** Fetches and manages applications submitted by the current employee. */
export function useMyApplications(enabled: boolean = true): IUseMyApplicationsReturn {
  const [applications, setApplications] = useState<IApplicationListItem[]>([])
  const [isLoading, setIsLoading] = useState(enabled)
  const [prevEnabled, setPrevEnabled] = useState(enabled)

  if (enabled !== prevEnabled) {
    setPrevEnabled(enabled)
    setIsLoading(enabled)
  }

  const [isRefreshing, setIsRefreshing] = useState(false)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [keyword, setKeyword] = useState<string>("")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [cancellingId, setCancellingId] = useState<string | null>(null)
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
    total: 0,
  })
  const activeRef = useRef(true)

  const fetchApplications = useCallback(
    async (isInitial = false) => {
      if (!isInitial) {
        setIsRefreshing(true)
      }

      try {
        // Backend query schema uses "pageSize" (not "limit") with .strict()
        const query: IListApplicationsQuery = {
          page,
          pageSize,
        }

        if (statusFilter !== "all") query.status = statusFilter
        if (typeFilter !== "all") query.type = typeFilter
        if (keyword.trim() !== "") query.keyword = keyword.trim()

        const { data, meta } = await applicationApi.listMine(query)

        if (!activeRef.current) return

        setApplications(data)
        if (meta) {
          // Backend returns "totalPages" in meta
          setTotalPages(meta.totalPages ?? 1)
          setTotal(meta.total ?? data.length)
          setStats(meta.stats)
        }
      } catch (error) {
        const err = error as { response?: { data?: { error?: { message?: string } } } }
        toast.error(err.response?.data?.error?.message ?? ERRORS.FETCH_LIST_FAILED)
      } finally {
        if (activeRef.current) {
          setIsLoading(false)
          setIsRefreshing(false)
        }
      }
    },
    [statusFilter, typeFilter, keyword, page, pageSize],
  )

  useEffect(() => {
    if (!enabled) return

    activeRef.current = true
    const timer = setTimeout(() => {
      if (activeRef.current) {
        void fetchApplications(false)
      }
    }, 0)
    return () => {
      activeRef.current = false
      clearTimeout(timer)
    }
  }, [fetchApplications, enabled])

  const refetch = useCallback(() => {
    fetchApplications(false)
  }, [fetchApplications])

  const handleCancel = async (id: string) => {
    setCancellingId(id)
    try {
      await applicationApi.cancel(id)
      toast.success(SUCCESS.CANCEL)
      refetch()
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
    refetch,
    stats,
    cancellingId,
    handleCancel,
  }
}
