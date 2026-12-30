import { Badge } from "@/components/ui/badge"
import { COMPONENT_TYPE } from "@/config/entities/payroll.config"
import type {
  IOverrideAuditSummary,
  SelectedMatrixTarget,
} from "@/hooks/payroll/use-payroll-detail-sheet"
import { cn, formatCurrency } from "@/lib/utils"
import type {
  IPayrollItem,
  IPayrollWithPayslips,
  IPayslipWithEmployee,
} from "@/types/payroll.types"

/** Props contract for `PayrollMatrixTable`. */
export interface IPayrollMatrixTableProps {
  payroll: IPayrollWithPayslips
  items: IPayrollItem[]
  payslips: IPayslipWithEmployee[]
  columnTotals: ReadonlyMap<string, number>
  selectedTarget: SelectedMatrixTarget
  latestColumnOverrideAudit: ReadonlyMap<string, IOverrideAuditSummary>
  latestCellOverrideAudit: ReadonlyMap<string, IOverrideAuditSummary>
  onSelectTarget: (target: SelectedMatrixTarget) => void
  onDoubleClickTarget: (target: SelectedMatrixTarget) => void
  onSelectPayslip: (payslip: IPayslipWithEmployee) => void
}

/**
 * Excel-style Payroll Matrix table rendering frozen employee columns, union `PayrollItem`
 * columns (`—` for non-applicable cells), override audit tooltips, and footer rollup totals.
 *
 * @param props - Matrix rows, union columns, totals, and selection callbacks (`IPayrollMatrixTableProps`).
 */
