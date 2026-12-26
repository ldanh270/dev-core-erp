import { AppDrawer, DataTablePage, type IDataTableColumn } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ROUTES } from "@/config/routes.config"
import {
  useCompanyLeaveBalancesPaginated,
  useCreateLeaveAdjustment,
  useEmployeeLeaveBalanceDetail,
} from "@/hooks/leave/use-leave"
import { useLocale } from "@/hooks/use-locale"
import { usePermission } from "@/hooks/use-permission"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import type {
  IEmployeeLeaveBalanceRow,
  ILeaveBalanceAdjustment,
  LeaveAdjustmentType,
} from "@/lib/api/leave.api"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/store/auth-store"
import { formatDate } from "@/utils/formatters"

import { useMemo, useState } from "react"

import { History, Loader2, Settings2, SlidersHorizontal } from "lucide-react"
import { Link } from "react-router-dom"

const ALL_ADJUSTMENT_TYPES: LeaveAdjustmentType[] = [
  "OPENING_BALANCE",
  "BONUS",
  "COMP_OFF",
  "CORRECTION",
  "ENCASHMENT",
]

function getAdjustmentLabel(
  type: LeaveAdjustmentType,
  t: ReturnType<typeof useLocale>["t"],
): string {
  switch (type) {
    case "OPENING_BALANCE":
      return t("leave:adjustmentType.OPENING_BALANCE")
    case "BONUS":
      return t("leave:adjustmentType.BONUS")
    case "COMP_OFF":
      return t("leave:adjustmentType.COMP_OFF")
    case "CORRECTION":
      return t("leave:adjustmentType.CORRECTION")
    case "ENCASHMENT":
      return t("leave:adjustmentType.ENCASHMENT")
  }
}

/**
 * HR/Manager workforce leave balances page with RBAC-gated policy link, adjustment dialog,
 * server-side pagination, and per-employee immutable adjustment history drawer.
 */
