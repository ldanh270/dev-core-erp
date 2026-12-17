import {
  AppPagination,
  DataTableToolbar,
  EmptyState,
  QueryState,
  StatusPill,
  usePrompt,
} from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PAYROLL_STATUS, getPayrollStatusLabel } from "@/config/entities/payroll.config"
import { useApprovePayroll, useRejectPayroll } from "@/hooks/payroll/use-payrolls"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { IPayroll } from "@/types/payroll.types"
import { formatCurrency } from "@/utils/formatters"

import { useState } from "react"

import { CheckCircle2, Clock, MoreHorizontal, XCircle } from "lucide-react"

import { PayrollDetailSheet } from "./PayrollDetailSheet"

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

/** Custom hook managing search filter and status filtering for payroll history runs. */
function usePayrollHistoryFilter(payrolls: IPayroll[]) {
  const [searchTerm, setSearchTerm] = useState("")
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  const filteredPayrolls = payrolls.filter((p) => {
    const s = searchTerm.toLowerCase()
    const periodStr = `${p.periodMonth}/${p.periodYear}`
    const periodStrZero = `${String(p.periodMonth).padStart(2, "0")}/${p.periodYear}`
    const statusStr = getPayrollStatusLabel(p.status).toLowerCase()
    return (
      p.id.toLowerCase().includes(s) ||
      periodStr.includes(s) ||
      periodStrZero.includes(s) ||
      statusStr.includes(s)
    )
  })

  const paginatedPayrolls = filteredPayrolls.slice((page - 1) * limit, page * limit)
  const totalPages = Math.ceil(filteredPayrolls.length / limit)

  const handleSearchChange = (val: string) => {
    setSearchTerm(val)
    setPage(1)
  }

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit)
    setPage(1)
  }

  return {
    searchTerm,
    page,
    limit,
    filteredPayrolls,
    paginatedPayrolls,
    totalPages,
    setPage,
    handleSearchChange,
    handleLimitChange,
  }
}

interface IPayrollHistoryTableProps {
  payrolls: IPayroll[]
  isLoading: boolean
}

/**
 * Data table displaying past payroll execution cycles, employee counts, and approval statuses.
 */
