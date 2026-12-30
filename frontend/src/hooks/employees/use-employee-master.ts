import { useConfirm } from "@/components/common"
import {
  EMPLOYEE_LIST_TAB_SCHEDULE_PART_TIME,
  EMPLOYEE_STATUS,
  EMPLOYEE_TYPE,
  EMPLOYEE_TYPES,
  getEmployeeTypeLabel,
  getWorkScheduleTypeLabel,
} from "@/config/entities/employee.config"
import { QUERY_PARAMS, SYSTEM_CONFIG } from "@/config/system.config"
import { useUnlockAccount } from "@/hooks/security/queries/use-security-query"
import { useLocale } from "@/hooks/use-locale"
import { useServerPagination } from "@/hooks/use-pagination"
import { usePermission } from "@/hooks/use-permission"
import { i18n } from "@/i18n"
import { employeeApi } from "@/lib/api/employee.api"
import { toast } from "@/lib/toast"
import type { EmployeeType, IEmployee, IEmployeeListQuery } from "@/types/employee.types"
import { exportEmployees, fetchAllEmployeesForExport } from "@/utils/employee/employee-export.util"
import { EXPORT_FORMAT, type ExportFormat } from "@/utils/export"

import { useCallback, useMemo, useState } from "react"

import { useQueryClient } from "@tanstack/react-query"
import { useNavigate, useSearchParams } from "react-router-dom"

import { employeeKeys, useEmployees, useUpdateEmployeeStatus } from "./queries/use-employee-query"

export type ActiveTab =
  | "all"
  | EmployeeType
  | typeof EMPLOYEE_LIST_TAB_SCHEDULE_PART_TIME
  | typeof EMPLOYEE_STATUS.TERMINATED
  | "locked"

export interface ITabDefinition {
  id: ActiveTab
  label: string
}

export const TAB_DEFINITIONS: ITabDefinition[] = [
  {
    id: "all",
    get label(): string {
      return i18n.t("employees:directoryWizard.list.tabs.all")
    },
  },
  {
    id: EMPLOYEE_TYPES[0],
    get label(): string {
      return getEmployeeTypeLabel(EMPLOYEE_TYPES[0])
    },
  },
  {
    id: EMPLOYEE_LIST_TAB_SCHEDULE_PART_TIME,
    get label(): string {
      return getWorkScheduleTypeLabel("PART_TIME")
    },
  },
  {
    id: EMPLOYEE_TYPES[2],
    get label(): string {
      return getEmployeeTypeLabel(EMPLOYEE_TYPES[2])
    },
  },
  {
    id: EMPLOYEE_TYPES[3],
    get label(): string {
      return getEmployeeTypeLabel(EMPLOYEE_TYPES[3])
    },
  },
  {
    id: "locked",
    get label(): string {
      return i18n.t("employees:directoryWizard.list.tabs.locked")
    },
  },
  {
    id: EMPLOYEE_STATUS.TERMINATED,
    get label(): string {
      return i18n.t("employees:directoryWizard.list.tabs.terminated")
    },
  },
]

/**
 * Custom React hook that encapsulates state and methods for the Employee Master view.
 * Handles filters, query state, action menus, modals, and mutation calls for employees.
 *
 * @returns Object containing all employee state values and handle handlers.
 */
