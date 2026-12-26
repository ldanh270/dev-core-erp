import { SYSTEM_CONFIG } from "@/config/system.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import type { IEmployee } from "@/types/employee.types"

import { useCallback } from "react"

import { useSearchParams } from "react-router-dom"

const EMPTY_EMPLOYEES: IEmployee[] = []

/**
 * Custom hook to encapsulate InsurancePage state, URL sync, and server-side pagination/search.
 * Adheres strictly to Single Responsibility Principle (SRP).
 */
export function useInsuranceManagement() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Number(searchParams.get("page")) || 1
  const limit = Number(searchParams.get("limit")) || SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT
  const searchTerm = searchParams.get("search") || ""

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

  return {
    employees,
    isLoading,
    isFetching,
    totalItems: paginatedData?.meta.total ?? 0,
    totalPages: paginatedData?.meta.totalPages || 1,
    currentPage: page,
    pageSize: limit,
    searchTerm,
    handleSearch,
    handlePageChange,
    handleLimitChange,
  }
}
