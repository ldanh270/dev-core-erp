import { DataTablePage } from "@/components/common"
import { OfferDetailContent } from "@/components/features/recruitment/OfferDetailContent"
import { OfferDetailTitle } from "@/components/features/recruitment/OfferDetailTitle"
import { getOffersColumns } from "@/components/features/recruitment/offers-columns"
import { ROUTES } from "@/config/routes.config"
import { useOffersManagement } from "@/hooks/recruitment/use-offers-management"
import { useLocale } from "@/hooks/use-locale"
import { routerNavigate } from "@/lib/router-navigator"
import type { IRecruitmentOffer } from "@/types/recruitment.types"

import { useMemo } from "react"

import { FileCheck, Plus } from "lucide-react"

/**
 * Tier 2 Page Orchestrator for Recruitment Offers.
 * Connects useOffersManagement hook with DataTablePage and ViewOfferDialog.
 */
export default function OffersPage() {
  const { t, locale } = useLocale()
  const {
    page,
    setPage,
    pageSize,
    handlePageSizeChange,
    keyword,
    handleSearch,
    hasActiveFilters,
    tabsConfig,
    selectedOffer,
    viewOfferOpen,
    setViewOfferOpen,
    handleViewDetails,
    filteredOffers,
    isLoading,
    isFetching,
    totalItems,
    totalPages,
    hasPermission,
    sendOffer,
  } = useOffersManagement()

  const canManage = hasPermission("recruitment.create")

  const columns = useMemo(
    () =>
      getOffersColumns({
        onViewDetails: handleViewDetails,
        onSendOffer: (id: string) => {
          sendOffer.mutate(id)
        },
        canManage,
        isSending: sendOffer.isPending,
        lng: locale,
      }),
    [handleViewDetails, sendOffer, canManage, locale],
  )

  return (
    <DataTablePage<IRecruitmentOffer>
      title={t("recruitment:interviewsOffers.offersPage.title")}
      description={t("recruitment:interviewsOffers.offersPage.description")}
      variant="viewport"
      data={filteredOffers}
      columns={columns}
      isLoading={isLoading}
      isFetching={isFetching}
      tabs={tabsConfig}
      keyExtractor={(offer) => offer.id}
      onRowClick={handleViewDetails}
      detailDrawer={{
        isOpen: viewOfferOpen,
        selectedItem: selectedOffer,
        onClose: () => {
          setViewOfferOpen(false)
        },
        title: (offer) => (offer ? <OfferDetailTitle offer={offer} /> : undefined),
        render: (offer) => (offer ? <OfferDetailContent offer={offer} /> : null),
        widthClassName: "w-full sm:max-w-lg",
      }}
      search={{
        value: keyword,
        onSearch: handleSearch,
        placeholder: t("recruitment:interviewsOffers.offersPage.searchPlaceholder"),
      }}
      primaryAction={
        canManage
          ? {
              label: t("recruitment:interviewsOffers.offersPage.createAction"),
              icon: Plus,
              onClick: () => {
                routerNavigate(ROUTES.RECRUITMENT.REQUISITIONS)
              },
            }
          : undefined
      }
      emptyState={{
        icon: FileCheck,
        title: hasActiveFilters
          ? t("recruitment:interviewsOffers.offersPage.empty.filteredTitle")
          : t("recruitment:interviewsOffers.offersPage.empty.defaultTitle"),
        description: hasActiveFilters
          ? t("recruitment:interviewsOffers.offersPage.empty.filteredDescription")
          : t("recruitment:interviewsOffers.offersPage.empty.defaultDescription"),
      }}
      pagination={{
        currentPage: page,
        totalPages,
        totalItems,
        itemsPerPage: pageSize,
        onPageChange: setPage,
        onItemsPerPageChange: handlePageSizeChange,
      }}
    />
  )
}