export default function LeaveBalancesManagement() {
  const { t } = useLocale()
  const { hasPermission } = usePermission()
  const currentUserId = useAuthStore((state) => state.user?.id)

  const canAdjustBalance = hasPermission("leave.balance.adjust")
  const canUpdatePolicy = hasPermission("leave.policy.update")
  const canEncashPayroll = hasPermission("payroll.update")

  const availableAdjustmentTypes = useMemo(
    () =>
      canEncashPayroll
        ? ALL_ADJUSTMENT_TYPES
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
    Number.isInteger(parsedUrlYear) && parsedUrlYear >= 2000 && parsedUrlYear <= 2100
      ? parsedUrlYear
      : currentYear
  const pageSize = 25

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
    pageSize,
    search: searchTerm.trim() || undefined,
  })
  const rows = paginatedResult?.data ?? []
  const meta = paginatedResult?.meta

  const { data: detailSummary, isLoading: isDetailLoading } = useEmployeeLeaveBalanceDetail(
    historyRow?.employeeId ?? null,
    year,
  )
  const adjustMutation = useCreateLeaveAdjustment()

  const columns = useMemo<IDataTableColumn<IEmployeeLeaveBalanceRow>[]>(
    () => [
      {
        id: "employee",
        header: t("leave:adminBalancesPage.colEmployee"),
        cell: (row) => (
          <div>
            <p className="font-medium text-foreground">
              {row.fullName}
              {row.employeeCode ? (
                <span className="ml-1.5 font-mono text-xs text-muted-foreground">
                  ({row.employeeCode})
                </span>
              ) : null}
            </p>
            <p className="text-xs text-muted-foreground">{row.email}</p>
          </div>
        ),
      },
      {
        id: "type",
        header: t("leave:adminBalancesPage.colType"),
        cell: (row) => (
          <Badge variant="secondary" className="text-[11px]">
            {t(`leave:employeeTypes.${row.employeeType}`)}
          </Badge>
        ),
      },
      {
        id: "base",
        header: t("leave:adminBalancesPage.colBase"),
        align: "center",
        cell: (row) => <span className="tabular-nums">{row.baseQuotaDays}</span>,
      },
      {
        id: "carryOver",
        header: t("leave:adminBalancesPage.colCarryOver"),
        align: "center",
        cell: (row) => <span className="tabular-nums">{row.carryOverDays}</span>,
      },
      {
        id: "adjustment",
        header: t("leave:adminBalancesPage.colAdjustment"),
        align: "center",
        cell: (row) => (
          <span
            className={cn(
              "font-semibold tabular-nums",
              row.adjustmentDays > 0 && "text-success",
              row.adjustmentDays < 0 && "text-destructive",
            )}
          >
            {row.adjustmentDays > 0 ? `+${row.adjustmentDays}` : row.adjustmentDays}
          </span>
        ),
      },
      {
        id: "total",
        header: t("leave:adminBalancesPage.colTotal"),
        align: "center",
        cell: (row) => <span className="font-semibold tabular-nums">{row.totalDays}</span>,
      },
      {
        id: "used",
        header: t("leave:adminBalancesPage.colUsed"),
        align: "center",
        cell: (row) => <span className="tabular-nums">{row.usedDays}</span>,
      },
      {
        id: "pending",
        header: t("leave:adminBalancesPage.colPending"),
        align: "center",
        cell: (row) => <span className="text-warning tabular-nums">{row.pendingDays}</span>,
      },
      {
        id: "remaining",
        header: t("leave:adminBalancesPage.colRemaining"),
        align: "center",
        cell: (row) => (
          <span className="font-bold text-primary tabular-nums">{row.remainingDays}</span>
        ),
      },
      {
        id: "actions",
        header: t("leave:adminBalancesPage.colActions"),
        align: "right",
        cell: (row) => {
          const isSelf = Boolean(currentUserId && row.employeeId === currentUserId)
          return (
            <div className="flex items-center justify-end gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="h-8 gap-1 text-xs"
                onClick={() => {
                  setHistoryRow(row)
                }}
              >
                <History className="size-3.5" />
                <span>{t("leave:adminBalancesPage.historyAction")}</span>
              </Button>
              {canAdjustBalance && !isSelf ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 gap-1.5 text-xs"
                  onClick={() => {
                    setTargetRow(row)
                    setAdjType("CORRECTION")
                    setAdjDays("")
                    setAdjReason("")
                  }}
                >
                  <SlidersHorizontal className="size-3.5" />
                  <span>{t("leave:adminBalancesPage.adjustAction")}</span>
                </Button>
              ) : null}
            </div>
          )
        },
      },
    ],
    [t, canAdjustBalance, currentUserId],
  )

  const historyColumns = useMemo<IDataTableColumn<ILeaveBalanceAdjustment>[]>(
    () => [
      {
        id: "createdAt",
        header: t("leave:balance.colDate"),
        className: "text-xs tabular-nums text-muted-foreground whitespace-nowrap",
        cell: (adj) => formatDate(adj.createdAt),
      },
      {
        id: "type",
        header: t("leave:balance.colType"),
        cell: (adj) => (
          <Badge variant="secondary" className="text-[11px]">
            {getAdjustmentLabel(adj.type, t)}
          </Badge>
        ),
      },
      {
        id: "days",
        header: t("leave:balance.colDays"),
        align: "right",
        cell: (adj) => (
          <span
            className={cn(
              "text-xs font-bold tabular-nums",
              adj.days > 0 ? "text-success" : "text-destructive",
            )}
          >
            {adj.days > 0 ? `+${adj.days}` : adj.days}
          </span>
        ),
      },
      {
        id: "reason",
        header: t("leave:balance.colReason"),
        className: "text-xs text-foreground",
        cell: (adj) => adj.reason,
      },
      {
        id: "period",
        header: t("leave:balance.colPeriod"),
        className: "text-xs text-muted-foreground tabular-nums whitespace-nowrap",
        cell: (adj) =>
          adj.payrollMonth && adj.payrollYear ? `${adj.payrollMonth}/${adj.payrollYear}` : "—",
      },
      {
        id: "createdByName",
        header: t("leave:balance.colActor"),
        className: "text-xs text-muted-foreground whitespace-nowrap",
        cell: (adj) => adj.createdByName,
      },
    ],
    [t],
  )

  const handleSubmitAdjustment = () => {
    if (!targetRow) return
    const parsedDays = Number(adjDays)
    if (!Number.isFinite(parsedDays) || parsedDays === 0 || !adjReason.trim()) return

    if (adjType === "ENCASHMENT") {
      const pMonth = Number(payrollMonth)
      const pYear = Number(payrollYear)
      if (!Number.isInteger(pMonth) || pMonth < 1 || pMonth > 12 || pYear < 2000 || pYear > 2100) {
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
  }

  return (
    <>
      <DataTablePage<IEmployeeLeaveBalanceRow>
        title={t("leave:adminBalancesPage.title")}
        description={t("leave:adminBalancesPage.description")}
        variant="viewport"
        search={{
          value: searchTerm,
          placeholder: t("leave:adminBalancesPage.searchPlaceholder"),
          onSearch: setSearchTerm,
          onClear: () => {
            setSearchTerm("")
          },
        }}
        filters={
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {t("leave:adminBalancesPage.yearLabel")}:
            </span>
            <Input
              type="number"
              className="h-9 w-24"
              value={yearInput}
              onChange={(e) => {
                const raw = e.target.value
                setYearInput(raw)
                const parsed = Number(raw)
                if (/^\d{4}$/.test(raw) && parsed >= 2000 && parsed <= 2100) {
                  setParam("year", String(parsed), String(currentYear))
                }
              }}
            />
            {canUpdatePolicy ? (
              <Button asChild size="sm" variant="outline" className="gap-1.5">
                <Link to={ROUTES.ATTENDANCE.LEAVE_POLICY}>
                  <Settings2 className="size-4" />
                  <span>{t("leave:adminBalancesPage.policyLink")}</span>
                </Link>
              </Button>
            ) : null}
          </div>
        }
        columns={columns}
        data={rows}
        isLoading={isLoading}
        isFetching={isFetching}
        keyExtractor={(row) => row.employeeId}
        pagination={
          meta && meta.totalPages > 1
            ? {
                currentPage: meta.page,
                totalPages: meta.totalPages,
                totalItems: meta.total,
                itemsPerPage: meta.pageSize,
                onPageChange: setPage,
              }
            : undefined
        }
      />

      <AppDrawer
        isOpen={Boolean(historyRow)}
        onClose={() => {
          setHistoryRow(null)
        }}
        title={t("leave:adminBalancesPage.historyDrawerTitle", {
          name: historyRow?.fullName ?? "",
          year,
        })}
        description={historyRow?.email ?? ""}
        widthClassName="w-full sm:max-w-2xl"
      >
        <div className="space-y-4 p-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-border bg-muted/20 p-3 text-center">
              <p className="text-[11px] text-muted-foreground">{t("leave:balance.total")}</p>
              <p className="text-lg font-bold tabular-nums text-foreground">
                {detailSummary?.totalDays ?? historyRow?.totalDays ?? 0}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/20 p-3 text-center">
              <p className="text-[11px] text-muted-foreground">{t("leave:balance.used")}</p>
              <p className="text-lg font-bold tabular-nums text-foreground">
                {detailSummary?.usedDays ?? historyRow?.usedDays ?? 0}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/20 p-3 text-center">
              <p className="text-[11px] text-muted-foreground">{t("leave:balance.pending")}</p>
              <p className="text-lg font-bold tabular-nums text-warning">
                {detailSummary?.pendingDays ?? historyRow?.pendingDays ?? 0}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/20 p-3 text-center">
              <p className="text-[11px] text-muted-foreground">{t("leave:balance.remaining")}</p>
              <p className="text-lg font-bold tabular-nums text-primary">
                {detailSummary?.remainingDays ?? historyRow?.remainingDays ?? 0}
              </p>
            </div>
          </div>

          <DataTablePage<ILeaveBalanceAdjustment>
            variant="card"
            density="compact"
            title={t("leave:balance.historyTitle")}
            columns={historyColumns}
            data={detailSummary?.adjustments ?? []}
            isLoading={isDetailLoading}
            keyExtractor={(adj) => adj.id}
            emptyState={{
              title: t("leave:balance.historyEmpty", { year }),
            }}
          />
        </div>
      </AppDrawer>

      <Dialog
        open={Boolean(targetRow)}
        onOpenChange={(open) => {
          if (!open) setTargetRow(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {t("leave:adminBalancesPage.modalTitle", { name: targetRow?.fullName ?? "" })}
            </DialogTitle>
            <DialogDescription>{t("leave:adminBalancesPage.modalDescription")}</DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">
                {t("leave:adminBalancesPage.fieldType")}
              </label>
              <Select
                value={adjType}
                onValueChange={(value) => {
                  setAdjType(value as LeaveAdjustmentType)
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableAdjustmentTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {getAdjustmentLabel(type, t)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">
                {t("leave:adminBalancesPage.fieldDays")}
              </label>
              <Input
                type="number"
                step="0.5"
                value={adjDays}
                onChange={(e) => {
                  setAdjDays(e.target.value)
                }}
                placeholder="e.g. 2 or -1"
              />
              {adjType === "ENCASHMENT" ? (
                <p className="text-[11px] text-warning">
                  {t("leave:adminBalancesPage.fieldDaysEncashmentHint")}
                </p>
              ) : null}
            </div>

            {adjType === "ENCASHMENT" ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">
                    {t("leave:adminBalancesPage.fieldPayrollMonth")}
                  </label>
                  <Input
                    type="number"
                    min={1}
                    max={12}
                    value={payrollMonth}
                    onChange={(e) => {
                      setPayrollMonth(e.target.value)
                    }}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">
                    {t("leave:adminBalancesPage.fieldPayrollYear")}
                  </label>
                  <Input
                    type="number"
                    min={2000}
                    max={2100}
                    value={payrollYear}
                    onChange={(e) => {
                      setPayrollYear(e.target.value)
                    }}
                  />
                </div>
              </div>
            ) : null}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">
                {t("leave:adminBalancesPage.fieldReason")}
              </label>
              <Textarea
                rows={2}
                value={adjReason}
                onChange={(e) => {
                  setAdjReason(e.target.value)
                }}
                placeholder={t("leave:adminBalancesPage.fieldReasonPlaceholder")}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setTargetRow(null)
              }}
            >
              {t("common:actions.cancel")}
            </Button>
            <Button
              type="button"
              disabled={
                adjustMutation.isPending || !adjDays || Number(adjDays) === 0 || !adjReason.trim()
              }
              onClick={handleSubmitAdjustment}
              className="gap-1.5"
            >
              {adjustMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              <span>{t("leave:adminBalancesPage.submitAdjust")}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
