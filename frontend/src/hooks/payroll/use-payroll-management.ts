import { usePrompt } from "@/components/common"
import { PAYROLL_DETAIL_SEARCH_PARAM } from "@/config/entities/payroll.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useApprovePayroll, usePayrolls, useRejectPayroll } from "@/hooks/payroll/use-payrolls"
import { useClientPagination } from "@/hooks/use-pagination"
import type { IPayroll } from "@/types/payroll.types"
import { exportPayrollsToCSV } from "@/utils/export.util"

import { useCallback, useMemo, useState } from "react"

import { useSearchParams } from "react-router-dom"

/**
 * Custom hook to encapsulate PayrollManagement state, filtering, pagination, and approval logic.
 * Adheres strictly to Single Responsibility Principle (SRP).
 */
export function usePayrollManagement() {
  const prompt = usePrompt()
  const [filters] = useState<{ status?: string; year?: number }>({})
  const { data: payrolls, isLoading } = usePayrolls(filters)
  const { mutate: approvePayroll } = useApprovePayroll()
  const { mutate: rejectPayroll } = useRejectPayroll()
  const [searchParams, setSearchParams] = useSearchParams()

  const linkedPayrollId = searchParams.get(PAYROLL_DETAIL_SEARCH_PARAM)
  const [selectedPayrollId, setSelectedPayrollId] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  const activePayrollId = linkedPayrollId ?? selectedPayrollId

  const handleCloseDetail = useCallback(() => {
    setSelectedPayrollId(null)
    if (linkedPayrollId) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete(PAYROLL_DETAIL_SEARCH_PARAM)
      setSearchParams(nextParams, { replace: true })
    }
  }, [linkedPayrollId, searchParams, setSearchParams])

  const handleExport = useCallback(() => {
    if (payrolls && payrolls.length > 0) {
      exportPayrollsToCSV(payrolls, `payroll_export_${Date.now()}.csv`)
    }
  }, [payrolls])

  const handleApprove = useCallback(
    (id: string) => {
      approvePayroll(id)
    },
    [approvePayroll],
  )

  const handleReject = useCallback(
    async (id: string) => {
      const reason = await prompt({
        title: "Từ chối bảng lương",
        description: "Nhập lý do từ chối bảng lương này.",
        placeholder: "Nhập lý do từ chối...",
        confirmText: "Từ chối",
        variant: "destructive",
        multiline: true,
        required: true,
      })
      if (reason) {
        rejectPayroll({ id, reason })
      }
    },
    [prompt, rejectPayroll],
  )

  const filteredData = useMemo(() => {
    if (!payrolls) return []
    if (!searchTerm.trim()) return payrolls

    const lower = searchTerm.toLowerCase().trim()
    return payrolls.filter((item: IPayroll) => {
      const matchMonth =
        `tháng ${item.periodMonth}`.includes(lower) ||
        `${item.periodMonth}/${item.periodYear}`.includes(lower)
      const matchYear = String(item.periodYear).includes(lower)
      const matchStatus = item.status.toLowerCase().includes(lower)
      return matchMonth || matchYear || matchStatus
    })
  }, [payrolls, searchTerm])

  const {
    paginatedItems: paginatedData,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalItems,
    totalPages,
    resetPage,
    paginationConfig,
  } = useClientPagination(filteredData, {
    pageSizeOptions: [...SYSTEM_CONFIG.PAGINATION.PAGE_SIZE_OPTIONS],
  })

  const handleSearch = useCallback(
    (val: string) => {
      setSearchTerm(val)
      resetPage()
    },
    [resetPage],
  )

  return {
    payrolls: paginatedData,
    rawPayrolls: payrolls,
    isLoading,
    totalItems,
    totalPages,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    paginationConfig,
    selectedPayrollId: activePayrollId,
    setSelectedPayrollId,
    handleCloseDetail,
    handleExport,
    handleApprove,
    handleReject,
    handleSearch,
  }
}
