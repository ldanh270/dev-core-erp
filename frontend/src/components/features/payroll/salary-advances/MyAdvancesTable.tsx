import { StatusPill } from "@/components/common"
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
import {
  getAdvanceStatusVariant,
  getSalaryAdvanceStatusLabel,
} from "@/hooks/payroll/use-salary-advances-page"
import { formatCurrency } from "@/lib/utils"
import type { ISalaryAdvance } from "@/types/payroll.types"

/** Props contract for `MyAdvancesTable`. */
export interface IMyAdvancesTableProps {
  advances: ISalaryAdvance[]
  onCancel: (id: string) => void
}

/**
 * Presentational table showing the authenticated employee's own salary advance requests.
 *
 * @param props - Employee advance rows and cancellation callback (`IMyAdvancesTableProps`).
 */
export function MyAdvancesTable({ advances, onCancel }: IMyAdvancesTableProps) {
  return (
    <div className="border border-border rounded-xl bg-card overflow-hidden">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead>Kỳ bắt đầu trừ</TableHead>
            <TableHead>Lý do</TableHead>
            <TableHead className="text-right">Số tiền ứng</TableHead>
            <TableHead className="text-right">Còn lại</TableHead>
            <TableHead className="text-center">Trạng thái</TableHead>
            <TableHead className="text-right">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {advances.map((adv) => (
            <TableRow key={adv.id}>
              <TableCell className="font-mono text-xs">
                T{adv.deductStartMonth}/{adv.deductStartYear}
              </TableCell>
              <TableCell>{adv.reason}</TableCell>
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
                {adv.status === SALARY_ADVANCE_STATUS.PENDING && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive"
                    onClick={() => onCancel(adv.id)}
                  >
                    Hủy đơn
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
          {advances.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                Bạn chưa có khoản tạm ứng lương nào.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
