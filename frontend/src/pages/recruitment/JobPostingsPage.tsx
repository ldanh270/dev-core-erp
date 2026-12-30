import { DataTablePage } from "@/components/common"
import { CreateJobPostingDialog } from "@/components/features/recruitment/CreateJobPostingDialog"
import { useJobPostingsManagement } from "@/hooks/recruitment/use-job-postings-management"
import type { IJobPosting } from "@/types/recruitment.types"

import { Plus, Share2 } from "lucide-react"

/**
 * Route entry page for recruitment Job Postings.
 * UI only; filtering, status tabs, columns, and dialog state live in `useJobPostingsManagement`.
 */
export default function JobPostingsPage() {
  const {
    t,
    postings,
    requisitions,
    columns,
    tabsConfig,
    isLoading,
    canManage,
    keyword,
    totalItems,
    totalPages,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    createModalOpen,
    setCreateModalOpen,
    initialRequisitionId,
    handleOpenWorkspace,
    handleCreateNew,
    handleSearch,
  } = useJobPostingsManagement()

  return (
    <>
      <DataTablePage<IJobPosting>
        title={t("recruitment:postingsIntake.postingsList.page.title")}
        description={t("recruitment:postingsIntake.postingsList.page.description")}
        density="compact"
        primaryAction={
          canManage
            ? {
                label: t("recruitment:postingsIntake.postingsList.page.createButton"),
                icon: Plus,
                onClick: handleCreateNew,
              }
            : undefined
        }
        tabs={tabsConfig}
        search={{
          placeholder: t("recruitment:postingsIntake.postingsList.page.searchPlaceholder"),
          value: keyword,
          onSearch: handleSearch,
        }}
        columns={columns}
        data={postings}
        keyExtractor={(item) => item.id}
        isLoading={isLoading}
        onRowClick={handleOpenWorkspace}
        emptyState={{
          icon: Share2,
          title: t("recruitment:postingsIntake.postingsList.page.emptyTitle"),
          description: t("recruitment:postingsIntake.postingsList.page.emptyDescription"),
        }}
        pagination={{
          currentPage,
          totalPages,
          totalItems,
          itemsPerPage: pageSize,
          onPageChange: setCurrentPage,
          onItemsPerPageChange: setPageSize,
        }}
      />

      <CreateJobPostingDialog
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        initialRequisitionId={initialRequisitionId}
        jobRequisitions={requisitions}
      />
    </>
  )
}
