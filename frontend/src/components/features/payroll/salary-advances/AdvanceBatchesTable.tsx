import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { SALARY_ADVANCE_STATUS } from "@/config/entities/payroll.config"
import { formatCurrency } from "@/lib/utils"
import type { ISalaryAdvanceBatch } from "@/types/payroll.types"

import { Banknote } from "lucide-react"

/** Props contract for `AdvanceBatchesTable`. */
export interface IAdvanceBatchesTableProps {
  batches: ISalaryAdvanceBatch[]
  canApprove: boolean
  onDisburseBatch: (batchId: string) => void
}

/**
 * Presentational table listing company-wide advance batches with bulk disbursement trigger.
 *
 * @param props - Batch rows, approval permission flag, and bulk disburse handler (`IAdvanceBatchesTableProps`).
 */
export function AdvanceBatchesTable({
  batches,
  canApprove,
  onDisburseBatch,
}: IAdvanceBatchesTableProps) {
  return (
    <div className="border border-border rounded-xl bg-card overflow-hidden">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead>Tên đợt tạm ứng</TableHead>
            <TableHead>Kỳ trừ</TableHead>
            <TableHead>Công thức</TableHead>
            <TableHead className="text-center">Số NV</TableHead>
            <TableHead className="text-right">Tổng giải ngân</TableHead>
            <TableHead className="text-right">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {batches.map((batch) => {
            const count = batch.advances?.length ?? 0
            const total = (batch.advances ?? []).reduce((s, a) => s + Number(a.amount), 0)
            const hasPending = (batch.advances ?? []).some(
              (a) =>
                a.status === SALARY_ADVANCE_STATUS.PENDING ||
                a.status === SALARY_ADVANCE_STATUS.APPROVED,
            )
            return (
              <TableRow key={batch.id}>
                <TableCell>
                  <div className="font-medium">{batch.name}</div>
                  <div className="text-xs text-muted-foreground">{batch.reason}</div>
                </TableCell>
                <TableCell className="font-mono text-xs">
                  T{batch.deductStartMonth}/{batch.deductStartYear}
                </TableCell>
                <TableCell className="font-mono text-xs">{batch.formula}</TableCell>
                <TableCell className="text-center">{count}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {formatCurrency(total)}
                </TableCell>
                <TableCell className="text-right">
                  {canApprove && hasPending && (
                    <Button
                      size="sm"
                      className="rounded-full h-7 text-xs"
                      onClick={() => onDisburseBatch(batch.id)}
                    >
                      <Banknote className="size-3.5 mr-1" /> Giải ngân cả đợt
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            )
          })}
          {batches.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                Chưa có đợt tạm ứng công ty nào.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
