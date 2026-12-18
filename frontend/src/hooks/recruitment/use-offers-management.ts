import type { IDataTableTabItem } from "@/components/common"
import { RECRUITMENT_OFFER_STATUS, getOfferStatusLabel } from "@/config/entities/recruitment.config"
import { useOffers, useSendOffer } from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import type { IRecruitmentOffer } from "@/types/recruitment.types"

import { useCallback, useMemo, useState } from "react"

const OFFER_TAB_IDS = [
  "all",
  RECRUITMENT_OFFER_STATUS.DRAFT,
  RECRUITMENT_OFFER_STATUS.SENT,
  RECRUITMENT_OFFER_STATUS.ACCEPTED,
  RECRUITMENT_OFFER_STATUS.DECLINED,
  RECRUITMENT_OFFER_STATUS.RESCINDED,
  RECRUITMENT_OFFER_STATUS.EXPIRED,
] as const

export interface IUseOffersManagementReturn {
  page: number
  setPage: (page: number) => void
  pageSize: number
  handlePageSizeChange: (size: number) => void
  keyword: string
  handleSearch: (val: string) => void
  activeTab: string
  hasActiveFilters: boolean
  tabsConfig: {
    items: IDataTableTabItem[]
    activeTab: string
    onTabChange: (id: string) => void
  }
  selectedOffer: IRecruitmentOffer | null
  viewOfferOpen: boolean
  setViewOfferOpen: (open: boolean) => void
  handleViewDetails: (offer: IRecruitmentOffer) => void
  filteredOffers: IRecruitmentOffer[]
  isLoading: boolean
  totalItems: number
  totalPages: number
  hasPermission: (permission: string) => boolean
  sendOffer: ReturnType<typeof useSendOffer>
}

/**
 * Custom hook managing state, pagination, tab filtering, and view modals for OffersPage.
 * Decouples state from UI presentation per Tier 1 orchestration rules.
 */
export function useOffersManagement(): IUseOffersManagementReturn {
  const { t } = useLocale()
  const { hasPermission } = usePermission()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [keyword, setKeyword] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [selectedOffer, setSelectedOffer] = useState<IRecruitmentOffer | null>(null)
  const [viewOfferOpen, setViewOfferOpen] = useState(false)

  const handleViewDetails = useCallback((offer: IRecruitmentOffer) => {
    setSelectedOffer(offer)
    setViewOfferOpen(true)
  }, [])

  const handleSearch = useCallback((val: string) => {
    setKeyword(val)
    setPage(1)
  }, [])

  const handleTabChange = useCallback((tab: string) => {
    setActiveTab(tab)
    setPage(1)
  }, [])

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size)
    setPage(1)
  }, [])

  const { data, isLoading } = useOffers({ page, pageSize })
  const sendOffer = useSendOffer()

  const offers = useMemo(() => data?.data ?? [], [data?.data])
  const meta = data?.meta

  const tabCounts = useMemo(() => {
    const counts = new Map<string, number>([["all", offers.length]])
    for (const offer of offers) {
      counts.set(offer.status, (counts.get(offer.status) ?? 0) + 1)
    }
    return counts
  }, [offers])

  const tabsConfig = useMemo(
    () => ({
      items: OFFER_TAB_IDS.map((tabId) => ({
        id: tabId,
        label:
          tabId === "all"
            ? t("recruitment:interviewsOffers.offersPage.tabs.all")
            : getOfferStatusLabel(tabId),
        count: tabCounts.get(tabId) ?? 0,
      })),
      activeTab,
      onTabChange: handleTabChange,
    }),
    [activeTab, tabCounts, handleTabChange, t],
  )

  const filteredOffers = useMemo(() => {
    return offers.filter((offer) => {
      if (activeTab !== "all" && offer.status !== activeTab) return false

      const searchStr = keyword.toLowerCase().trim()
      if (!searchStr) return true

      const candidateName = (offer.candidateName ?? offer.candidate?.fullName ?? "").toLowerCase()
      const jobTitle = (offer.jobTitle ?? "").toLowerCase()
      const department = (offer.department ?? "").toLowerCase()

      return (
        candidateName.includes(searchStr) ||
        jobTitle.includes(searchStr) ||
        department.includes(searchStr)
      )
    })
  }, [offers, activeTab, keyword])

  const hasActiveFilters = activeTab !== "all" || keyword.trim().length > 0
  const totalItems = meta?.total ?? filteredOffers.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))

  return {
    page,
    setPage,
    pageSize,
    handlePageSizeChange,
    keyword,
    handleSearch,
    activeTab,
    hasActiveFilters,
    tabsConfig,
    selectedOffer,
    viewOfferOpen,
    setViewOfferOpen,
    handleViewDetails,
    filteredOffers,
    isLoading,
    totalItems,
    totalPages,
    hasPermission,
    sendOffer,
  }
}
