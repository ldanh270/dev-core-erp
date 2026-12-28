import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import type { IPayrollAuditLog } from "@/types/payroll.types"

import { History } from "lucide-react"

/** Props contract for `PayrollAuditLogSheet`. */
export interface IPayrollAuditLogSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  auditLogs: IPayrollAuditLog[]
}

/**
 * Slide-over audit trail drawer listing all formula edits, adjustment syncs,
 * recalculations, and lifecycle transitions for a payroll run.
 *
 * @param props - Open state and chronological audit entries (`IPayrollAuditLogSheetProps`).
 */
export function PayrollAuditLogSheet({
  open,
  onOpenChange,
  auditLogs,
}: IPayrollAuditLogSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[95vw] sm:max-w-xl overflow-y-auto p-6">
        <SheetHeader className="mb-4 p-0">
          <SheetTitle className="flex items-center gap-2">
            <History className="size-5 text-primary" /> Lịch sử chỉnh sửa & Kiểm toán bảng lương
          </SheetTitle>
        </SheetHeader>
        <div className="space-y-3">
          {auditLogs.map((log) => (
            <div key={log.id} className="rounded-xl border border-border p-3.5 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary" className="font-mono text-[10px]">
                  {log.action}
                </Badge>
                <span className="text-muted-foreground">
                  {new Date(log.createdAt).toLocaleString("vi-VN")}
                </span>
              </div>
              <p className="font-medium text-foreground">{log.reason}</p>
              {log.targetCode && (
                <p className="font-mono text-[11px] text-primary">Mã: {log.targetCode}</p>
              )}
              {(log.oldFormula || log.newFormula) && (
                <div className="bg-muted/50 rounded-lg p-2 font-mono text-[11px] space-y-0.5">
                  {log.oldFormula && (
                    <div className="text-destructive line-through">- {log.oldFormula}</div>
                  )}
                  {log.newFormula && (
                    <div className="text-emerald-600 dark:text-emerald-400">+ {log.newFormula}</div>
                  )}
                </div>
              )}
              <div className="text-muted-foreground">
                Thực hiện bởi: <span className="text-foreground">{log.actedBy.fullName}</span>
              </div>
            </div>
          ))}
          {auditLogs.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-8">
              Chưa có bản ghi lịch sử nào.
            </p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
