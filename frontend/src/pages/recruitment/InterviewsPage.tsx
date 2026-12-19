import { DataTablePage } from "@/components/common"
import { InterviewsCardsView } from "@/components/features/recruitment/InterviewsCardsView"
import { InterviewsViewToggle } from "@/components/features/recruitment/InterviewsViewToggle"
import {
  InterviewDetailContent,
  InterviewDetailTitle,
  ViewInterviewDialog,
} from "@/components/features/recruitment/ViewInterviewDialog"
import { getInterviewsColumns } from "@/components/features/recruitment/interviews-columns"
import { useInterviewsManagement } from "@/hooks/recruitment/use-interviews-management"
import { useLocale } from "@/hooks/use-locale"
import type { IInterviewRound } from "@/types/recruitment.types"

import { useMemo } from "react"

import { Plus } from "lucide-react"

/**
 * Tier 2 Page Orchestrator for upcoming interview rounds.
 * Switches between table and card grid presentations via pure prop-binding.
 */
export default function InterviewsPage() {
  const { t, locale } = useLocale()
  const {
    viewMode,
    setViewMode,
    page,
    setPage,
    pageSize,
    handlePageSizeChange,
    keyword,
    handleSearch,
    filteredInterviews,
    paginatedInterviews,
    isLoading,
    selectedInterview,
    viewInterviewOpen,
    handleCloseModal,
    tabsConfig,
    handleViewDetails,
  } = useInterviewsManagement()

  const columns = useMemo(
    () => getInterviewsColumns({ onViewDetails: handleViewDetails, lng: locale }),
    [handleViewDetails, locale],
  )

  const paginationConfig = {
    currentPage: page,
    totalPages: Math.max(1, Math.ceil(filteredInterviews.length / pageSize)),
    totalItems: filteredInterviews.length,
    itemsPerPage: pageSize,
    onPageChange: setPage,
    onItemsPerPageChange: handlePageSizeChange,
  }

  const primaryAction = {
    label: t("recruitment:interviewsOffers.interviewsPage.createAction"),
    icon: Plus,
    onClick: () => {},
  }

  const viewToggle = <InterviewsViewToggle viewMode={viewMode} onViewModeChange={setViewMode} />

  return viewMode === "cards" ? (
    <>
      <InterviewsCardsView
        title={t("recruitment:interviewsOffers.interviewsPage.title")}
        description={t("recruitment:interviewsOffers.interviewsPage.description")}
        primaryAction={primaryAction}
        viewToggle={viewToggle}
        tabs={tabsConfig}
        searchQuery={keyword}
        onSearchChange={handleSearch}
        searchPlaceholder={t("recruitment:interviewsOffers.interviewsPage.searchPlaceholder")}
        interviews={paginatedInterviews}
        isLoading={isLoading}
        hasFilter={Boolean(keyword || tabsConfig.activeTab !== "all")}
        onViewDetails={handleViewDetails}
        pagination={paginationConfig}
      />
      <ViewInterviewDialog
        open={viewInterviewOpen}
        onOpenChange={handleCloseModal}
        interview={selectedInterview}
      />
    </>
  ) : (
    <DataTablePage<IInterviewRound>
      title={t("recruitment:interviewsOffers.interviewsPage.title")}
      description={t("recruitment:interviewsOffers.interviewsPage.description")}
      variant="viewport"
      data={paginatedInterviews}
      columns={columns}
      isLoading={isLoading}
      tabs={tabsConfig}
      keyExtractor={(item) => item.id}
      search={{
        value: keyword,
        onSearch: handleSearch,
        placeholder: t("recruitment:interviewsOffers.interviewsPage.searchPlaceholder"),
      }}
      filters={viewToggle}
      primaryAction={primaryAction}
      onRowClick={handleViewDetails}
      detailDrawer={{
        isOpen: viewInterviewOpen,
        selectedItem: selectedInterview,
        onClose: () => {
          handleCloseModal(false)
        },
        title: (interview) =>
          interview ? <InterviewDetailTitle interview={interview} /> : undefined,
        render: (interview) =>
          interview ? <InterviewDetailContent interview={interview} /> : null,
        widthClassName: "w-full sm:max-w-lg",
      }}
      emptyState={{
        title:
          keyword || tabsConfig.activeTab !== "all"
            ? t("recruitment:interviewsOffers.interviewsPage.empty.filteredTitle")
            : t("recruitment:interviewsOffers.interviewsPage.empty.defaultTitle"),
        description: t("recruitment:interviewsOffers.interviewsPage.empty.description"),
      }}
      pagination={paginationConfig}
    />
  )
}
