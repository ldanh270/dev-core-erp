import { QUERY_PARAMS, SYSTEM_CONFIG } from "@/config/system.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"
import type { IEmployee } from "@/types/employee.types"
import { exportInsurance, fetchAllEmployeesForExport } from "@/utils/employee/employee-export.util"
import { EXPORT_FORMAT, type ExportFormat } from "@/utils/export"

import { useCallback, useState } from "react"

import { useSearchParams } from "react-router-dom"

const EMPTY_EMPLOYEES: IEmployee[] = []

/**
 * Custom hook to encapsulate InsurancePage state, URL sync, export, and server-side pagination/search.
 * Adheres strictly to Single Responsibility Principle (SRP).
 */
export function useInsuranceManagement() {
  const { t } = useLocale()
  const [searchParams, setSearchParams] = useSearchParams()
  const [editingEmployee, setEditingEmployee] = useState<IEmployee | null>(null)
  const page = Number(searchParams.get(QUERY_PARAMS.PAGE)) || 1
  const limit = Number(searchParams.get(QUERY_PARAMS.LIMIT)) || SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT
  const searchTerm = searchParams.get(QUERY_PARAMS.SEARCH) || ""

  const {
    data: paginatedData,
    isLoading,
    isFetching,
  } = useEmployees({
    page,
    limit,
    search: searchTerm.trim() || undefined,
  })
  const employees = paginatedData?.data ?? EMPTY_EMPLOYEES

  const handleSearch = useCallback(
    (keyword: string) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        if (keyword.trim()) {
          next.set("search", keyword.trim())
        } else {
          next.delete("search")
        }
        next.set("page", "1")
        return next
      })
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

  const handleExport = useCallback(
    async (format: ExportFormat = EXPORT_FORMAT.XLSX) => {
      try {
        const employeesToExport = await fetchAllEmployeesForExport({
          search: searchTerm.trim() || undefined,
        })
        if (employeesToExport.length === 0) {
          toast.info(t("actions.exportEmpty"))
          return
        }
        await exportInsurance(employeesToExport, format)
        toast.success(t("actions.exportSuccess"))
      } catch {
        toast.error(t("actions.exportError"))
      }
    },
    [searchTerm, t],
  )

  return {
    employees,
    isLoading,
    isFetching,
    totalItems: paginatedData?.meta.total ?? 0,
    totalPages: paginatedData?.meta.totalPages || 1,
    currentPage: page,
    pageSize: limit,
    searchTerm,
    editingEmployee,
    setEditingEmployee,
    handleSearch,
    handlePageChange,
    handleLimitChange,
    handleExport,
  }
}
