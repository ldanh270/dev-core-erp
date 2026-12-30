import { PROJECT_STATUS, PROJECT_STATUS_LABELS } from "@/config/entities/project.config"
import { QUERY_PARAMS, SYSTEM_CONFIG } from "@/config/system.config"
import { useProjectTrackers } from "@/hooks/project/use-project-tracker"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { i18n } from "@/i18n"
import { employeeApi } from "@/lib/api/employee.api"
import { projectApi } from "@/lib/api/project.api"
import type { IProjectListQuery, ProjectStatus } from "@/types/project.types"

import { useCallback, useMemo, useState } from "react"

import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query"
import { useSearchParams } from "react-router-dom"

/**
 * Predefined status tabs for project list filtering.
 */
export const PROJECT_STATUS_TABS = [
  {
    id: "all",
    get label(): string {
      return i18n.t("project:hooks.list.allTab")
    },
  },
  {
    id: PROJECT_STATUS.PLANNING,
    get label(): string {
      return PROJECT_STATUS_LABELS.PLANNING
    },
  },
  {
    id: PROJECT_STATUS.ACTIVE,
    get label(): string {
      return PROJECT_STATUS_LABELS.ACTIVE
    },
  },
  {
    id: PROJECT_STATUS.ON_HOLD,
    get label(): string {
      return PROJECT_STATUS_LABELS.ON_HOLD
    },
  },
  {
    id: PROJECT_STATUS.COMPLETED,
    get label(): string {
      return PROJECT_STATUS_LABELS.COMPLETED
    },
  },
  {
    id: PROJECT_STATUS.CANCELLED,
    get label(): string {
      return PROJECT_STATUS_LABELS.CANCELLED
    },
  },
] as const

/**
 * Custom hook to encapsulate ProjectList state, URL sync, and server-side querying/pagination.
 * Adheres strictly to Single Responsibility Principle (SRP) and Dependency Inversion (DIP).
 */
export function useProjectListManagement() {
  const { t } = useLocale()
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Number(searchParams.get(QUERY_PARAMS.PAGE)) || 1
  const limit = Number(searchParams.get(QUERY_PARAMS.LIMIT)) || SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT
  const searchTerm = searchParams.get(QUERY_PARAMS.SEARCH) || ""
  const statusFilter = searchParams.get(QUERY_PARAMS.STATUS) || "all"

  const { hasPermission } = usePermission()
  const isManager = hasPermission("project.create")
  const [isOpenCreateModal, setIsOpenCreateModal] = useState(false)

  const listQuery = useMemo<IProjectListQuery>(
    () => ({
      page,
      limit,
      search: searchTerm.trim() || undefined,
      status: statusFilter !== "all" ? (statusFilter as ProjectStatus) : undefined,
    }),
    [page, limit, searchTerm, statusFilter],
  )

  const {
    data: projectsData,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ["projects", listQuery],
    queryFn: () => projectApi.list(listQuery),
    placeholderData: keepPreviousData,
  })
  const projects = useMemo(() => projectsData?.data || [], [projectsData?.data])

  const { data: employeesData } = useQuery({
    queryKey: ["employees", "project-create-select"],
    queryFn: () => employeeApi.list({ limit: 200 }),
    enabled: isOpenCreateModal,
  })
  const employees = useMemo(() => employeesData?.data || [], [employeesData?.data])

  const firstProjectId = isOpenCreateModal ? projects[0]?.id || "" : ""
  const { data: dbTrackers = [] } = useProjectTrackers(firstProjectId)
  const trackersList = useMemo(() => {
    if (dbTrackers.length > 0) {
      return dbTrackers.map((tracker) => ({
        key: tracker.code,
        label: `${tracker.name} (${tracker.code})`,
      }))
    }
    return [
      { key: "feature", label: t("project:hooks.list.defaultTrackerFeature") },
      { key: "bug", label: t("project:hooks.list.defaultTrackerBug") },
      { key: "support", label: t("project:hooks.list.defaultTrackerSupport") },
    ]
  }, [dbTrackers, t])

  const handleTabChange = useCallback(
    (tabId: string) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        if (tabId === "all") {
          next.delete("status")
        } else {
          next.set("status", tabId)
        }
        next.set("page", "1")
        return next
      })
    },
    [setSearchParams],
  )

  const handleSearch = useCallback(
    (keyword: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (keyword.trim()) {
            next.set("search", keyword.trim())
          } else {
            next.delete("search")
          }
          next.set("page", "1")
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const handlePageChange = useCallback(
    (nextPage: number) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        next.set("page", String(nextPage))
        return next
      })
    },
    [setSearchParams],
  )

  const handleLimitChange = useCallback(
    (nextLimit: number) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        next.set("limit", String(nextLimit))
        next.set("page", "1")
        return next
      })
    },
    [setSearchParams],
  )

  const handleTabHover = useCallback(
    (tabId: string) => {
      const nextQuery: IProjectListQuery = {
        page: 1,
        limit,
        search: searchTerm.trim() || undefined,
        status: tabId !== "all" ? (tabId as ProjectStatus) : undefined,
      }
      void queryClient.prefetchQuery({
        queryKey: ["projects", nextQuery],
        queryFn: () => projectApi.list(nextQuery),
      })
    },
    [limit, queryClient, searchTerm],
  )

  const totalItems = projectsData?.meta.total ?? 0
  const totalPages = projectsData?.meta.totalPages || 1

  return {
    projects,
    rawProjects: projects,
    employees,
    trackersList,
    isLoading,
    isFetching,
    isManager,
    totalItems,
    totalPages,
    currentPage: page,
    pageSize: limit,
    searchTerm,
    statusFilter,
    isOpenCreateModal,
    setIsOpenCreateModal,
    handleTabChange,
    handleTabHover,
    handleSearch,
    handlePageChange,
    handleLimitChange,
  }
}
