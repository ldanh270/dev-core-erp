import { SYSTEM_CONFIG } from "@/config/system.config"
import { useCandidates } from "@/hooks/recruitment/use-recruitment-queries"
import { usePermission } from "@/hooks/use-permission"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { routerNavigate } from "@/lib/router-navigator"
import type { ICandidate } from "@/types/recruitment.types"

import { useCallback, useState } from "react"

/**
 * Manages candidates directory state, URL-synced server-side search/pagination,
 * and view navigation to preserve Tier 1 separation of concerns.
 */
export function useCandidatesManagement() {
  const {
    page,
    setPage,
    pageSize,
    setPageSize: handlePageSizeChange,
    search: keyword,
    setSearch: handleSearch,
  } = useTableUrlState({
    defaultPageSize: SYSTEM_CONFIG.PAGINATION.MEDIUM_LIMIT,
  })
  const [selectedCandidate, setSelectedCandidate] = useState<ICandidate | null>(null)
  const [viewCandidateOpen, setViewCandidateOpen] = useState(false)
  const { hasPermission } = usePermission()

  const { data, isLoading, isFetching } = useCandidates({
    search: keyword.trim() || undefined,
    page,
    pageSize,
  })

  const candidates = data?.data ?? []
  const meta = data?.meta

  const handleViewDetails = useCallback((candidate: ICandidate) => {
    const appId = (candidate as { applications?: Array<{ id: string }> }).applications?.[0]?.id
    if (appId) {
      routerNavigate(`/recruitment/applications/${appId}`)
    } else {
      setSelectedCandidate(candidate)
      setViewCandidateOpen(true)
    }
  }, [])

  const totalPages = meta ? Math.max(1, Math.ceil(meta.total / pageSize)) : 1
  const totalItems = meta?.total ?? candidates.length

  return {
    page,
    setPage,
    pageSize,
    handlePageSizeChange,
    keyword,
    handleSearch,
    candidates,
    isLoading,
    isFetching,
    totalItems,
    totalPages,
    selectedCandidate,
    viewCandidateOpen,
    setViewCandidateOpen,
    hasPermission,
    handleViewDetails,
  }
}
