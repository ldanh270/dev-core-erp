import { REQUISITION_STATUS, getRequisitionStatusLabel } from "@/config/entities/recruitment.config"
import { QUERY_PARAMS, SYSTEM_CONFIG } from "@/config/system.config"
import { usePersonalEmployeeId } from "@/hooks/attendance/use-personal-employee-id"
import { useRequisitionStats, useRequisitions } from "@/hooks/recruitment/use-recruitment-queries"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { i18n } from "@/i18n"
import { requisitionApi } from "@/lib/api/recruitment.api"
import type { IJobRequisition } from "@/types/recruitment.types"

import { useCallback, useMemo, useState } from "react"

import { useQueryClient } from "@tanstack/react-query"

const PRIORITY_QUERY_PARAM = "priority"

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
 * Orchestrates URL-synced server-side job requisition filtering, pagination, status stats,
 * hover prefetching, drawer lifecycle, and permission guards.
 */
export function useRequisitionsManagement() {
  const queryClient = useQueryClient()
  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    search: keyword,
    setSearch: handleSearch,
    activeTab,
    setActiveTab,
    getParam,
    setParam,
    resetParams,
  } = useTableUrlState({
    defaultPageSize: SYSTEM_CONFIG.PAGINATION.MEDIUM_LIMIT,
    tabParamKey: QUERY_PARAMS.STATUS,
  })
  const priorityFilter = getParam(PRIORITY_QUERY_PARAM, "all")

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
    resetParams([PRIORITY_QUERY_PARAM])
  }, [resetParams])

  const handlePriorityChange = useCallback(
    (val: string) => {
      setParam(PRIORITY_QUERY_PARAM, val, "all")
    },
    [setParam],
  )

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

  const handleTabHover = useCallback(
    (tabId: string) => {
      const nextQuery = {
        status: tabId !== "all" ? tabId : undefined,
        priority: priorityFilter !== "all" ? priorityFilter : undefined,
        search: keyword.trim() || undefined,
        page: 1,
        pageSize,
      }
      void queryClient.prefetchQuery({
        queryKey: ["recruitment", "requisitions", nextQuery],
        queryFn: () => requisitionApi.list(nextQuery),
      })
    },
    [keyword, pageSize, priorityFilter, queryClient],
  )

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
      onTabChange: setActiveTab,
      onTabHover: handleTabHover,
    }),
    [activeTab, handleTabHover, setActiveTab, t, stats],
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
