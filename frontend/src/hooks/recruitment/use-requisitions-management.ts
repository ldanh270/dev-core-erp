import { REQUISITION_STATUS, getRequisitionStatusLabel } from "@/config/entities/recruitment.config"
import { usePersonalEmployeeId } from "@/hooks/attendance/use-personal-employee-id"
import { useRequisitions } from "@/hooks/recruitment/use-recruitment-queries"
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
 * Orchestrates job requisition filtering, pagination, drawer lifecycle,
 * and permission guards in compliance with Clean Architecture Tier 1.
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

  const { data, isLoading } = useRequisitions({ page: 1, pageSize: 100 })
  const allRequisitions = useMemo(() => data?.data ?? [], [data?.data])

  const tabCounts = useMemo(() => {
    const counts = new Map<string, number>([["all", allRequisitions.length]])
    for (const req of allRequisitions) {
      counts.set(req.status, (counts.get(req.status) ?? 0) + 1)
    }
    return counts
  }, [allRequisitions])

  const filteredRequisitions = useMemo(() => {
    return allRequisitions.filter((req) => {
      if (activeTab !== "all" && req.status !== activeTab) return false
      if (priorityFilter !== "all" && req.priority !== priorityFilter) return false

      const normalizedKeyword = keyword.trim().toLowerCase()
      if (normalizedKeyword) {
        const matches = [req.code, req.title, req.department, req.approver?.fullName]
          .filter(Boolean)
          .some((val) => val?.toLowerCase().includes(normalizedKeyword))
        if (!matches) return false
      }
      return true
    })
  }, [allRequisitions, activeTab, priorityFilter, keyword])

  const totalItems = filteredRequisitions.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const paginatedRequisitions = useMemo(() => {
    const start = (page - 1) * pageSize
    return filteredRequisitions.slice(start, start + pageSize)
  }, [filteredRequisitions, page, pageSize])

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
        count: tabCounts.get(tab.id) ?? 0,
      })),
      activeTab,
      onTabChange: (id: string) => {
        setActiveTab(id)
        setPage(1)
      },
    }),
    [activeTab, t, tabCounts],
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
    totalItems,
    totalPages,
    paginatedRequisitions,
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
