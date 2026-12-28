import { usePrompt } from "@/components/common"
import {
  PAYROLL_DETAIL_SEARCH_PARAM,
  getPayrollStatusLabel,
} from "@/config/entities/payroll.config"
import { ROUTES } from "@/config/routes.config"
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useApprovePayroll, usePayrolls, useRejectPayroll } from "@/hooks/payroll/use-payrolls"
import { useLocale } from "@/hooks/use-locale"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import type { IPayroll } from "@/types/payroll.types"
import { EXPORT_FORMAT, type ExportFormat } from "@/utils/export"
import { exportPayrolls } from "@/utils/payroll/payroll-export.util"

import { useCallback, useMemo, useState } from "react"

import { useNavigate, useParams } from "react-router-dom"

/**
 * Custom hook to encapsulate PayrollManagement state, filtering, pagination, and approval logic.
 * Adheres strictly to Single Responsibility Principle (SRP).
 */
export function usePayrollManagement() {
  const { t } = useLocale()
  const prompt = usePrompt()
  const navigate = useNavigate()
  const { id: routePayrollId } = useParams<{ id?: string }>()
  const [filters] = useState<{ status?: string; year?: number }>({})
  const { data: payrolls, isLoading } = usePayrolls(filters)
  const { mutate: approvePayroll } = useApprovePayroll()
  const { mutate: rejectPayroll } = useRejectPayroll()
  const {
    page,
    setPage: setCurrentPage,
    pageSize,
    setPageSize,
    search: searchTerm,
    setSearch: handleSearch,
    searchParams,
    setSearchParams,
  } = useTableUrlState({
    defaultPageSize: SYSTEM_CONFIG.PAGINATION.SMALL_LIMIT,
  })

  const linkedPayrollId = searchParams.get(PAYROLL_DETAIL_SEARCH_PARAM)
  const [selectedPayrollId, setSelectedPayrollIdState] = useState<string | null>(null)

  const activePayrollId = routePayrollId ?? linkedPayrollId ?? selectedPayrollId

  const setSelectedPayrollId = useCallback(
    (id: string | null) => {
      setSelectedPayrollIdState(id)
      if (id) {
        void navigate(`${ROUTES.PAYROLL.LIST}/${id}`)
      }
    },
    [navigate],
  )

  const handleCloseDetail = useCallback(() => {
    setSelectedPayrollIdState(null)
    if (routePayrollId) {
      void navigate(ROUTES.PAYROLL.LIST, { replace: true })
      return
    }
    if (linkedPayrollId) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete(PAYROLL_DETAIL_SEARCH_PARAM)
      setSearchParams(nextParams, { replace: true })
    }
  }, [linkedPayrollId, navigate, routePayrollId, searchParams, setSearchParams])

  const handleExport = useCallback(
    async (format: ExportFormat = EXPORT_FORMAT.XLSX) => {
      if (payrolls && payrolls.length > 0) {
        await exportPayrolls(payrolls, format)
      }
    },
    [payrolls],
  )

  const handleApprove = useCallback(
    (id: string) => {
      approvePayroll(id)
    },
    [approvePayroll],
  )

  const handleReject = useCallback(
    async (id: string) => {
      const reason = await prompt({
        title: t("payroll:managementPayslips.rejectPrompt.title"),
        description: t("payroll:managementPayslips.rejectPrompt.description"),
        placeholder: t("payroll:managementPayslips.rejectPrompt.placeholder"),
        confirmText: t("payroll:managementPayslips.rejectPrompt.confirm"),
        variant: "destructive",
        multiline: true,
        required: true,
      })
      if (reason) {
        rejectPayroll({ id, reason })
      }
    },
    [prompt, rejectPayroll, t],
  )

  const filteredData = useMemo(() => {
    if (!payrolls) return []
    if (!searchTerm.trim()) return payrolls

    const lower = searchTerm.toLowerCase().trim()
    return payrolls.filter((item: IPayroll) => {
      const localizedPeriod = t("payroll:managementPayslips.common.periodMonthYear", {
        month: item.periodMonth,
        year: item.periodYear,
      }).toLowerCase()
      const matchMonth =
        localizedPeriod.includes(lower) ||
        `tháng ${item.periodMonth}`.includes(lower) ||
        `month ${item.periodMonth}`.includes(lower) ||
        `${item.periodMonth}/${item.periodYear}`.includes(lower)
      const matchYear = String(item.periodYear).includes(lower)
      const matchStatus =
        item.status.toLowerCase().includes(lower) ||
        getPayrollStatusLabel(item.status).toLowerCase().includes(lower)
      return matchMonth || matchYear || matchStatus
    })
  }, [payrolls, searchTerm, t])

  const totalItems = filteredData.length
  const totalPages = Math.ceil(totalItems / pageSize) || 1
  const safeCurrentPage = Math.min(Math.max(page, 1), totalPages)

  const paginatedData = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize
    return filteredData.slice(startIndex, startIndex + pageSize)
  }, [filteredData, safeCurrentPage, pageSize])

  const paginationConfig = useMemo(
    () => ({
      currentPage: safeCurrentPage,
      totalPages,
      totalItems,
      itemsPerPage: pageSize,
      onPageChange: setCurrentPage,
      onItemsPerPageChange: setPageSize,
      pageSizeOptions: [...SYSTEM_CONFIG.PAGINATION.PAGE_SIZE_OPTIONS],
    }),
    [pageSize, safeCurrentPage, setCurrentPage, setPageSize, totalItems, totalPages],
  )

  return {
    payrolls: paginatedData,
    rawPayrolls: payrolls,
    isLoading,
    searchTerm,
    totalItems,
    totalPages,
    currentPage: safeCurrentPage,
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
