import { getJobPostingsColumns } from "@/components/features/recruitment/job-postings-columns"
import { POSTING_STATUS } from "@/config/entities/recruitment.config"
import { QUERY_PARAMS, SYSTEM_CONFIG } from "@/config/system.config"
import { useJobPostings, useRequisitions } from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { i18n } from "@/i18n"
import type { SupportedLocale } from "@/i18n/i18n.constants"
import type { IJobPosting } from "@/types/recruitment.types"

import { useCallback, useMemo, useState } from "react"

import { useNavigate } from "react-router-dom"

/** Ordered status tab identifiers rendered on `JobPostingsPage`. */
export const JOB_POSTING_TAB_IDS = [
  "all",
  POSTING_STATUS.OPEN,
  POSTING_STATUS.CLOSED,
  POSTING_STATUS.DRAFT,
] as const

/** Union of valid status tab identifiers for `JobPostingsPage`. */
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
 * Encapsulates `JobPostingsPage` URL-synced filters, client pagination, localized columns,
 * status tab configuration, permissions, workspace navigation, and create-dialog state.
 *
 * @returns Translation helper, paginated postings, columns, tab config, modal state, and callbacks.
 */
export function useJobPostingsManagement() {
  const { t, locale } = useLocale()
  const navigate = useNavigate()
  const {
    page,
    setPage,
    pageSize,
    setPageSize: handlePageSizeChange,
    search: keyword,
    setSearch: handleSearch,
    activeTab,
    setActiveTab: handleTabChange,
    getParam,
  } = useTableUrlState({
    defaultPageSize: SYSTEM_CONFIG.PAGINATION.MEDIUM_LIMIT,
    tabParamKey: QUERY_PARAMS.STATUS,
  })
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [initialRequisitionId, setInitialRequisitionId] = useState<string | undefined>(
    () => getParam("reqId") || undefined,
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

  const paginatedPostings = useMemo(() => {
    return filteredPostings.slice((safeCurrentPage - 1) * pageSize, safeCurrentPage * pageSize)
  }, [filteredPostings, safeCurrentPage, pageSize])

  const columns = useMemo(
    () => getJobPostingsColumns(handleOpenWorkspace, locale),
    [handleOpenWorkspace, locale],
  )

  const tabsConfig = useMemo(() => {
    const getTabMeta = (tabId: JobPostingTabId) => {
      switch (tabId) {
        case POSTING_STATUS.OPEN:
          return {
            label: t("recruitment:postingsIntake.postingsList.tabs.open"),
            count: tabCounts[POSTING_STATUS.OPEN],
          }
        case POSTING_STATUS.CLOSED:
          return {
            label: t("recruitment:postingsIntake.postingsList.tabs.closed"),
            count: tabCounts[POSTING_STATUS.CLOSED],
          }
        case POSTING_STATUS.DRAFT:
          return {
            label: t("recruitment:postingsIntake.postingsList.tabs.draft"),
            count: tabCounts[POSTING_STATUS.DRAFT],
          }
        default:
          return {
            label: t("recruitment:postingsIntake.postingsList.tabs.all"),
            count: tabCounts.all,
          }
      }
    }

    return {
      items: JOB_POSTING_TAB_IDS.map((tabId) => {
        const meta = getTabMeta(tabId)
        return {
          id: tabId,
          label: meta.label,
          count: meta.count,
        }
      }),
      activeTab,
      onTabChange: handleTabChange,
    }
  }, [tabCounts, activeTab, handleTabChange, t])

  return {
    t,
    postings: paginatedPostings,
    rawPostings: postings,
    requisitions,
    columns,
    tabsConfig,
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
