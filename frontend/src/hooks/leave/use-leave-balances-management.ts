import {
  getLeaveAdjustmentHistoryColumns,
  getLeaveBalancesColumns,
} from "@/components/features/attendance/leave-balances/leave-balances-columns"
import {
  useCompanyLeaveBalancesPaginated,
  useCreateLeaveAdjustment,
  useEmployeeLeaveBalanceDetail,
} from "@/hooks/leave/use-leave"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import type { IEmployeeLeaveBalanceRow, LeaveAdjustmentType } from "@/lib/api/leave.api"
import { toast } from "@/lib/toast"
import { useAuthStore } from "@/store/auth-store"

import { useCallback, useMemo, useState } from "react"

const ALL_ADJUSTMENT_TYPES: readonly LeaveAdjustmentType[] = [
  "OPENING_BALANCE",
  "BONUS",
  "COMP_OFF",
  "CORRECTION",
  "ENCASHMENT",
]

const MIN_VALID_YEAR = 2000
const MAX_VALID_YEAR = 2100
const DEFAULT_PAGE_SIZE = 25

/**
 * Encapsulates URL-synced workforce leave balance pagination, year filtering, RBAC checks,
 * employee adjustment ledger queries, and audited adjustment creation for `LeaveBalancesManagement`.
 *
 * @returns Table data, column definitions, filter state, drawer/dialog props, and handlers.
 */