export function PayrollMatrixTable({
  payroll,
  items,
  payslips,
  columnTotals,
  selectedTarget,
  latestColumnOverrideAudit,
  latestCellOverrideAudit,
  onSelectTarget,
  onDoubleClickTarget,
  onSelectPayslip,
}: IPayrollMatrixTableProps) {
  return (
    <div className="border border-border rounded-xl bg-card overflow-x-auto">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="bg-muted/60 border-b border-border">
            <th className="sticky left-0 z-20 bg-muted px-3 py-2.5 text-center font-semibold text-muted-foreground border-r border-border w-10">
              #
            </th>
            <th className="sticky left-10 z-20 bg-muted px-3 py-2.5 text-left font-semibold text-foreground border-r border-border min-w-48">
              Nhân viên
            </th>
            {items.map((item) => {
              const isColSelected =
                selectedTarget?.kind === "column" && selectedTarget.item.id === item.id
              const colAudit = item.overrideFormula
                ? latestColumnOverrideAudit.get(item.code)
                : undefined
              const colOverrideNote = colAudit
                ? `Ghi đè cột bởi ${colAudit.actor}: "${colAudit.reason}"`
                : "Cột đã được ghi đè công thức"
              return (
                <th
                  key={item.id}
                  onClick={() => onSelectTarget({ kind: "column", item })}
                  title={`Mã: ${item.code} | Công thức: ${item.overrideFormula ?? item.formulaSnapshot}${item.overrideFormula ? ` | ${colOverrideNote}` : ""}`}
                  className={cn(
                    "px-3 py-2.5 text-right font-semibold border-r border-border whitespace-nowrap cursor-pointer transition-colors min-w-32 relative",
                    item.type === COMPONENT_TYPE.ADDITION
                      ? "text-emerald-700 dark:text-emerald-400"
                      : item.type === COMPONENT_TYPE.DEDUCTION
                        ? "text-rose-700 dark:text-rose-400"
                        : "text-muted-foreground",
                    isColSelected && "ring-2 ring-inset ring-primary bg-primary/10",
                  )}
                >
                  <div className="flex flex-col items-end">
                    <span>{item.name}</span>
                    <span className="font-mono text-[10px] opacity-70">{item.code}</span>
                  </div>
                  {item.overrideFormula && (
                    <span
                      className="absolute top-0 right-0 size-2 bg-amber-500 rounded-bl"
                      title={colOverrideNote}
                    />
                  )}
                </th>
              )
            })}
            <th className="px-3 py-2.5 text-right font-semibold text-emerald-700 dark:text-emerald-400 border-r border-border whitespace-nowrap min-w-32 bg-emerald-500/5">
              Tổng thu nhập
            </th>
            <th className="px-3 py-2.5 text-right font-semibold text-destructive border-r border-border whitespace-nowrap min-w-32 bg-destructive/5">
              Tổng khấu trừ
            </th>
            <th className="px-3 py-2.5 text-right font-semibold text-foreground border-r border-border whitespace-nowrap min-w-32">
              Lương Net
            </th>
            <th className="px-3 py-2.5 text-right font-semibold text-amber-700 dark:text-amber-400 border-r border-border whitespace-nowrap min-w-28">
              Tạm ứng
            </th>
            <th className="sticky right-0 z-20 bg-muted px-3 py-2.5 text-right font-bold text-primary whitespace-nowrap min-w-36 border-l border-primary/20 shadow-[-6px_0_12px_-6px_rgba(0,0,0,0.12)]">
              Thực nhận
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {payslips.map((ps, rowIdx) => {
            const detailByItemId = new Map(
              (ps.details ?? [])
                .filter((d) => Boolean(d.payrollItemId))
                .map((d) => [d.payrollItemId as string, d] as const),
            )

            return (
              <tr key={ps.id} className="hover:bg-muted/30 transition-colors">
                <td className="sticky left-0 z-10 bg-card px-3 py-2.5 text-center text-muted-foreground border-r border-border">
                  {rowIdx + 1}
                </td>
                <td
                  className="sticky left-10 z-10 bg-card px-3 py-2.5 border-r border-border cursor-pointer hover:text-primary"
                  onClick={() => onSelectPayslip(ps)}
                >
                  <div className="font-medium text-foreground truncate">
                    {ps.employee?.fullName}
                  </div>
                  <div className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                    <span>{ps.employee?.employeeCode || ps.employee?.email}</span>
                    {ps.salaryConfig?.template?.name && (
                      <Badge variant="secondary" className="text-[9px] px-1 py-0">
                        {ps.salaryConfig.template.name}
                      </Badge>
                    )}
                  </div>
                </td>

                {items.map((item) => {
                  const detail = detailByItemId.get(item.id)
                  if (!detail) {
                    return (
                      <td
                        key={item.id}
                        className="px-3 py-2.5 text-right text-muted-foreground/40 border-r border-border tabular-nums"
                      >
                        —
                      </td>
                    )
                  }
                  const isCellSelected =
                    selectedTarget?.kind === "cell" && selectedTarget.detail.id === detail.id
                  const cellAudit = detail.overrideFormula
                    ? latestCellOverrideAudit.get(`${ps.id}:${item.code}`)
                    : undefined
                  const cellOverrideNote = cellAudit
                    ? `Ghi đè ô bởi ${cellAudit.actor}: "${cellAudit.reason}"`
                    : "Ô đã ghi đè công thức riêng"
                  return (
                    <td
                      key={item.id}
                      onClick={() => onSelectTarget({ kind: "cell", payslip: ps, item, detail })}
                      onDoubleClick={() =>
                        onDoubleClickTarget({ kind: "cell", payslip: ps, item, detail })
                      }
                      title={`Công thức: ${detail.overrideFormula ?? detail.formulaUsed ?? item.formulaSnapshot}${detail.overrideFormula ? ` | ${cellOverrideNote}` : ""}`}
                      className={cn(
                        "px-3 py-2.5 text-right border-r border-border tabular-nums cursor-pointer relative",
                        isCellSelected && "ring-2 ring-inset ring-primary bg-primary/10",
                      )}
                    >
                      {formatCurrency(detail.value)}
                      {detail.overrideFormula && (
                        <span
                          className="absolute top-0 right-0 size-2 bg-amber-500 rounded-bl"
                          title={cellOverrideNote}
                        />
                      )}
                    </td>
                  )
                })}

                <td className="px-3 py-2.5 text-right font-semibold text-emerald-600 dark:text-emerald-400 border-r border-border tabular-nums bg-emerald-500/5">
                  {formatCurrency(ps.totalAdditions)}
                </td>
                <td className="px-3 py-2.5 text-right font-semibold text-destructive border-r border-border tabular-nums bg-destructive/5">
                  {formatCurrency(ps.totalDeductions)}
                </td>
                <td className="px-3 py-2.5 text-right font-semibold text-foreground border-r border-border tabular-nums">
                  {formatCurrency(ps.netSalary)}
                </td>
                <td className="px-3 py-2.5 text-right font-medium text-amber-600 dark:text-amber-400 border-r border-border tabular-nums">
                  {Number(ps.totalAdvanceDeducted ?? 0) > 0
                    ? `-${formatCurrency(ps.totalAdvanceDeducted ?? 0)}`
                    : "—"}
                </td>
                <td className="sticky right-0 z-10 bg-card px-3 py-2.5 text-right font-bold text-primary tabular-nums border-l border-primary/20 shadow-[-6px_0_12px_-6px_rgba(0,0,0,0.12)]">
                  {formatCurrency(ps.takeHomePay ?? ps.netSalary)}
                </td>
              </tr>
            )
          })}

          {payslips.length === 0 && (
            <tr>
              <td colSpan={items.length + 7} className="text-center py-10 text-muted-foreground">
                Chưa có phiếu lương nào trong bảng lương này.
              </td>
            </tr>
          )}
        </tbody>

        {payslips.length > 0 && (
          <tfoot>
            <tr className="bg-muted/70 border-t-2 border-border font-bold">
              <td
                colSpan={2}
                className="sticky left-0 z-10 bg-muted px-3 py-2.5 text-right uppercase text-[11px] border-r border-border"
              >
                Tổng cộng ({payslips.length} NV)
              </td>
              {items.map((item) => (
                <td
                  key={item.id}
                  className="px-3 py-2.5 text-right border-r border-border tabular-nums"
                >
                  {formatCurrency(columnTotals.get(item.id) ?? 0)}
                </td>
              ))}
              <td className="px-3 py-2.5 text-right text-emerald-700 dark:text-emerald-400 border-r border-border tabular-nums">
                {formatCurrency(payroll.totalAdditions ?? 0)}
              </td>
              <td className="px-3 py-2.5 text-right text-destructive border-r border-border tabular-nums">
                {formatCurrency(payroll.totalDeductions ?? 0)}
              </td>
              <td className="px-3 py-2.5 text-right border-r border-border tabular-nums">
                {formatCurrency(payroll.totalNet ?? payroll.totalAmount)}
              </td>
              <td className="px-3 py-2.5 text-right text-amber-700 dark:text-amber-400 border-r border-border tabular-nums">
                {formatCurrency(payroll.totalAdvanceDeducted ?? 0)}
              </td>
              <td className="sticky right-0 z-10 bg-muted px-3 py-2.5 text-right text-primary tabular-nums border-l border-primary/20 shadow-[-6px_0_12px_-6px_rgba(0,0,0,0.12)]">
                {formatCurrency(payroll.totalTakeHome ?? payroll.totalAmount)}
              </td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  )
}