export const useEmployeeMaster = () => {
  const { t, locale } = useLocale()
  const confirm = useConfirm()
  const queryClient = useQueryClient()

  const [searchParams, setSearchParams] = useSearchParams()

  const page = Number(searchParams.get(QUERY_PARAMS.PAGE)) || 1
  const limit = Number(searchParams.get(QUERY_PARAMS.LIMIT)) || SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT
  const search = searchParams.get(QUERY_PARAMS.SEARCH) || ""
  const activeTab = searchParams.get(QUERY_PARAMS.TAB) || "all"

  const query: IEmployeeListQuery = {
    page,
    limit,
    search: search || undefined,
  }

  if (activeTab === "locked") {
    query.status = "locked" as unknown as typeof query.status
  } else if (activeTab === EMPLOYEE_STATUS.TERMINATED) {
    query.status = EMPLOYEE_STATUS.TERMINATED
  } else if (activeTab === EMPLOYEE_LIST_TAB_SCHEDULE_PART_TIME) {
    query.type = EMPLOYEE_TYPE.PART_TIME
  } else if (activeTab !== "all") {
    query.type = activeTab as EmployeeType
  }

  const setQuery = useCallback(
    (updater: IEmployeeListQuery | ((prev: IEmployeeListQuery) => IEmployeeListQuery)) => {
      const params = new URLSearchParams(searchParams)
      const prevQuery: IEmployeeListQuery = {
        page,
        limit,
        search,
      }
      const nextQuery = typeof updater === "function" ? updater(prevQuery) : updater

      if (nextQuery.page) params.set("page", nextQuery.page.toString())
      if (nextQuery.limit) params.set("limit", nextQuery.limit.toString())
      if (nextQuery.search !== undefined) {
        if (nextQuery.search) {
          params.set("search", nextQuery.search)
        } else {
          params.delete("search")
        }
      }
      setSearchParams(params)
    },
    [limit, page, search, searchParams, setSearchParams],
  )

  const [editEmployee, setEditEmployee] = useState<IEmployee | null>(null)
  const [viewingEmployeeId, setViewingEmployeeId] = useState<string | null>(null)
  // Auth context to check permission roles
  const { hasAnyPermission } = usePermission()
  const isAdminOrManager = hasAnyPermission([
    "employee.create",
    "employee.update",
    "employee.delete",
  ])
  const navigate = useNavigate()

  // Queries and mutations from React Query hooks
  const { data, isLoading, isFetching } = useEmployees(query)
  const updateStatusMutation = useUpdateEmployeeStatus()
  const unlockMutation = useUnlockAccount()

  /**
   * Event handler for searching employees by text input.
   * Resets pagination page to 1.
   * @param e Change event from the text input.
   */
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    const params = new URLSearchParams(searchParams)
    if (val) {
      params.set("search", val)
    } else {
      params.delete("search")
    }
    params.set("page", "1")
    setSearchParams(params)
  }

  const handleTabChange = useCallback(
    (
      tab:
        | "all"
        | EmployeeType
        | typeof EMPLOYEE_LIST_TAB_SCHEDULE_PART_TIME
        | typeof EMPLOYEE_STATUS.TERMINATED
        | "locked",
    ) => {
      const params = new URLSearchParams(searchParams)
      params.set("tab", tab)
      params.set("page", "1")
      setSearchParams(params)
    },
    [searchParams, setSearchParams],
  )

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value
    const params = new URLSearchParams(searchParams)
    if (val === "all") {
      params.delete("status")
    } else {
      params.set("status", val)
    }
    params.set("page", "1")
    setSearchParams(params)
  }

  /**
   * Triggers a status change to terminated for a given employee.
   * Prompts the user with a confirmation dialog.
   * @param id The ID of the employee to terminate.
   */
  const handleDelete = async (id: string) => {
    const isConfirmed = await confirm({
      title: t("employees:directoryWizard.list.confirms.terminateTitle"),
      description: t("employees:directoryWizard.list.confirms.terminateDescription"),
      confirmText: t("employees:directoryWizard.list.confirms.confirm"),
      cancelText: t("employees:directoryWizard.list.confirms.cancel"),
      variant: "destructive",
    })

    if (isConfirmed) {
      try {
        await updateStatusMutation.mutateAsync({ id, data: { status: EMPLOYEE_STATUS.TERMINATED } })
        toast.success(t("employees:directoryWizard.list.toasts.terminateSuccess"))
      } catch {
        toast.error(t("employees:directoryWizard.list.toasts.terminateError"))
      }
    }
  }

  /**
   * Re-activates a terminated employee's contract back to ACTIVE status.
   * Prompts the user with a confirmation dialog.
   * @param id The ID of the employee.
   */
  const handleReinstate = async (id: string) => {
    const isConfirmed = await confirm({
      title: t("employees:directoryWizard.list.confirms.reinstateTitle"),
      description: t("employees:directoryWizard.list.confirms.reinstateDescription"),
      confirmText: t("employees:directoryWizard.list.confirms.confirm"),
      cancelText: t("employees:directoryWizard.list.confirms.cancel"),
      variant: "default",
    })

    if (isConfirmed) {
      try {
        await updateStatusMutation.mutateAsync({ id, data: { status: EMPLOYEE_STATUS.ACTIVE } })
        toast.success(t("employees:directoryWizard.list.toasts.reinstateSuccess"))
      } catch {
        toast.error(t("employees:directoryWizard.list.toasts.reinstateError"))
      }
    }
  }

  /**
   * Unlocks a locked employee account manually.
   * @param id The employee ID.
   */
  const handleUnlock = async (id: string) => {
    try {
      await unlockMutation.mutateAsync(id)
      toast.success(t("employees:directoryWizard.list.toasts.unlockSuccess"))
    } catch {
      toast.error(t("employees:directoryWizard.list.toasts.unlockError"))
    }
  }

  const getTabCount = useCallback(
    (tabId: ActiveTab) => {
      const stats = data?.stats
      if (!stats) return 0
      switch (tabId) {
        case "all":
          return stats.total
        case "FULL_TIME":
          return stats.full_time
        case EMPLOYEE_LIST_TAB_SCHEDULE_PART_TIME:
          return stats.part_time
        case "INTERN":
          return stats.intern
        case "CONTRACTOR":
          return stats.contractor
        case "locked":
          return stats.locked
        case EMPLOYEE_STATUS.TERMINATED:
          return stats.terminated
        default:
          return 0
      }
    },
    [data?.stats],
  )

  const handleTabHover = useCallback(
    (tab: string) => {
      const nextQuery: IEmployeeListQuery = {
        page: 1,
        limit,
        search: search || undefined,
      }
      if (tab === "locked") {
        nextQuery.status = "locked" as unknown as typeof nextQuery.status
      } else if (tab === EMPLOYEE_STATUS.TERMINATED) {
        nextQuery.status = EMPLOYEE_STATUS.TERMINATED
      } else if (tab === EMPLOYEE_LIST_TAB_SCHEDULE_PART_TIME) {
        nextQuery.type = EMPLOYEE_TYPE.PART_TIME
      } else if (tab !== "all") {
        nextQuery.type = tab as EmployeeType
      }
      void queryClient.prefetchQuery({
        queryKey: employeeKeys.list(nextQuery),
        queryFn: () => employeeApi.list(nextQuery),
      })
    },
    [limit, queryClient, search],
  )

  const tabsConfig = useMemo(
    () => ({
      items: TAB_DEFINITIONS.map((tab) => ({
        id: tab.id,
        label: tab.label,
        count: getTabCount(tab.id),
      })),
      activeTab,
      onTabChange: (id: string) => {
        handleTabChange(id as ActiveTab)
      },
      onTabHover: handleTabHover,
    }),
    // Re-evaluate reactive TAB_DEFINITIONS getters when active locale changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Effect intentionally runs only when filter/pagination inputs change
    [activeTab, getTabCount, handleTabChange, handleTabHover, locale],
  )

  const paginationConfig = useServerPagination({
    currentPage: page,
    pageSize: limit,
    totalItems: data?.meta.total ?? 0,
    totalPages: data?.meta.totalPages ?? 0,
    onPageChange: (nextPage) => {
      setQuery((prev) => ({ ...prev, page: nextPage }))
    },
    onItemsPerPageChange: (nextLimit) => {
      setQuery((prev) => ({ ...prev, limit: nextLimit, page: 1 }))
    },
    pageSizeOptions: [10, 20, 50, 100],
  })

  const handleSearchKeyword = useCallback(
    (keyword: string) => {
      setQuery((prev) => ({ ...prev, search: keyword, page: 1 }))
    },
    [setQuery],
  )

  const handleResetFilters = useCallback(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.delete("search")
      next.set("tab", "all")
      next.set("page", "1")
      return next
    })
  }, [setSearchParams])

  const handleExport = useCallback(
    async (format: ExportFormat = EXPORT_FORMAT.XLSX) => {
      try {
        const employeesToExport = await fetchAllEmployeesForExport({
          search: query.search,
          status: query.status,
          type: query.type,
        })
        if (employeesToExport.length === 0) {
          toast.info(t("actions.exportEmpty"))
          return
        }
        await exportEmployees(employeesToExport, format)
        toast.success(t("actions.exportSuccess"))
      } catch {
        toast.error(t("actions.exportError"))
      }
    },
    [query.search, query.status, query.type, t],
  )

  return {
    // State
    query,
    setQuery,
    activeTab,
    tabsConfig,
    paginationConfig,
    editEmployee,
    setEditEmployee,
    viewingEmployeeId,
    setViewingEmployeeId,
    // Data
    data,
    isLoading,
    isFetching,
    // Handlers
    handleSearch,
    handleSearchKeyword,
    handleResetFilters,
    handleExport,
    handleTabChange,
    handleStatusChange,
    handleDelete,
    handleReinstate,
    handleUnlock,
    // Auth & Nav
    isAdminOrManager,
    navigate,
  }
}
