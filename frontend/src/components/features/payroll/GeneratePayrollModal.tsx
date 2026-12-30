import { PayrollEligiblePreviewPanel } from "@/components/features/payroll/PayrollEligiblePreviewPanel"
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
import { useGeneratePayrollModal } from "@/hooks/payroll/use-generate-payroll-modal"

import type { ReactNode } from "react"

import { CalendarDays } from "lucide-react"

/** Props contract for `GeneratePayrollModal`. */
export interface IGeneratePayrollModalProps {
  triggerLabel?: string
  trigger?: ReactNode
}

/**
 * Renders the payroll generation modal with scope selection and live eligibility previews.
 * UI only; preview queries, duplicate exclusion mapping, and submission live in `useGeneratePayrollModal`.
 *
 * @param props - Optional custom trigger button or label override (`IGeneratePayrollModalProps`).
 */
export function GeneratePayrollModal({ triggerLabel, trigger }: IGeneratePayrollModalProps = {}) {
  const {
    open,
    setOpen,
    month,
    setMonth,
    year,
    setYear,
    name,
    setName,
    scopeType,
    setScopeType,
    targets,
    setTargets,
    preview,
    isPreviewing,
    isPending,
    periodExcludedMap,
    eligibleCount,
    excludedDupCount,
    excludedNoCfgCount,
    defaultPlaceholder,
    monthOptions,
    yearOptions,
    handleClose,
    handleSubmit,
  } = useGeneratePayrollModal()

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
                  {monthOptions.map((m) => (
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
                  {yearOptions.map((y) => (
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

          <PayrollEligiblePreviewPanel
            month={month}
            year={year}
            isPreviewing={isPreviewing}
            hasPreview={Boolean(preview)}
            eligibleCount={eligibleCount}
            excludedDupCount={excludedDupCount}
            excludedNoCfgCount={excludedNoCfgCount}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={handleClose}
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
