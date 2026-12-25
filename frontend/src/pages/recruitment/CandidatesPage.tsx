import { DataTablePage } from "@/components/common"
import { ViewCandidateDialog } from "@/components/features/recruitment/ViewCandidateDialog"
import { getCandidatesColumns } from "@/components/features/recruitment/candidates-columns"
import { ROUTES } from "@/config/routes.config"
import { useCandidatesManagement } from "@/hooks/recruitment/use-candidates-management"
import { useLocale } from "@/hooks/use-locale"
import { routerNavigate } from "@/lib/router-navigator"
import type { ICandidate } from "@/types/recruitment.types"

import { useMemo } from "react"

import { Plus, UserX } from "lucide-react"

/**
 * Tier 2 Page Orchestrator for Candidates directory.
 * Connects useCandidatesManagement hook with DataTablePage and ViewCandidateDialog.
 */
export default function CandidatesPage() {
  const { t, locale } = useLocale()
  const {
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
  } = useCandidatesManagement()

  const columns = useMemo(
    () => getCandidatesColumns({ onViewDetails: handleViewDetails, lng: locale }),
    [handleViewDetails, locale],
  )

  return (
    <>
      <DataTablePage<ICandidate>
        title={t("recruitment:candidatesKanban.candidates.page.title")}
        description={t("recruitment:candidatesKanban.candidates.page.description")}
        variant="viewport"
        data={candidates}
        columns={columns}
        isLoading={isLoading}
        isFetching={isFetching}
        keyExtractor={(candidate) => candidate.id}
        search={{
          value: keyword,
          onSearch: handleSearch,
          placeholder: t("recruitment:candidatesKanban.candidates.page.searchPlaceholder"),
        }}
        primaryAction={
          hasPermission("recruitment.intake.manage")
            ? {
                label: t("recruitment:candidatesKanban.candidates.page.intakeAction"),
                icon: Plus,
                onClick: () => {
                  routerNavigate(ROUTES.RECRUITMENT.APPLICANT_INTAKE)
                },
              }
            : undefined
        }
        emptyState={{
          icon: UserX,
          title: keyword
            ? t("recruitment:candidatesKanban.candidates.page.emptySearchTitle")
            : t("recruitment:candidatesKanban.candidates.page.emptyTitle"),
          description: keyword
            ? t("recruitment:candidatesKanban.candidates.page.emptySearchDescription")
            : t("recruitment:candidatesKanban.candidates.page.emptyDescription"),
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

      <ViewCandidateDialog
        open={viewCandidateOpen}
        onOpenChange={setViewCandidateOpen}
        candidate={selectedCandidate}
      />
    </>
  )
}
