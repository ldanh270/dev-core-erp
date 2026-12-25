import {
  PAYROLL_DETAIL_SEARCH_PARAM,
  PAYROLL_STATUS_LABELS,
} from "@/config/entities/payroll.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useMyPayslips } from "@/hooks/payroll/use-my-payslips"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import type { IPayslip } from "@/types/payroll.types"

import { useCallback, useEffect, useMemo, useState } from "react"

/**
 * Custom hook orchestrating URL-synced employee personal payslip list, filters, and detail preview modal.
 */
export function useMyPayslipsManagement() {
  const { data: payslips, isLoading, refetch } = useMyPayslips()
  const {
    page,
    setPage: handlePageChange,
    pageSize: limit,
    setPageSize: handleLimitChange,
    search: searchTerm,
    setSearch: handleSearch,
    searchParams,
    setSearchParams,
  } = useTableUrlState({
    defaultPageSize: SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT,
  })

  const linkedPayrollId = searchParams.get(PAYROLL_DETAIL_SEARCH_PARAM)
  const linkedPayslip = useMemo(
    () => payslips?.find(({ payrollId }) => payrollId === linkedPayrollId),
    [payslips, linkedPayrollId],
  )

  useEffect(() => {
    if (linkedPayrollId && !isLoading && !linkedPayslip) {
      void refetch()
    }
  }, [linkedPayrollId, isLoading, linkedPayslip, refetch])

  const [view, setView] = useState<"list" | "detail">("list")
  const [selectedPayslip, setSelectedPayslip] = useState<IPayslip | null>(null)

  const activePayslip = linkedPayslip ?? selectedPayslip
  const isDetailView = Boolean(linkedPayslip) || view === "detail"

  const handleCloseDetail = useCallback(() => {
    setView("list")
    setSelectedPayslip(null)
    if (linkedPayrollId) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete(PAYROLL_DETAIL_SEARCH_PARAM)
      setSearchParams(nextParams, { replace: true })
    }
  }, [linkedPayrollId, searchParams, setSearchParams])

  const handleSelectPayslip = useCallback((payslip: IPayslip) => {
    setSelectedPayslip(payslip)
    setView("detail")
  }, [])

  const filteredPayslips = useMemo(() => {
    if (!payslips) return []
    const s = searchTerm.toLowerCase().trim()
    if (!s) return payslips
    return payslips.filter((p) => {
      const periodStr = `${p.periodMonth}/${p.periodYear}`
      const periodStrZero = `${String(p.periodMonth).padStart(2, "0")}/${p.periodYear}`
      const statusStr = p.status ? (PAYROLL_STATUS_LABELS[p.status] ?? "").toLowerCase() : ""
      return periodStr.includes(s) || periodStrZero.includes(s) || statusStr.includes(s)
    })
  }, [payslips, searchTerm])

  const totalPages = Math.ceil(filteredPayslips.length / limit) || 1
  const safePage = Math.min(Math.max(page, 1), totalPages)

  const paginatedPayslips = useMemo(() => {
    return filteredPayslips.slice((safePage - 1) * limit, safePage * limit)
  }, [filteredPayslips, safePage, limit])

  return {
    view: isDetailView ? ("detail" as const) : ("list" as const),
    selectedPayslip: activePayslip,
    searchTerm,
    page: safePage,
    limit,
    isLoading,
    paginatedPayslips,
    totalItems: filteredPayslips.length,
    totalPages,
    handleCloseDetail,
    handleSelectPayslip,
    handleSearch,
    handlePageChange,
    handleLimitChange,
  }
}
