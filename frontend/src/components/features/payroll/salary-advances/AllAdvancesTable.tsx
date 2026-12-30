import { StatusPill } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { SALARY_ADVANCE_SOURCE, SALARY_ADVANCE_STATUS } from "@/config/entities/payroll.config"
import {
  getAdvanceStatusVariant,
  getSalaryAdvanceStatusLabel,
} from "@/hooks/payroll/use-salary-advances-page"
import { formatCurrency } from "@/lib/utils"
import type { ISalaryAdvance } from "@/types/payroll.types"

import { AlertTriangle, Banknote, CheckCircle2, XCircle } from "lucide-react"

/** Props contract for `AllAdvancesTable`. */
export interface IAllAdvancesTableProps {
  advances: ISalaryAdvance[]
  outstandingDebtByEmployee: ReadonlyMap<string, number>
  canApprove: boolean
  onApprove: (id: string) => void
  onReject: (id: string) => void
  onDisburse: (id: string) => void
}

/**
 * HR/Finance management table for all employee salary advances with inline base-salary
 * and active-debt soft-warnings prior to approval or disbursement.
 *
 * @param props - All advances, debt lookup map, and lifecycle handlers (`IAllAdvancesTableProps`).
 */
export function AllAdvancesTable({
  advances,
  outstandingDebtByEmployee,
  canApprove,
  onApprove,
  onReject,
  onDisburse,
}: IAllAdvancesTableProps) {
  return (
    <div className="border border-border rounded-xl bg-card overflow-hidden">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead>Nhân viên</TableHead>
            <TableHead>Nguồn</TableHead>
            <TableHead>Kỳ trừ</TableHead>
            <TableHead>Lý do</TableHead>
            <TableHead className="text-right">Số tiền</TableHead>
            <TableHead className="text-right">Còn nợ</TableHead>
            <TableHead className="text-center">Trạng thái</TableHead>
            <TableHead className="text-right">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {advances.map((adv) => {
            const baseSalary = Number(adv.employee?.salaryConfigs?.[0]?.baseSalary ?? 0)
            const currentDebt = outstandingDebtByEmployee.get(adv.employeeId) ?? 0
            const projectedTotal =
              adv.status === SALARY_ADVANCE_STATUS.PENDING
                ? currentDebt + Number(adv.amount ?? 0)
                : currentDebt
            const exceedsBase = baseSalary > 0 && projectedTotal > baseSalary
            const exceedsHalfBase =
              !exceedsBase &&
              adv.status === SALARY_ADVANCE_STATUS.PENDING &&
              baseSalary > 0 &&
              projectedTotal > baseSalary * 0.5

            return (
              <TableRow key={adv.id}>
                <TableCell className="font-medium">
                  <div>{adv.employee?.fullName}</div>
                  <div className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    {adv.employee?.employeeCode && <span>{adv.employee.employeeCode}</span>}
                    {baseSalary > 0 && <span>LCB: {formatCurrency(baseSalary)}</span>}
                    {currentDebt > 0 && (
                      <span className="text-amber-600 dark:text-amber-400">
                        Đang nợ: {formatCurrency(currentDebt)}
                      </span>
                    )}
                  </div>
                  {(exceedsBase || exceedsHalfBase) && (
                    <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-400">
                      <AlertTriangle className="size-3 shrink-0" />
                      {exceedsBase
                        ? "Tổng nợ dự kiến vượt lương cơ bản"
                        : "Tổng nợ dự kiến vượt 50% lương cơ bản"}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-[10px]">
                    {adv.source === SALARY_ADVANCE_SOURCE.COMPANY_BATCH ? "Đợt công ty" : "Cá nhân"}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-xs">
                  T{adv.deductStartMonth}/{adv.deductStartYear}
                </TableCell>
                <TableCell className="max-w-56 truncate" title={adv.reason}>
                  {adv.reason}
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {formatCurrency(adv.amount)}
                </TableCell>
                <TableCell className="text-right font-semibold text-amber-600 tabular-nums">
                  {formatCurrency(adv.remainingAmount)}
                </TableCell>
                <TableCell className="text-center">
                  <StatusPill
                    label={getSalaryAdvanceStatusLabel(adv.status)}
                    variant={getAdvanceStatusVariant(adv.status)}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    {canApprove && adv.status === SALARY_ADVANCE_STATUS.PENDING && (
                      <>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-emerald-600"
                          onClick={() => onApprove(adv.id)}
                        >
                          <CheckCircle2 className="size-3.5 mr-1" /> Duyệt
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-destructive"
                          onClick={() => onReject(adv.id)}
                        >
                          <XCircle className="size-3.5 mr-1" /> Từ chối
                        </Button>
                      </>
                    )}
                    {canApprove && adv.status === SALARY_ADVANCE_STATUS.APPROVED && (
                      <Button
                        size="sm"
                        className="h-7 px-2.5 rounded-full text-xs"
                        onClick={() => onDisburse(adv.id)}
                      >
                        <Banknote className="size-3.5 mr-1" /> Giải ngân
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
          {advances.length === 0 && (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                Chưa có bản ghi tạm ứng nào.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
