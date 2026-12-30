import { DataTablePage } from "@/components/common"
import {
  BackgroundCheckDetailContent,
  BackgroundCheckDetailTitle,
} from "@/components/features/recruitment/ViewBackgroundCheckDialog"
import { getBackgroundChecksColumns } from "@/components/features/recruitment/background-checks-columns"
import { BGC_STATUS, getBgcStatusLabel } from "@/config/entities/recruitment.config"
import { useBackgroundChecksManagement } from "@/hooks/recruitment/use-background-checks-management"
import { useLocale } from "@/hooks/use-locale"
import type { IBackgroundCheck } from "@/types/recruitment.types"

import { useMemo } from "react"

import { ShieldAlert } from "lucide-react"

/**
 * Route entry page displaying pre-onboarding candidate background checks and verification controls.
 */
export default function BackgroundChecksPage() {
  const { t, locale } = useLocale()
  const {
    activeTab,
    setActiveTab,
    handleTabHover,
    keyword,
    handleSearch,
    page,
    setPage,
    pageSize,
    handlePageSizeChange,
    selectedBgc,
    viewBgcOpen,
    setViewBgcOpen,
    handleViewDetails,
    filteredChecks,
    isLoading,
    isFetching,
    totalItems,
    totalPages,
    tabCounts,
    hasPermission,
    startBgc,
    completeBgc,
  } = useBackgroundChecksManagement()

  const canStart = hasPermission("recruitment.bgc.start")
  const canComplete = hasPermission("recruitment.bgc.complete")

  const columns = useMemo(
    () =>
      getBackgroundChecksColumns({
        onViewDetails: handleViewDetails,
        onStart: (id: string) => {
          startBgc.mutate(id)
        },
        onComplete: (id: string, passed: boolean) => {
          completeBgc.mutate({ id, data: { passed } })
        },
        canStart,
        canComplete,
        isStarting: startBgc.isPending,
        isCompleting: completeBgc.isPending,
        lng: locale,
      }),
    [handleViewDetails, startBgc, completeBgc, canStart, canComplete, locale],
  )

  const tabsConfig = useMemo(() => {
    const tabDefinitions = [
      { id: "all", label: t("recruitment:candidatesKanban.backgroundChecks.tabs.all") },
      { id: BGC_STATUS.PENDING, label: getBgcStatusLabel(BGC_STATUS.PENDING) },
      { id: BGC_STATUS.IN_PROGRESS, label: getBgcStatusLabel(BGC_STATUS.IN_PROGRESS) },
      { id: BGC_STATUS.PASSED, label: getBgcStatusLabel(BGC_STATUS.PASSED) },
      { id: BGC_STATUS.FAILED, label: getBgcStatusLabel(BGC_STATUS.FAILED) },
    ]
    return {
      items: tabDefinitions.map((tab) => ({
        id: tab.id,
        label: tab.label,
        count: (Reflect.get(tabCounts, tab.id) as number | undefined) ?? 0,
      })),
      activeTab,
      onTabChange: (id: string) => {
        setActiveTab(id)
      },
      onTabHover: handleTabHover,
    }
  }, [activeTab, tabCounts, setActiveTab, handleTabHover, t])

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
        onClose: () => {
          setViewBgcOpen(false)
        },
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
