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
import { EMPLOYEE_STATUS } from "@/config/entities/employee.config"
import { formatCurrency } from "@/lib/utils"
import type { ISalaryAdvance } from "@/types/payroll.types"

/** Props contract for `TerminatedDebtTable`. */
export interface ITerminatedDebtTableProps {
  debts: ISalaryAdvance[]
  canApprove: boolean
  onSettleOutside: (id: string) => void
}

/**
 * Presentational table highlighting unpaid advance debts belonging to terminated employees,
 * with manual outside-payroll settlement action for Finance/Approvers.
 *
 * @param props - Outstanding debt rows and settlement callback (`ITerminatedDebtTableProps`).
 */
export function TerminatedDebtTable({
  debts,
  canApprove,
  onSettleOutside,
}: ITerminatedDebtTableProps) {
  return (
    <div className="border border-border rounded-xl bg-card overflow-hidden">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead>Nhân viên</TableHead>
            <TableHead>Trạng thái NV</TableHead>
            <TableHead className="text-right">Số tiền ứng</TableHead>
            <TableHead className="text-right">Dư nợ còn lại</TableHead>
            <TableHead className="text-right">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {debts.map((adv) => (
            <TableRow key={adv.id}>
              <TableCell className="font-medium">{adv.employee?.fullName}</TableCell>
              <TableCell>
                <StatusPill
                  label={adv.employee?.status ?? EMPLOYEE_STATUS.TERMINATED}
                  variant="danger"
                />
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCurrency(adv.amount)}
              </TableCell>
              <TableCell className="text-right font-bold text-destructive tabular-nums">
                {formatCurrency(adv.remainingAmount)}
              </TableCell>
              <TableCell className="text-right">
                {canApprove && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full h-7 text-xs"
                    onClick={() => onSettleOutside(adv.id)}
                  >
                    Tất toán ngoài bảng lương
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
          {debts.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                Không có nhân viên nghỉ việc nào còn dư nợ tạm ứng.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