export function useLeaveBalancesManagement() {
  const { t } = useLocale()
  const { hasPermission } = usePermission()
  const currentUserId = useAuthStore((state) => state.user?.id)

  const canAdjustBalance = hasPermission("leave.balance.adjust")
  const canUpdatePolicy = hasPermission("leave.policy.update")
  const canEncashPayroll = hasPermission("payroll.update")

  const availableAdjustmentTypes = useMemo(
    () =>
      canEncashPayroll
        ? [...ALL_ADJUSTMENT_TYPES]
        : ALL_ADJUSTMENT_TYPES.filter((item) => item !== "ENCASHMENT"),
    [canEncashPayroll],
  )

  const currentYear = new Date().getFullYear()
  const {
    page,
    setPage,
    search: searchTerm,
    setSearch: setSearchTerm,
    getParam,
    setParam,
  } = useTableUrlState()
  const parsedUrlYear = Number(getParam("year", String(currentYear)))
  const year =
    Number.isInteger(parsedUrlYear) &&
    parsedUrlYear >= MIN_VALID_YEAR &&
    parsedUrlYear <= MAX_VALID_YEAR
      ? parsedUrlYear
      : currentYear

  const [yearInput, setYearInput] = useState(String(year))
  const [targetRow, setTargetRow] = useState<IEmployeeLeaveBalanceRow | null>(null)
  const [historyRow, setHistoryRow] = useState<IEmployeeLeaveBalanceRow | null>(null)

  const [adjType, setAdjType] = useState<LeaveAdjustmentType>("CORRECTION")
  const [adjDays, setAdjDays] = useState("")
  const [adjReason, setAdjReason] = useState("")
  const [payrollYear, setPayrollYear] = useState(String(currentYear))
  const [payrollMonth, setPayrollMonth] = useState(String(new Date().getMonth() + 1))

  const {
    data: paginatedResult,
    isLoading,
    isFetching,
  } = useCompanyLeaveBalancesPaginated({
    year,
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    search: searchTerm.trim() || undefined,
  })
  const rows = paginatedResult?.data ?? []
  const meta = paginatedResult?.meta

  const { data: detailSummary, isLoading: isDetailLoading } = useEmployeeLeaveBalanceDetail(
    historyRow?.employeeId ?? null,
    year,
  )
  const adjustMutation = useCreateLeaveAdjustment()

  const handleYearInputChange = useCallback(
    (raw: string) => {
      setYearInput(raw)
      const parsed = Number(raw)
      if (/^\d{4}$/.test(raw) && parsed >= MIN_VALID_YEAR && parsed <= MAX_VALID_YEAR) {
        setParam("year", String(parsed), String(currentYear))
      }
    },
    [currentYear, setParam],
  )

  const handleClearSearch = useCallback(() => {
    setSearchTerm("")
  }, [setSearchTerm])

  const openHistoryDrawer = useCallback((row: IEmployeeLeaveBalanceRow) => {
    setHistoryRow(row)
  }, [])

  const closeHistoryDrawer = useCallback(() => {
    setHistoryRow(null)
  }, [])

  const openAdjustDialog = useCallback((row: IEmployeeLeaveBalanceRow) => {
    setTargetRow(row)
    setAdjType("CORRECTION")
    setAdjDays("")
    setAdjReason("")
  }, [])

  const closeAdjustDialog = useCallback(() => {
    setTargetRow(null)
  }, [])

  const columns = useMemo(
    () =>
      getLeaveBalancesColumns({
        t,
        canAdjustBalance,
        currentUserId,
        onOpenHistory: openHistoryDrawer,
        onOpenAdjust: openAdjustDialog,
      }),
    [t, canAdjustBalance, currentUserId, openHistoryDrawer, openAdjustDialog],
  )

  const historyColumns = useMemo(() => getLeaveAdjustmentHistoryColumns(t), [t])

  const handleSubmitAdjustment = useCallback(() => {
    if (!targetRow) return
    const parsedDays = Number(adjDays)
    if (!Number.isFinite(parsedDays) || parsedDays === 0 || !adjReason.trim()) return

    if (adjType === "ENCASHMENT") {
      const pMonth = Number(payrollMonth)
      const pYear = Number(payrollYear)
      if (
        !Number.isInteger(pMonth) ||
        pMonth < 1 ||
        pMonth > 12 ||
        pYear < MIN_VALID_YEAR ||
        pYear > MAX_VALID_YEAR
      ) {
        toast.error(t("leave:adminBalancesPage.adjustError"))
        return
      }
    }

    adjustMutation.mutate(
      {
        employeeId: targetRow.employeeId,
        payload: {
          year,
          days: parsedDays,
          type: adjType,
          reason: adjReason.trim(),
          payrollYear: adjType === "ENCASHMENT" ? Number(payrollYear) : null,
          payrollMonth: adjType === "ENCASHMENT" ? Number(payrollMonth) : null,
        },
      },
      {
        onSuccess: () => {
          toast.success(t("leave:adminBalancesPage.adjustSuccess"))
          setTargetRow(null)
        },
        onError: (err: unknown) => {
          const message =
            err instanceof Error ? err.message : t("leave:adminBalancesPage.adjustError")
          toast.error(message)
        },
      },
    )
  }, [adjDays, adjReason, adjType, adjustMutation, payrollMonth, payrollYear, t, targetRow, year])

  const paginationConfig = useMemo(
    () =>
      meta && meta.totalPages > 1
        ? {
            currentPage: meta.page,
            totalPages: meta.totalPages,
            totalItems: meta.total,
            itemsPerPage: meta.pageSize,
            onPageChange: setPage,
          }
        : undefined,
    [meta, setPage],
  )

  const canSubmitAdjustment =
    !adjustMutation.isPending &&
    Boolean(adjDays) &&
    Number(adjDays) !== 0 &&
    Boolean(adjReason.trim())

  return {
    year,
    yearInput,
    handleYearInputChange,
    canUpdatePolicy,
    searchTerm,
    setSearchTerm,
    handleClearSearch,
    rows,
    columns,
    isLoading,
    isFetching,
    paginationConfig,
    historyRow,
    detailSummary,
    isDetailLoading,
    historyColumns,
    closeHistoryDrawer,
    targetRow,
    closeAdjustDialog,
    availableAdjustmentTypes,
    adjType,
    setAdjType,
    adjDays,
    setAdjDays,
    adjReason,
    setAdjReason,
    payrollYear,
    setPayrollYear,
    payrollMonth,
    setPayrollMonth,
    isAdjustPending: adjustMutation.isPending,
    canSubmitAdjustment,
    handleSubmitAdjustment,
  }
}
