import {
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
  totalItems: number
  totalPages: number
  tabCounts: Record<string, number | undefined>
  hasPermission: (permission: string) => boolean
  startBgc: ReturnType<typeof useStartBackgroundCheck>
  completeBgc: ReturnType<typeof useCompleteBackgroundCheck>
}

/**
 * Hook managing state, filtering, tab counts, pagination, and modal dialogs for BackgroundChecksPage.
 * Adheres to Tier 1 separation of concerns: keeps page components purely declarative.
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

  const { data, isLoading } = useBackgroundChecks({
    status: activeTab !== "all" ? activeTab : undefined,
    page,
    pageSize,
  })

  const startBgc = useStartBackgroundCheck()
  const completeBgc = useCompleteBackgroundCheck()

  const backgroundChecks = useMemo(() => data?.data ?? [], [data?.data])
  const meta = data?.meta

  const tabCounts = useMemo(() => {
    const counts: Record<string, number | undefined> = { all: backgroundChecks.length }
    for (const item of backgroundChecks) {
      counts[item.status] = (counts[item.status] || 0) + 1
    }
    return counts
  }, [backgroundChecks])

  const filteredChecks = useMemo(() => {
    return backgroundChecks.filter((bgc) => {
      const searchStr = keyword.toLowerCase().trim()
      if (!searchStr) return true
      const candidateName = (bgc.candidateName || "").toLowerCase()
      const candidateEmail = (bgc.candidateEmail || "").toLowerCase()
      const verifiedByName = (bgc.checkedBy?.fullName || bgc.verifiedByName || "").toLowerCase()
      return (
        candidateName.includes(searchStr) ||
        candidateEmail.includes(searchStr) ||
        verifiedByName.includes(searchStr)
      )
    })
  }, [backgroundChecks, keyword])

  const handleSearch = useCallback((val: string) => {
    setKeyword(val)
    setPage(1)
  }, [])

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size)
    setPage(1)
  }, [])

  const totalPages = meta ? Math.max(1, Math.ceil(meta.total / pageSize)) : 1
  const totalItems = meta?.total ?? filteredChecks.length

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
    filteredChecks,
    isLoading,
    totalItems,
    totalPages,
    tabCounts,
    hasPermission,
    startBgc,
    completeBgc,
  }
}