export function PayrollHistoryTable({ payrolls, isLoading }: IPayrollHistoryTableProps) {
  const { t } = useLocale()
  const prompt = usePrompt()
  const { mutate: approvePayroll } = useApprovePayroll()
  const { mutate: rejectPayroll } = useRejectPayroll()
  const [selectedPayrollId, setSelectedPayrollId] = useState<string | null>(null)

  const {
    searchTerm,
    page,
    limit,
    filteredPayrolls,
    paginatedPayrolls,
    totalPages,
    setPage,
    handleSearchChange,
    handleLimitChange,
  } = usePayrollHistoryFilter(payrolls)

  const handleApprove = (id: string) => {
    approvePayroll(id)
  }

  const handleReject = async (id: string) => {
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
  }

  return (
    <QueryState
      isLoading={isLoading}
      isEmpty={payrolls.length === 0}
      loadingFallback={
        <div className="w-full h-48 flex items-center justify-center border rounded-xl">
          <p className="text-muted-foreground">
            {t("payroll:managementPayslips.historyTable.loading")}
          </p>
        </div>
      }
      emptyFallback={
        <div className="p-8">
          <EmptyState
            icon={Clock}
            title={t("payroll:managementPayslips.historyTable.emptyTitle")}
            description={t("payroll:managementPayslips.historyTable.emptyDescription")}
          />
        </div>
      }
    >
      <DataTableToolbar
        searchQuery={searchTerm}
        onSearchChange={handleSearchChange}
        searchPlaceholder={t("payroll:managementPayslips.historyTable.searchPlaceholder")}
      />
      <div className="rounded-xl bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="h-10 min-w-12.5 px-4 py-3 font-medium text-xs text-muted-foreground uppercase text-center">
                #
              </TableHead>
              <TableHead className="h-10 hidden sm:table-cell px-4 py-3 font-medium text-xs text-muted-foreground uppercase whitespace-nowrap">
                {t("payroll:managementPayslips.historyTable.columns.payrollId")}
              </TableHead>
              <TableHead className="h-10 px-4 py-3 font-medium text-xs text-muted-foreground uppercase whitespace-nowrap">
                {t("payroll:managementPayslips.historyTable.columns.period")}
              </TableHead>
              <TableHead className="h-10 px-4 py-3 font-medium text-xs text-muted-foreground uppercase whitespace-nowrap">
                {t("payroll:managementPayslips.historyTable.columns.totalAmount")}
              </TableHead>
              <TableHead className="h-10 px-4 py-3 font-medium text-xs text-muted-foreground uppercase whitespace-nowrap">
                {t("payroll:managementPayslips.historyTable.columns.status")}
              </TableHead>
              <TableHead className="h-10 hidden md:table-cell px-4 py-3 font-medium text-xs text-muted-foreground uppercase whitespace-nowrap">
                {t("payroll:managementPayslips.historyTable.columns.createdAt")}
              </TableHead>
              <TableHead className="h-10 px-4 py-3 font-medium text-xs text-muted-foreground uppercase whitespace-nowrap text-right">
                {t("common:actions.actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedPayrolls.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-[60px] p-8">
                  <EmptyState
                    icon={Clock}
                    title={t("payroll:managementPayslips.historyTable.noMatchTitle")}
                    description={t("payroll:managementPayslips.historyTable.noMatchDescription")}
                  />
                </TableCell>
              </TableRow>
            ) : (
              paginatedPayrolls.map((payroll, index) => (
                <HistoryTableRow
                  key={payroll.id}
                  payroll={payroll}
                  indexNumber={(page - 1) * limit + index + 1}
                  onSelectPayroll={setSelectedPayrollId}
                  onApprove={handleApprove}
                  onReject={handleReject}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {filteredPayrolls.length > 0 && (
        <div className="bg-card rounded-xl border border-t-0 rounded-t-none">
          <AppPagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
            totalItems={filteredPayrolls.length}
            itemsPerPage={limit}
            onItemsPerPageChange={handleLimitChange}
          />
        </div>
      )}

      <PayrollDetailSheet
        payrollId={selectedPayrollId}
        onClose={() => {
          setSelectedPayrollId(null)
        }}
      />
    </QueryState>
  )
}

/** Presenter table row rendering single payroll cycle run metadata and actions. */
function HistoryTableRow({
  payroll,
  indexNumber,
  onSelectPayroll,
  onApprove,
  onReject,
}: {
  payroll: IPayroll
  indexNumber: number
  onSelectPayroll: (id: string) => void
  onApprove: (id: string) => void
  onReject: (id: string) => void
}) {
  const { t, locale } = useLocale()
  const isDraft = payroll.status === PAYROLL_STATUS.DRAFT
  const intlLocale = locale === SUPPORTED_LOCALES.EN ? "en-US" : "vi-VN"

  return (
    <TableRow key={payroll.id}>
      <TableCell className="h-[60px] px-4 py-3 text-center text-muted-foreground">
        {indexNumber}
      </TableCell>
      <TableCell className="h-[60px] hidden sm:table-cell px-4 py-3">
        <button
          type="button"
          onClick={() => {
            onSelectPayroll(payroll.id)
          }}
          className="font-medium text-primary hover:underline text-left cursor-pointer"
        >
          PAY-{payroll.id.substring(payroll.id.length - 8).toUpperCase()}
        </button>
      </TableCell>
      <TableCell className="h-[60px] px-4 py-3 font-medium">
        {payroll.periodMonth} / {payroll.periodYear}
      </TableCell>
      <TableCell className="h-[60px] px-4 py-3">{formatCurrency(payroll.totalAmount)}</TableCell>
      <TableCell className="h-[60px] px-4 py-3">
        <StatusPill
          label={getPayrollStatusLabel(payroll.status)}
          variant={getPayrollStatusVariant(payroll.status)}
        />
      </TableCell>
      <TableCell className="h-[60px] hidden md:table-cell px-4 py-3 text-muted-foreground">
        {new Intl.DateTimeFormat(intlLocale, {
          month: "short",
          day: "numeric",
          year: "numeric",
        }).format(new Date(payroll.createdAt))}
      </TableCell>
      <TableCell className="h-[60px] px-4 py-3 text-right">
        {isDraft ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0 rounded-full">
                <span className="sr-only">
                  {t("payroll:managementPayslips.historyTable.openMenu")}
                </span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40 rounded-xl">
              <DropdownMenuItem
                onClick={() => {
                  onApprove(payroll.id)
                }}
              >
                <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-600" />
                <span>{t("payroll:managementPayslips.actions.approve")}</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  onReject(payroll.id)
                }}
              >
                <XCircle className="mr-2 h-4 w-4 text-destructive" />
                <span>{t("payroll:managementPayslips.actions.reject")}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        )}
      </TableCell>
    </TableRow>
  )
}
