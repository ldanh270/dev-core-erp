import { DataTablePage } from "@/components/common"
import { BackgroundCheckDetailContent } from "@/components/features/recruitment/BackgroundCheckDetailContent"
import { BackgroundCheckDetailTitle } from "@/components/features/recruitment/BackgroundCheckDetailTitle"
import { useBackgroundChecksManagement } from "@/hooks/recruitment/use-background-checks-management"
import type { IBackgroundCheck } from "@/types/recruitment.types"

import { ShieldAlert } from "lucide-react"

/**
 * Route entry page displaying pre-onboarding candidate background checks and verification controls.
 * UI only; URL state, tab prefetching, columns, and mutations live in `useBackgroundChecksManagement`.
 */
export default function BackgroundChecksPage() {
  const {
    t,
    keyword,
    handleSearch,
    page,
    setPage,
    pageSize,
    handlePageSizeChange,
    selectedBgc,
    viewBgcOpen,
    handleViewDetails,
    handleCloseDetailDrawer,
    filteredChecks,
    columns,
    tabsConfig,
    isLoading,
    isFetching,
    totalItems,
    totalPages,
  } = useBackgroundChecksManagement()

  return (
    <DataTablePage<IBackgroundCheck>
      title={t("recruitment:candidatesKanban.backgroundChecks.page.title")}
      description={t("recruitment:candidatesKanban.backgroundChecks.page.description")}
      variant="viewport"
      data={filteredChecks}
      columns={columns}
      isLoading={isLoading}
      isFetching={isFetching}
      tabs={tabsConfig}
      keyExtractor={(bgc) => bgc.id}
      onRowClick={handleViewDetails}
      detailDrawer={{
        isOpen: viewBgcOpen,
        selectedItem: selectedBgc,
        onClose: handleCloseDetailDrawer,
        title: (bgc) => (bgc ? <BackgroundCheckDetailTitle backgroundCheck={bgc} /> : undefined),
        render: (bgc) => (bgc ? <BackgroundCheckDetailContent backgroundCheck={bgc} /> : null),
        widthClassName: "w-full sm:max-w-lg",
      }}
      search={{
        value: keyword,
        onSearch: handleSearch,
        placeholder: t("recruitment:candidatesKanban.backgroundChecks.page.searchPlaceholder"),
      }}
      emptyState={{
        icon: ShieldAlert,
        title: t("recruitment:candidatesKanban.backgroundChecks.page.emptyTitle"),
        description: t("recruitment:candidatesKanban.backgroundChecks.page.emptyDescription"),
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
