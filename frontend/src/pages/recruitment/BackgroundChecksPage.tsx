import { DataTablePage } from "@/components/common"
import {
  BackgroundCheckDetailContent,
  BackgroundCheckDetailTitle,
} from "@/components/features/recruitment/ViewBackgroundCheckDialog"
import { getBackgroundChecksColumns } from "@/components/features/recruitment/background-checks-columns"
import { BGC_STATUS, BGC_STATUS_LABELS } from "@/config/entities/recruitment.config"
import { useBackgroundChecksManagement } from "@/hooks/recruitment/use-background-checks-management"
import type { IBackgroundCheck } from "@/types/recruitment.types"

import { useMemo } from "react"

import { ShieldAlert } from "lucide-react"

const TAB_DEFINITIONS = [
  { id: "all", label: "Tất cả" },
  { id: BGC_STATUS.PENDING, label: BGC_STATUS_LABELS[BGC_STATUS.PENDING] || "Chờ xử lý" },
  {
    id: BGC_STATUS.IN_PROGRESS,
    label: BGC_STATUS_LABELS[BGC_STATUS.IN_PROGRESS] || "Đang kiểm tra",
  },
  { id: BGC_STATUS.PASSED, label: BGC_STATUS_LABELS[BGC_STATUS.PASSED] || "Đạt" },
  { id: BGC_STATUS.FAILED, label: BGC_STATUS_LABELS[BGC_STATUS.FAILED] || "Không đạt" },
]

export default function BackgroundChecksPage() {
  const {
    activeTab,
    setActiveTab,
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
    totalItems,
    totalPages,
    tabCounts,
    hasPermission,
    startBgc,
    completeBgc,
  } = useBackgroundChecksManagement()

  const canStart = hasPermission("recruitment:bgc_start")
  const canComplete = hasPermission("recruitment:bgc_complete")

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
      }),
    [handleViewDetails, startBgc, completeBgc, canStart, canComplete],
  )

  const tabsConfig = useMemo(
    () => ({
      items: TAB_DEFINITIONS.map((tab) => ({
        id: tab.id,
        label: tab.label,
        count: tabCounts[tab.id] ?? 0,
      })),
      activeTab,
      onTabChange: (id: string) => {
        setActiveTab(id)
        setPage(1)
      },
    }),
    [activeTab, tabCounts, setActiveTab, setPage],
  )

  return (
    <DataTablePage<IBackgroundCheck>
      title="Kiểm tra Background"
      description="Kiểm tra được tạo tự động sau khi ứng viên chấp nhận offer. Tại đây chỉ theo dõi và xử lý kiểm tra."
      variant="viewport"
      data={filteredChecks}
      columns={columns}
      isLoading={isLoading}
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
        placeholder: "Tìm theo tên ứng viên, email...",
      }}
      emptyState={{
        icon: ShieldAlert,
        title: "Chưa có hồ sơ kiểm tra",
        description: "Hiện tại không có hồ sơ kiểm tra background nào phù hợp với bộ lọc.",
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
