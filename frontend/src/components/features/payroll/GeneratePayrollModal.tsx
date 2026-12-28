import { PayrollScopeSelector } from "@/components/features/payroll/PayrollScopeSelector"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PAYROLL_SCOPE_TYPE, type PayrollScopeType } from "@/config/entities/payroll.config"
import { useGeneratePayroll, usePreviewEligibleEmployees } from "@/hooks/payroll/use-payrolls"
import type { IPayrollScopeTargets, IPreviewEligibleEmployeesResult } from "@/types/payroll.types"

import { useEffect, useMemo, useState } from "react"

import { AlertTriangle, CalendarDays, CheckCircle2, Loader2, Users } from "lucide-react"

export interface IGeneratePayrollModalProps {
  triggerLabel?: string
  trigger?: React.ReactNode
}

/**
 * Payroll generation modal with ApplyScope filtering and automatic duplicate-employee exclusion
 * (hides/ignores employees already included in another active payroll for the same period).
 */
export function GeneratePayrollModal({ triggerLabel, trigger }: IGeneratePayrollModalProps = {}) {
  const [open, setOpen] = useState(false)
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1

  const [month, setMonth] = useState<number>(currentMonth)
  const [year, setYear] = useState<number>(currentYear)
  const [name, setName] = useState("")
  const [scopeType, setScopeType] = useState<PayrollScopeType>(PAYROLL_SCOPE_TYPE.ALL)
  const [targets, setTargets] = useState<IPayrollScopeTargets>({})
  const [preview, setPreview] = useState<IPreviewEligibleEmployeesResult | null>(null)

  const { mutateAsync: fetchPreview, isPending: isPreviewing } = usePreviewEligibleEmployees()
  const { mutateAsync: generatePayroll, isPending } = useGeneratePayroll()

  // Fetch ALL excluded employees for the selected month/year so EMPLOYEES picker hides duplicates
  const [periodExcludedMap, setPeriodExcludedMap] = useState<Map<string, string>>(new Map())

  useEffect(() => {
    if (!open) return
    let cancelled = false
    void fetchPreview({ month, year, scopeType: PAYROLL_SCOPE_TYPE.ALL })
      .then((res) => {
        if (cancelled) return
        setPeriodExcludedMap(
          new Map(res.excludedAlreadyPayrolled.map((e) => [e.id, e.existingPayrollName] as const)),
        )
      })
      .catch(() => {
        // Ignore transient preview errors
      })
    return () => {
      cancelled = true
    }
  }, [open, month, year, fetchPreview])

  useEffect(() => {
    if (!open) return
    let cancelled = false
    const timer = setTimeout(() => {
      void fetchPreview({ month, year, scopeType, targets })
        .then((res) => {
          if (!cancelled) setPreview(res)
        })
        .catch(() => {
          if (!cancelled) setPreview(null)
        })
    }, 200)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [open, month, year, scopeType, targets, fetchPreview])

  const eligibleCount = preview?.eligibleEmployees.length ?? 0
  const excludedDupCount = preview?.excludedAlreadyPayrolled.length ?? 0
  const excludedNoCfgCount = preview?.excludedMissingSalaryConfig.length ?? 0

  const defaultPlaceholder = useMemo(() => `Bảng lương tháng ${month}/${year}`, [month, year])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await generatePayroll({
      month,
      year,
      name: name.trim() || undefined,
      scopeType,
      targets,
    })
    setOpen(false)
    setName("")
    setScopeType(PAYROLL_SCOPE_TYPE.ALL)
    setTargets({})
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button className="rounded-full shadow-xs gap-1.5 font-semibold cursor-pointer">
            <CalendarDays className="size-4" />
            {triggerLabel ?? "Tạo bảng lương"}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto p-6 border border-border bg-background shadow-none rounded-xl">
        <DialogHeader className="mb-4">
          <DialogTitle className="font-serif text-2xl tracking-tight text-foreground">
            Khởi tạo bảng lương mới
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Chọn kỳ lương và phạm vi áp dụng. Nhân viên đã có trong bảng lương khác cùng kỳ sẽ tự
            động được ẩn và bỏ qua để tránh tính trùng.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Tháng</Label>
              <Select value={String(month)} onValueChange={(v) => setMonth(Number(v))}>
                <SelectTrigger className="rounded-xl h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <SelectItem key={m} value={String(m)}>
                      Tháng {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Năm</Label>
              <Select value={String(year)} onValueChange={(v) => setYear(Number(v))}>
                <SelectTrigger className="rounded-xl h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {[currentYear - 1, currentYear, currentYear + 1].map((y) => (
                    <SelectItem key={y} value={String(y)}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Tên bảng lương (tùy chọn)</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={defaultPlaceholder}
              className="rounded-xl h-10"
            />
          </div>

          <PayrollScopeSelector
            scopeType={scopeType}
            targets={targets}
            onScopeTypeChange={setScopeType}
            onTargetsChange={setTargets}
            excludedEmployeeReasons={periodExcludedMap}
          />

          {/* Live Eligible Preview Panel */}
          <div className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground flex items-center gap-1.5">
                <Users className="size-3.5 text-primary" /> Dự kiến nhân viên được tính lương
              </span>
              {isPreviewing && <Loader2 className="size-3.5 animate-spin text-muted-foreground" />}
            </div>

            {preview && (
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
                      Tự động bỏ qua <strong>{excludedDupCount}</strong> nhân viên đã nằm trong bảng
                      lương khác kỳ {month}/{year}.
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

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              className="rounded-full"
              disabled={isPending || eligibleCount === 0}
            >
              {isPending ? "Đang tính lương..." : `Tính lương (${eligibleCount} NV)`}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
