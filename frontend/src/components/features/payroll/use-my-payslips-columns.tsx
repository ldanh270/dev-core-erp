import {
  type IDataTableColumn,
  StatusPill,
  TABLE_COL_WIDTH,
  getTableColWidthPx,
} from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  PAYROLL_STATUS,
  PAYSLIP_RECEIPT_STATUS,
  getPayrollStatusLabel,
  getPayslipReceiptStatusLabel,
} from "@/config/entities/payroll.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { cn, formatCurrency } from "@/lib/utils"
import type { IPayslip } from "@/types/payroll.types"

import { useMemo } from "react"

import { CalendarDays, ChevronRight } from "lucide-react"

const getPayrollStatusVariant = (status?: string): "info" | "success" | "danger" | "neutral" => {
  switch (status) {
    case PAYROLL_STATUS.APPROVED:
    case PAYROLL_STATUS.PAID:
      return "success"
    case PAYROLL_STATUS.PENDING_APPROVAL:
      return "info"
    case PAYROLL_STATUS.REJECTED:
      return "danger"
    default:
      return "neutral"
  }
}

const getReceiptStatusVariant = (receiptStatus?: string): "success" | "neutral" => {
  return receiptStatus === PAYSLIP_RECEIPT_STATUS.RECEIVED ? "success" : "neutral"
}

interface IUseMyPayslipsColumnsProps {
  page: number
  limit: number
  onSelectPayslip: (payslip: IPayslip) => void
}

/**
 * Hook returning DataTableColumn definitions for employee personal payslips table.
 */
export function useMyPayslipsColumns({ page, limit, onSelectPayslip }: IUseMyPayslipsColumnsProps) {
  const { t } = useLocale()

  return useMemo<IDataTableColumn<IPayslip>[]>(
    () => [
      {
        id: "index",
        header: "#",
        width: getTableColWidthPx("INDEX"),
        minWidth: `${TABLE_COL_WIDTH.INDEX}px`,
        align: "center",
        sticky: true,
        cell: (_, index) => (
          <span className={TYPOGRAPHY.CELL_CODE}>{(page - 1) * limit + index + 1}</span>
        ),
      },
      {
        id: "period",
        header: t("payroll:managementPayslips.myPayslips.columns.period"),
        width: getTableColWidthPx("TITLE"),
        minWidth: `${TABLE_COL_WIDTH.TITLE}px`,
        sticky: true,
        cell: (payslip) => (
          <button
            type="button"
            className="flex items-center gap-3 cursor-pointer group text-left focus:outline-none"
            onClick={() => {
              onSelectPayslip(payslip)
            }}
          >
            <div className="size-8 shrink-0 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              <CalendarDays className="size-4" />
            </div>
            <div className="min-w-0">
              <div
                className={cn(
                  TYPOGRAPHY.CELL_PRIMARY,
                  "font-semibold text-foreground group-hover:text-primary transition-colors",
                )}
              >
                {t("payroll:managementPayslips.common.periodMonthYear", {
                  month: payslip.periodMonth ?? "",
                  year: payslip.periodYear ?? "",
                })}
              </div>
              <div
                className={cn(TYPOGRAPHY.CELL_SECONDARY, "flex items-center gap-2 mt-0.5 text-xs")}
              >
                <span>{t("payroll:managementPayslips.myPayslips.columns.regularPeriod")}</span>
                {payslip.isPreview ? (
                  <Badge
                    variant="secondary"
                    className="rounded-full text-[10px] px-2 py-0 shadow-none font-normal"
                  >
                    {t("payroll:managementPayslips.myPayslips.columns.previewBadge")}
                  </Badge>
                ) : null}
              </div>
            </div>
          </button>
        ),
      },
      {
        id: "workingDays",
        header: t("payroll:managementPayslips.myPayslips.columns.workingDays"),
        width: getTableColWidthPx("CODE"),
        minWidth: `${TABLE_COL_WIDTH.CODE}px`,
        align: "center",
        hideBelow: "md",
        cell: (payslip) => (
          <span className={TYPOGRAPHY.CELL_SECONDARY}>
            <span className="font-semibold text-foreground">{payslip.workingDays}</span>{" "}
            {t("payroll:managementPayslips.myPayslips.columns.daysUnit")}
          </span>
        ),
      },
      {
        id: "overtimeMinutes",
        header: t("payroll:managementPayslips.myPayslips.columns.overtime"),
        width: getTableColWidthPx("CODE"),
        minWidth: `${TABLE_COL_WIDTH.CODE}px`,
        align: "center",
        hideBelow: "md",
        cell: (payslip) => (
          <span className={TYPOGRAPHY.CELL_SECONDARY}>
            <span className="font-semibold text-foreground">{payslip.overtimeMinutes}</span>{" "}
            {t("payroll:managementPayslips.myPayslips.columns.minutesUnit")}
          </span>
        ),
      },
      {
        id: "status",
        header: t("payroll:managementPayslips.myPayslips.columns.approvalStatus"),
        width: getTableColWidthPx("STATUS"),
        minWidth: `${TABLE_COL_WIDTH.STATUS}px`,
        cell: (payslip) => (
          <StatusPill
            label={
              payslip.status
                ? getPayrollStatusLabel(payslip.status)
                : t("payroll:managementPayslips.myPayslips.columns.unknownStatus")
            }
            variant={getPayrollStatusVariant(payslip.status)}
          />
        ),
      },
      {
        id: "receiptStatus",
        header: t("payroll:managementPayslips.myPayslips.columns.receiptStatus"),
        width: getTableColWidthPx("STATUS"),
        minWidth: `${TABLE_COL_WIDTH.STATUS}px`,
        cell: (payslip) => (
          <StatusPill
            label={getPayslipReceiptStatusLabel(payslip.receiptStatus)}
            variant={getReceiptStatusVariant(payslip.receiptStatus)}
          />
        ),
      },
      {
        id: "netSalary",
        header: t("payroll:managementPayslips.myPayslips.columns.netSalary"),
        width: getTableColWidthPx("CURRENCY"),
        minWidth: `${TABLE_COL_WIDTH.CURRENCY}px`,
        align: "right",
        cell: (payslip) => (
          <span className={cn(TYPOGRAPHY.CELL_PRIMARY, "font-bold text-primary text-sm")}>
            {formatCurrency(payslip.netSalary)}
          </span>
        ),
      },
      {
        id: "action",
        header: "",
        width: getTableColWidthPx("INDEX"),
        minWidth: `${TABLE_COL_WIDTH.INDEX}px`,
        align: "center",
        cell: (payslip) => (
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-full text-muted-foreground hover:text-foreground cursor-pointer"
            onClick={() => {
              onSelectPayslip(payslip)
            }}
            aria-label={t("payroll:managementPayslips.myPayslips.columns.viewDetailAria")}
          >
            <ChevronRight className="size-4" />
          </Button>
        ),
      },
    ],
    [page, limit, onSelectPayslip, t],
  )
}
