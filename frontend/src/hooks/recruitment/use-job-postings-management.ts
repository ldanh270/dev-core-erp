import { POSTING_STATUS } from "@/config/entities/recruitment.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useJobPostings, useRequisitions } from "@/hooks/recruitment/use-recruitment-queries"
import { usePermission } from "@/hooks/use-permission"
import { i18n } from "@/i18n"
import type { SupportedLocale } from "@/i18n/i18n.constants"
import type { IJobPosting } from "@/types/recruitment.types"

import { useCallback, useMemo, useState } from "react"

import { useNavigate, useSearchParams } from "react-router-dom"

export const JOB_POSTING_TAB_IDS = [
  "all",
  POSTING_STATUS.OPEN,
  POSTING_STATUS.CLOSED,
  POSTING_STATUS.DRAFT,
] as const

export type JobPostingTabId = (typeof JOB_POSTING_TAB_IDS)[number]

/** Returns the localized display label for a recruitment posting channel key. */
export function getPostingChannelLabel(value: string, locale?: SupportedLocale): string {
  const lngOptions: { lng?: SupportedLocale } = locale ? { lng: locale } : {}
  switch (value.toUpperCase()) {
    case "LINKEDIN":
      return i18n.t("recruitment:postingsIntake.channels.LINKEDIN", lngOptions)
    case "FACEBOOK":
      return i18n.t("recruitment:postingsIntake.channels.FACEBOOK", lngOptions)
    case "GOOGLE_FORM":
      return i18n.t("recruitment:postingsIntake.channels.GOOGLE_FORM", lngOptions)
    case "COMPANY_WEBSITE":
      return i18n.t("recruitment:postingsIntake.channels.COMPANY_WEBSITE", lngOptions)
    case "AGENCY":
      return i18n.t("recruitment:postingsIntake.channels.AGENCY", lngOptions)
    case "REFERRAL":
      return i18n.t("recruitment:postingsIntake.channels.REFERRAL", lngOptions)
    case "OTHER":
      return i18n.t("recruitment:postingsIntake.channels.OTHER", lngOptions)
    default:
      return value
  }
}

/** Returns the localized display label for a job posting status value. */
export function getPostingStatusLabel(status: string, locale?: SupportedLocale): string {
  const lngOptions: { lng?: SupportedLocale } = locale ? { lng: locale } : {}
  switch (status) {
    case POSTING_STATUS.OPEN:
      return i18n.t("recruitment:postingsIntake.postingStatuses.OPEN", lngOptions)
    case POSTING_STATUS.CLOSED:
      return i18n.t("recruitment:postingsIntake.postingStatuses.CLOSED", lngOptions)
    case POSTING_STATUS.PAUSED:
      return i18n.t("recruitment:postingsIntake.postingStatuses.PAUSED", lngOptions)
    case POSTING_STATUS.ARCHIVED:
      return i18n.t("recruitment:postingsIntake.postingStatuses.ARCHIVED", lngOptions)
    default:
      return i18n.t("recruitment:postingsIntake.postingStatuses.DRAFT", lngOptions)
  }
}

/**
 * Custom hook to encapsulate JobPostingsPage state, search, tabs, permissions, and modals.
 * Adheres strictly to Single Responsibility Principle (SRP).
 */
export function useJobPostingsManagement() {
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const [keyword, setKeyword] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<number>(SYSTEM_CONFIG.PAGINATION.MEDIUM_LIMIT)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [initialRequisitionId, setInitialRequisitionId] = useState<string | undefined>(
    params.get("reqId") ?? undefined,
  )

  const { hasPermission } = usePermission()
  const canManage = hasPermission("recruitment.posting.manage")

  const { data: requisitionsData } = useRequisitions({ status: "APPROVED" })
  const requisitions = requisitionsData?.data ?? []
  const { data: postings = [], isLoading } = useJobPostings()

  const handleOpenWorkspace = useCallback(
    (posting: IJobPosting) => {
      sessionStorage.setItem(SYSTEM_CONFIG.STORAGE_KEYS.ACTIVE_JOB_POSTING_ID, posting.id)
      navigate(`/recruitment/job-postings/${posting.id}/overview`)
    },
    [navigate],
  )

  const handleCreateNew = useCallback(() => {
    setInitialRequisitionId(undefined)
    setCreateModalOpen(true)
  }, [])

  const handleSearch = useCallback((val: string) => {
    setKeyword(val)
    setPage(1)
  }, [])

  const handleTabChange = useCallback((tabId: string) => {
    setActiveTab(tabId)
    setPage(1)
  }, [])

  const tabCounts = useMemo(() => {
    return {
      all: postings.length,
      [POSTING_STATUS.OPEN]: postings.filter((p) => p.status === POSTING_STATUS.OPEN).length,
      [POSTING_STATUS.CLOSED]: postings.filter((p) => p.status === POSTING_STATUS.CLOSED).length,
      [POSTING_STATUS.DRAFT]: postings.filter((p) => p.status === POSTING_STATUS.DRAFT).length,
    }
  }, [postings])

  const filteredPostings = useMemo(() => {
    return postings.filter((item) => {
      const matchTab = activeTab === "all" || item.status === activeTab
      const matchSearch =
        !keyword ||
        item.requisition?.title?.toLowerCase().includes(keyword.toLowerCase()) ||
        item.channel.toLowerCase().includes(keyword.toLowerCase()) ||
        item.sourceCode.toLowerCase().includes(keyword.toLowerCase())
      return matchTab && matchSearch
    })
  }, [postings, activeTab, keyword])

  const totalPages = Math.ceil(filteredPostings.length / pageSize) || 1
  const safeCurrentPage = Math.min(Math.max(page, 1), totalPages)

  const handlePageSizeChange = useCallback((nextSize: number) => {
    setPageSize(nextSize)
    setPage(1)
  }, [])

  const paginatedPostings = useMemo(() => {
    return filteredPostings.slice((safeCurrentPage - 1) * pageSize, safeCurrentPage * pageSize)
  }, [filteredPostings, safeCurrentPage, pageSize])

  return {
    postings: paginatedPostings,
    rawPostings: postings,
    requisitions,
    isLoading,
    canManage,
    keyword,
    totalItems: filteredPostings.length,
    totalPages,
    currentPage: safeCurrentPage,
    setCurrentPage: setPage,
    pageSize,
    setPageSize: handlePageSizeChange,
    activeTab,
    tabCounts,
    createModalOpen,
    setCreateModalOpen,
    initialRequisitionId,
    handleOpenWorkspace,
    handleCreateNew,
    handleSearch,
    handleTabChange,
  }
}
