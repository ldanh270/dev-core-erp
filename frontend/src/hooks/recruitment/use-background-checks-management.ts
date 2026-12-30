import type { IDataTableColumn } from "@/components/common"
import { getBackgroundChecksColumns } from "@/components/features/recruitment/background-checks-columns"
import { BGC_STATUS, getBgcStatusLabel } from "@/config/entities/recruitment.config"
import { QUERY_PARAMS, SYSTEM_CONFIG } from "@/config/system.config"
import {
  useBackgroundCheckStats,
  useBackgroundChecks,
  useCompleteBackgroundCheck,
  useStartBackgroundCheck,
} from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { backgroundCheckApi } from "@/lib/api/recruitment.api"
import type { IBackgroundCheck } from "@/types/recruitment.types"

import { useCallback, useMemo, useState } from "react"

import { useQueryClient } from "@tanstack/react-query"

/** Tab bar configuration returned by `useBackgroundChecksManagement`. */
export interface IBackgroundChecksTabsConfig {
  items: { id: string; label: string; count: number }[]
  activeTab: string
  onTabChange: (id: string) => void
  onTabHover: (id: string) => void
}

/** Return contract for `useBackgroundChecksManagement`. */
export interface IUseBackgroundChecksManagementReturn {
  t: ReturnType<typeof useLocale>["t"]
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
  handleCloseDetailDrawer: () => void
  backgroundChecks: IBackgroundCheck[]
  filteredChecks: IBackgroundCheck[]
  columns: IDataTableColumn<IBackgroundCheck>[]
  tabsConfig: IBackgroundChecksTabsConfig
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
 * Manages URL-synced pagination, status tabs with hover prefetch, localized table columns,
 * search filters, permission gates, and detail drawer state for `BackgroundChecksPage`.
 *
 * @returns Table columns, tab configuration, query state, mutation handles, and view callbacks.
 */
export function useBackgroundChecksManagement(): IUseBackgroundChecksManagementReturn {
  const { t, locale } = useLocale()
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

  const handleCloseDetailDrawer = useCallback(() => {
    setViewBgcOpen(false)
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

  const canStart = hasPermission("recruitment.bgc.start")
  const canComplete = hasPermission("recruitment.bgc.complete")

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

  const columns = useMemo(
    () =>
      getBackgroundChecksColumns({
        onViewDetails: handleViewDetails,
        onStart: (id: string) => {
          startBgc.mutate(id)
        },
        onComplete: (id: string, passed: boolean) => {
          completeBgc.mutate({ id, data: { passed } })
        },
        canStart,
        canComplete,
        isStarting: startBgc.isPending,
        isCompleting: completeBgc.isPending,
        lng: locale,
      }),
    [handleViewDetails, startBgc, completeBgc, canStart, canComplete, locale],
  )

  const tabsConfig = useMemo<IBackgroundChecksTabsConfig>(() => {
    const tabDefinitions = [
      { id: "all", label: t("recruitment:candidatesKanban.backgroundChecks.tabs.all") },
      { id: BGC_STATUS.PENDING, label: getBgcStatusLabel(BGC_STATUS.PENDING) },
      { id: BGC_STATUS.IN_PROGRESS, label: getBgcStatusLabel(BGC_STATUS.IN_PROGRESS) },
      { id: BGC_STATUS.PASSED, label: getBgcStatusLabel(BGC_STATUS.PASSED) },
      { id: BGC_STATUS.FAILED, label: getBgcStatusLabel(BGC_STATUS.FAILED) },
    ]
    return {
      items: tabDefinitions.map((tab) => ({
        id: tab.id,
        label: tab.label,
        count: (Reflect.get(tabCounts, tab.id) as number | undefined) ?? 0,
      })),
      activeTab,
      onTabChange: (id: string) => {
        setActiveTab(id)
      },
      onTabHover: handleTabHover,
    }
  }, [activeTab, tabCounts, setActiveTab, handleTabHover, t])

  const totalPages = meta ? Math.max(1, Math.ceil(meta.total / pageSize)) : 1
  const totalItems = meta?.total ?? backgroundChecks.length

  return {
    t,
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
    handleCloseDetailDrawer,
    backgroundChecks,
    filteredChecks: backgroundChecks,
    columns,
    tabsConfig,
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
