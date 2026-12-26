import { QUERY_PARAMS, SYSTEM_CONFIG } from "@/config/system.config"
import {
  useBackgroundCheckStats,
  useBackgroundChecks,
  useCompleteBackgroundCheck,
  useStartBackgroundCheck,
} from "@/hooks/recruitment/use-recruitment-queries"
import { usePermission } from "@/hooks/use-permission"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { backgroundCheckApi } from "@/lib/api/recruitment.api"
import type { IBackgroundCheck } from "@/types/recruitment.types"

import { useCallback, useMemo, useState } from "react"

import { useQueryClient } from "@tanstack/react-query"

export interface IUseBackgroundChecksManagementReturn {
  activeTab: string
  setActiveTab: (tab: string) => void
  handleTabHover: (tab: string) => void
  keyword: string
  handleSearch: (val: string) => void
  page: number
  setPage: (page: number) => void
  pageSize: number
  handlePageSizeChange: (size: number) => void
  selectedBgc: IBackgroundCheck | null
  viewBgcOpen: boolean
  setViewBgcOpen: (open: boolean) => void
  handleViewDetails: (bgc: IBackgroundCheck) => void
  backgroundChecks: IBackgroundCheck[]
  filteredChecks: IBackgroundCheck[]
  isLoading: boolean
  isFetching: boolean
  totalItems: number
  totalPages: number
  tabCounts: Record<string, number | undefined>
  hasPermission: (permission: string) => boolean
  startBgc: ReturnType<typeof useStartBackgroundCheck>
  completeBgc: ReturnType<typeof useCompleteBackgroundCheck>
}

/**
 * Hook managing URL-synced server-side pagination, status tabs with hover prefetch,
 * search, and modal dialogs for BackgroundChecksPage.
 */
export function useBackgroundChecksManagement(): IUseBackgroundChecksManagementReturn {
  const { hasPermission } = usePermission()
  const queryClient = useQueryClient()
  const {
    page,
    setPage,
    pageSize,
    setPageSize: handlePageSizeChange,
    search: keyword,
    setSearch: handleSearch,
    activeTab,
    setActiveTab,
  } = useTableUrlState({
    defaultPageSize: SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT,
    tabParamKey: QUERY_PARAMS.STATUS,
  })
  const [selectedBgc, setSelectedBgc] = useState<IBackgroundCheck | null>(null)
  const [viewBgcOpen, setViewBgcOpen] = useState(false)

  const handleViewDetails = useCallback((bgc: IBackgroundCheck) => {
    setSelectedBgc(bgc)
    setViewBgcOpen(true)
  }, [])

  const { data, isLoading, isFetching } = useBackgroundChecks({
    status: activeTab !== "all" ? activeTab : undefined,
    search: keyword.trim() || undefined,
    page,
    pageSize,
  })
  const { data: stats } = useBackgroundCheckStats()

  const startBgc = useStartBackgroundCheck()
  const completeBgc = useCompleteBackgroundCheck()

  const backgroundChecks = useMemo(() => data?.data ?? [], [data?.data])
  const meta = data?.meta

  const tabCounts = useMemo<Record<string, number | undefined>>(
    () => ({
      all: stats?.total ?? 0,
      ...(stats?.byStatus ?? {}),
    }),
    [stats],
  )

  const handleTabHover = useCallback(
    (tabId: string) => {
      const nextQuery = {
        status: tabId !== "all" ? tabId : undefined,
        search: keyword.trim() || undefined,
        page: 1,
        pageSize,
      }
      void queryClient.prefetchQuery({
        queryKey: ["recruitment", "background-checks", nextQuery],
        queryFn: () => backgroundCheckApi.list(nextQuery),
      })
    },
    [keyword, pageSize, queryClient],
  )

  const totalPages = meta ? Math.max(1, Math.ceil(meta.total / pageSize)) : 1
  const totalItems = meta?.total ?? backgroundChecks.length

  return {
    activeTab,
    setActiveTab,
    handleTabHover,
    keyword,
    handleSearch,
    page,
    setPage,
    pageSize,
    handlePageSizeChange,
    selectedBgc,
    viewBgcOpen,
    setViewBgcOpen,
    handleViewDetails,
    backgroundChecks,
    filteredChecks: backgroundChecks,
    isLoading,
    isFetching,
    totalItems,
    totalPages,
    tabCounts,
    hasPermission,
    startBgc,
    completeBgc,
  }
}
