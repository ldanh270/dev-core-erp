import { DataTablePage } from "@/components/common"
import { CreateJobPostingDialog } from "@/components/features/recruitment/CreateJobPostingDialog"
import { getJobPostingsColumns } from "@/components/features/recruitment/job-postings-columns"
import { POSTING_STATUS } from "@/config/entities/recruitment.config"
import {
  JOB_POSTING_TAB_IDS,
  type JobPostingTabId,
  useJobPostingsManagement,
} from "@/hooks/recruitment/use-job-postings-management"
import { useLocale } from "@/hooks/use-locale"
import type { IJobPosting } from "@/types/recruitment.types"

import { useMemo } from "react"

import { Plus, Share2 } from "lucide-react"

/**
 * Tier 2 Page Orchestrator for Job Postings.
 * Thin declarative composition shell connecting useJobPostingsManagement, DataTablePage, and CreateJobPostingDialog.
 */
export default function JobPostingsPage() {
  const { t, locale } = useLocale()
  const {
    postings,
    requisitions,
    isLoading,
    canManage,
    keyword,
    totalItems,
    totalPages,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    activeTab,
    tabCounts,
    createModalOpen,
    setCreateModalOpen,
    initialRequisitionId,
    handleOpenWorkspace,
    handleCreateNew,
    handleSearch,
    handleTabChange,
  } = useJobPostingsManagement()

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
