import {
  type IDataTableColumn,
  StatusPill,
  TABLE_COL_WIDTH,
  getTableColWidthPx,
} from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PAYROLL_STATUS, getPayrollStatusLabel } from "@/config/entities/payroll.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import { cn, formatCurrency } from "@/lib/utils"
import type { IPayroll } from "@/types/payroll.types"

import { useMemo } from "react"

import { CheckCircle2, MoreHorizontal, XCircle } from "lucide-react"

const getPayrollStatusVariant = (status: string): "info" | "success" | "danger" | "neutral" => {
  switch (status) {
    case PAYROLL_STATUS.APPROVED:
      return "success"
    case PAYROLL_STATUS.DRAFT:
      return "info"
    case PAYROLL_STATUS.REJECTED:
      return "danger"
    default:
      return "neutral"
  }
}

interface IUsePayrollManagementColumnsProps {
  onSelectPayroll: (id: string) => void
  onApprove: (id: string) => void
  onReject: (id: string) => void
}

/**
 * Hook returning DataTableColumn definitions for payroll cycles and approval workflows.
 */
export function usePayrollManagementColumns({
  onSelectPayroll,
  onApprove,
  onReject,
}: IUsePayrollManagementColumnsProps) {
  const { t, locale } = useLocale()
  const intlLocale = locale === SUPPORTED_LOCALES.EN ? "en-US" : "vi-VN"

  return useMemo<IDataTableColumn<IPayroll>[]>(
    () => [
      {
        id: "cycle",
        header: t("payroll:managementPayslips.management.columns.period"),
        width: getTableColWidthPx("TITLE"),
        minWidth: `${TABLE_COL_WIDTH.TITLE}px`,
        sticky: true,
        cell: (item) => (
          <div className="flex flex-col">
            <span className={TYPOGRAPHY.CELL_PRIMARY}>
              {item.name ||
                t("payroll:managementPayslips.common.periodMonthYear", {
                  month: item.periodMonth,
                  year: item.periodYear,
                })}
            </span>
            <span className={TYPOGRAPHY.CELL_SECONDARY}>
              T{item.periodMonth}/{item.periodYear} · {item.employeeCount ?? 0} NV ·{" "}
              {t("payroll:managementPayslips.management.columns.createdAt", {
                date: new Date(item.createdAt).toLocaleDateString(intlLocale),
              })}
            </span>
          </div>
        ),
      },
      {
        id: "totalAmount",
        header: t("payroll:managementPayslips.management.columns.totalAmount"),
        width: getTableColWidthPx("CURRENCY"),
        minWidth: `${TABLE_COL_WIDTH.CURRENCY}px`,
        align: "right",
        cell: (item) => (
          <span
            className={cn(
              TYPOGRAPHY.CELL_PRIMARY,
              "tabular-nums font-semibold text-emerald-600 dark:text-emerald-400",
            )}
          >
            {formatCurrency(item.totalAmount)}
          </span>
        ),
      },
      {
        id: "status",
        header: t("payroll:managementPayslips.management.columns.status"),
        width: getTableColWidthPx("STATUS"),
        minWidth: `${TABLE_COL_WIDTH.STATUS}px`,
        align: "center",
        cell: (item) => {
          const label = getPayrollStatusLabel(item.status)
          return <StatusPill label={label} variant={getPayrollStatusVariant(item.status)} />
        },
      },
      {
        id: "actions",
        header: "",
        width: getTableColWidthPx("ACTIONS"),
        minWidth: `${TABLE_COL_WIDTH.ACTIONS}px`,
        align: "right",
        sticky: true,
        cell: (item) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 rounded-full hover:bg-muted/60 transition-colors cursor-pointer"
                aria-label={t("common:actions.actions")}
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => event.stopPropagation()}
              >
                <MoreHorizontal className="size-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-48 rounded-xl shadow-md border-border"
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.stopPropagation()}
            >
              <DropdownMenuItem
                onClick={() => {
                  onSelectPayroll(item.id)
                }}
                className="cursor-pointer text-xs font-medium"
              >
                {t("common:actions.viewDetail")}
              </DropdownMenuItem>
              {item.status === PAYROLL_STATUS.DRAFT && (
                <>
                  <DropdownMenuItem
                    onClick={() => {
                      onApprove(item.id)
                    }}
                    className="cursor-pointer text-xs font-medium text-emerald-600 focus:text-emerald-600 focus:bg-emerald-50 dark:focus:bg-emerald-950/30"
                  >
                    <CheckCircle2 className="size-3.5 mr-2" />{" "}
                    {t("payroll:managementPayslips.management.actions.approvePayroll")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      onReject(item.id)
                    }}
                    className="cursor-pointer text-xs font-medium text-destructive focus:text-destructive focus:bg-destructive/10"
                  >
                    <XCircle className="size-3.5 mr-2" />{" "}
                    {t("payroll:managementPayslips.actions.reject")}
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [intlLocale, onApprove, onReject, onSelectPayroll, t],
  )
}
