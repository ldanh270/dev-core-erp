import { AlertTriangle, CheckCircle2, Loader2, Users } from "lucide-react"

/** Props contract for `PayrollEligiblePreviewPanel`. */
export interface IPayrollEligiblePreviewPanelProps {
  month: number
  year: number
  isPreviewing: boolean
  hasPreview: boolean
  eligibleCount: number
  excludedDupCount: number
  excludedNoCfgCount: number
}

/**
 * Displays live dry-run counts of eligible, duplicate-payrolled, and unconfigured employees
 * inside `GeneratePayrollModal`.
 *
 * @param props - Target period, loading flag, and eligibility summary counts (`IPayrollEligiblePreviewPanelProps`).
 */
export function PayrollEligiblePreviewPanel({
  month,
  year,
  isPreviewing,
  hasPreview,
  eligibleCount,
  excludedDupCount,
  excludedNoCfgCount,
}: IPayrollEligiblePreviewPanelProps) {
  return (
    <div className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-2 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-foreground flex items-center gap-1.5">
          <Users className="size-3.5 text-primary" /> Dự kiến nhân viên được tính lương
        </span>
        {isPreviewing && <Loader2 className="size-3.5 animate-spin text-muted-foreground" />}
      </div>

      {hasPreview && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
            <CheckCircle2 className="size-3.5 shrink-0" />
            <span>
              Hợp lệ: <strong>{eligibleCount}</strong> nhân viên sẽ được tạo phiếu lương.
            </span>
          </div>

          {excludedDupCount > 0 && (
            <div className="flex items-start gap-1.5 text-amber-700 dark:text-amber-400">
              <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
              <span>
                Tự động bỏ qua <strong>{excludedDupCount}</strong> nhân viên đã nằm trong bảng lương
                khác kỳ {month}/{year}.
              </span>
            </div>
          )}

          {excludedNoCfgCount > 0 && (
            <div className="flex items-start gap-1.5 text-muted-foreground">
              <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
              <span>
                Bỏ qua <strong>{excludedNoCfgCount}</strong> nhân viên chưa có cấu hình lương
                (EmployeeSalaryConfig).
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
