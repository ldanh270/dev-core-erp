import {
  useBackgroundCheckStats,
  useBackgroundChecks,
  useCompleteBackgroundCheck,
  useStartBackgroundCheck,
} from "@/hooks/recruitment/use-recruitment-queries"
import { usePermission } from "@/hooks/use-permission"
import type { IBackgroundCheck } from "@/types/recruitment.types"

import { useCallback, useMemo, useState } from "react"

export interface IUseBackgroundChecksManagementReturn {
  activeTab: string
  setActiveTab: (tab: string) => void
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
 * Hook managing server-side pagination, status tabs, search, and modal dialogs for BackgroundChecksPage.
 * Uses `useBackgroundCheckStats` so tab badges remain accurate and never flash to zero on tab switch.
 */
export function useBackgroundChecksManagement(): IUseBackgroundChecksManagementReturn {
  const { hasPermission } = usePermission()
  const [activeTab, setActiveTab] = useState("all")
  const [keyword, setKeyword] = useState("")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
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

  const handleSearch = useCallback((val: string) => {
    setKeyword(val)
    setPage(1)
  }, [])

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size)
    setPage(1)
  }, [])

  const totalPages = meta ? Math.max(1, Math.ceil(meta.total / pageSize)) : 1
  const totalItems = meta?.total ?? backgroundChecks.length

  return {
    activeTab,
    setActiveTab,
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
