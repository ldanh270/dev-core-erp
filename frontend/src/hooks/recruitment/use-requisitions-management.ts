import { REQUISITION_STATUS, getRequisitionStatusLabel } from "@/config/entities/recruitment.config"
import { usePersonalEmployeeId } from "@/hooks/attendance/use-personal-employee-id"
import { useRequisitionStats, useRequisitions } from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { i18n } from "@/i18n"
import type { IJobRequisition } from "@/types/recruitment.types"

import { useCallback, useMemo, useState } from "react"

export const TAB_DEFINITIONS = [
  {
    id: "all",
    get label(): string {
      return i18n.t("recruitment:coreDashboard.requisitions.tabs.all")
    },
  },
  {
    id: REQUISITION_STATUS.DRAFT,
    get label(): string {
      return getRequisitionStatusLabel(REQUISITION_STATUS.DRAFT)
    },
  },
  {
    id: REQUISITION_STATUS.PENDING_APPROVAL,
    get label(): string {
      return getRequisitionStatusLabel(REQUISITION_STATUS.PENDING_APPROVAL)
    },
  },
  {
    id: REQUISITION_STATUS.APPROVED,
    get label(): string {
      return getRequisitionStatusLabel(REQUISITION_STATUS.APPROVED)
    },
  },
  {
    id: REQUISITION_STATUS.REJECTED,
    get label(): string {
      return getRequisitionStatusLabel(REQUISITION_STATUS.REJECTED)
    },
  },
  {
    id: REQUISITION_STATUS.CLOSED,
    get label(): string {
      return getRequisitionStatusLabel(REQUISITION_STATUS.CLOSED)
    },
  },
  {
    id: REQUISITION_STATUS.FILLED,
    get label(): string {
      return getRequisitionStatusLabel(REQUISITION_STATUS.FILLED)
    },
  },
]

/**
 * Orchestrates server-side job requisition filtering, pagination, status stats,
 * drawer lifecycle, and permission guards in compliance with Clean Architecture Tier 1.
 */
export function useRequisitionsManagement() {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [keyword, setKeyword] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [selectedRequisition, setSelectedRequisition] = useState<IJobRequisition | null>(null)
  const [viewingRequisitionId, setViewingRequisitionId] = useState<string | null>(null)
  const [isEditOpen, setIsEditOpen] = useState(false)

  const { hasPermission } = usePermission()
  const { t } = useLocale()
  const employeeId = usePersonalEmployeeId()

  const { data, isLoading, isFetching } = useRequisitions({
    status: activeTab !== "all" ? activeTab : undefined,
    priority: priorityFilter !== "all" ? priorityFilter : undefined,
    search: keyword.trim() || undefined,
    page,
    pageSize,
  })
  const { data: stats } = useRequisitionStats()

  const requisitions = useMemo(() => data?.data ?? [], [data?.data])
  const totalItems = data?.meta.total ?? requisitions.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))

  const hasActiveFilters = activeTab !== "all" || priorityFilter !== "all" || keyword.trim() !== ""

  const handleResetFilters = useCallback(() => {
    setActiveTab("all")
    setPriorityFilter("all")
    setKeyword("")
    setPage(1)
  }, [])

  const handleSearch = useCallback((val: string) => {
    setKeyword(val)
    setPage(1)
  }, [])

  const handlePriorityChange = useCallback((val: string) => {
    setPriorityFilter(val)
    setPage(1)
  }, [])

  const handleOpenCreate = useCallback(() => {
    setIsCreateOpen(true)
  }, [])

  const handleOpenEdit = useCallback((req: IJobRequisition) => {
    setSelectedRequisition(req)
    setIsEditOpen(true)
  }, [])

  const handleCloseModal = useCallback((open: boolean) => {
    if (!open) {
      setIsCreateOpen(false)
      setIsEditOpen(false)
      setSelectedRequisition(null)
    }
  }, [])

  const handleViewDetails = useCallback((id: string) => {
    setViewingRequisitionId(id)
  }, [])

  const handleCloseDrawer = useCallback(() => {
    setViewingRequisitionId(null)
  }, [])

  const tabsConfig = useMemo(
    () => ({
      items: TAB_DEFINITIONS.map((tab) => ({
        id: tab.id,
        label:
          tab.id === "all"
            ? t("recruitment:coreDashboard.requisitions.tabs.all")
            : getRequisitionStatusLabel(tab.id),
        count:
          tab.id === "all"
            ? (stats?.total ?? 0)
            : (((stats?.byStatus ? Reflect.get(stats.byStatus, tab.id) : 0) as
                number | undefined) ?? 0),
      })),
      activeTab,
      onTabChange: (id: string) => {
        setActiveTab(id)
        setPage(1)
      },
    }),
    [activeTab, t, stats],
  )

  return {
    page,
    setPage,
    pageSize,
    setPageSize,
    keyword,
    priorityFilter,
    hasActiveFilters,
    isLoading,
    isFetching,
    totalItems,
    totalPages,
    paginatedRequisitions: requisitions,
    tabsConfig,
    hasPermission,
    employeeId,
    isCreateOpen,
    isEditOpen,
    selectedRequisition,
    viewingRequisitionId,
    handleSearch,
    handlePriorityChange,
    handleResetFilters,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseModal,
    handleViewDetails,
    handleCloseDrawer,
  }
}
