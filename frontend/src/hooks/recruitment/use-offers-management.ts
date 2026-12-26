import type { IDataTableTabItem } from "@/components/common"
import { RECRUITMENT_OFFER_STATUS, getOfferStatusLabel } from "@/config/entities/recruitment.config"
import { QUERY_PARAMS, SYSTEM_CONFIG } from "@/config/system.config"
import { useOfferStats, useOffers, useSendOffer } from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { offerApi } from "@/lib/api/recruitment.api"
import type { IRecruitmentOffer } from "@/types/recruitment.types"

import { useCallback, useMemo, useState } from "react"

import { useQueryClient } from "@tanstack/react-query"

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
    onTabHover: (id: string) => void
  }
  selectedOffer: IRecruitmentOffer | null
  viewOfferOpen: boolean
  setViewOfferOpen: (open: boolean) => void
  handleViewDetails: (offer: IRecruitmentOffer) => void
  filteredOffers: IRecruitmentOffer[]
  isLoading: boolean
  isFetching: boolean
  totalItems: number
  totalPages: number
  hasPermission: (permission: string) => boolean
  sendOffer: ReturnType<typeof useSendOffer>
}

/**
 * Custom hook managing URL-synced server-side pagination, status tabs with hover prefetch,
 * search, and detail modals for OffersPage.
 */
export function useOffersManagement(): IUseOffersManagementReturn {
  const { t } = useLocale()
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
    setActiveTab: handleTabChange,
  } = useTableUrlState({
    defaultPageSize: SYSTEM_CONFIG.PAGINATION.MEDIUM_LIMIT,
    tabParamKey: QUERY_PARAMS.STATUS,
  })
  const [selectedOffer, setSelectedOffer] = useState<IRecruitmentOffer | null>(null)
  const [viewOfferOpen, setViewOfferOpen] = useState(false)

  const handleViewDetails = useCallback((offer: IRecruitmentOffer) => {
    setSelectedOffer(offer)
    setViewOfferOpen(true)
  }, [])

  const { data, isLoading, isFetching } = useOffers({
    status: activeTab !== "all" ? activeTab : undefined,
    search: keyword.trim() || undefined,
    page,
    pageSize,
  })
  const { data: stats } = useOfferStats()
  const sendOffer = useSendOffer()

  const offers = useMemo(() => data?.data ?? [], [data?.data])
  const meta = data?.meta

  const handleTabHover = useCallback(
    (tabId: string) => {
      const nextQuery = {
        status: tabId !== "all" ? tabId : undefined,
        search: keyword.trim() || undefined,
        page: 1,
        pageSize,
      }
      void queryClient.prefetchQuery({
        queryKey: ["recruitment", "offers", nextQuery],
        queryFn: () => offerApi.list(nextQuery),
      })
    },
    [keyword, pageSize, queryClient],
  )

  const tabsConfig = useMemo(
    () => ({
      items: OFFER_TAB_IDS.map((tabId) => ({
        id: tabId,
        label:
          tabId === "all"
            ? t("recruitment:interviewsOffers.offersPage.tabs.all")
            : getOfferStatusLabel(tabId),
        count:
          tabId === "all"
            ? (stats?.total ?? 0)
            : (((stats?.byStatus ? Reflect.get(stats.byStatus, tabId) : 0) as number | undefined) ??
              0),
      })),
      activeTab,
      onTabChange: handleTabChange,
      onTabHover: handleTabHover,
    }),
    [activeTab, stats, handleTabChange, handleTabHover, t],
  )

  const hasActiveFilters = activeTab !== "all" || keyword.trim().length > 0
  const totalItems = meta?.total ?? offers.length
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
    filteredOffers: offers,
    isLoading,
    isFetching,
    totalItems,
    totalPages,
    hasPermission,
    sendOffer,
  }
}
