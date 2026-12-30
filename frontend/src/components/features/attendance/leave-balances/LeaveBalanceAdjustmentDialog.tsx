import { getLeaveAdjustmentLabel } from "@/components/features/attendance/leave-balances/leave-balances-columns"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useLocale } from "@/hooks/use-locale"
import type { IEmployeeLeaveBalanceRow, LeaveAdjustmentType } from "@/lib/api/leave.api"

import { Loader2 } from "lucide-react"

/** Props for the audited leave balance adjustment and encashment modal. */
export interface ILeaveBalanceAdjustmentDialogProps {
  targetRow: IEmployeeLeaveBalanceRow | null
  availableAdjustmentTypes: LeaveAdjustmentType[]
  adjType: LeaveAdjustmentType
  adjDays: string
  adjReason: string
  payrollMonth: string
  payrollYear: string
  isPending: boolean
  canSubmit: boolean
  onAdjTypeChange: (value: LeaveAdjustmentType) => void
  onAdjDaysChange: (value: string) => void
  onAdjReasonChange: (value: string) => void
  onPayrollMonthChange: (value: string) => void
  onPayrollYearChange: (value: string) => void
  onClose: () => void
  onSubmit: () => void
}

/**
 * Renders the modal dialog for creating an audited leave balance adjustment or
 * payroll encashment entry for a target employee.
 *
 * @param props - Controlled adjustment fields, submission state, and callbacks (`ILeaveBalanceAdjustmentDialogProps`).
 */
export function LeaveBalanceAdjustmentDialog({
  targetRow,
  availableAdjustmentTypes,
  adjType,
  adjDays,
  adjReason,
  payrollMonth,
  payrollYear,
  isPending,
  canSubmit,
  onAdjTypeChange,
  onAdjDaysChange,
  onAdjReasonChange,
  onPayrollMonthChange,
  onPayrollYearChange,
  onClose,
  onSubmit,
}: ILeaveBalanceAdjustmentDialogProps) {
  const { t } = useLocale()

  return (
    <Dialog
      open={Boolean(targetRow)}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {t("leave:adminBalancesPage.modalTitle", { name: targetRow?.fullName ?? "" })}
          </DialogTitle>
          <DialogDescription>{t("leave:adminBalancesPage.modalDescription")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">
              {t("leave:adminBalancesPage.fieldType")}
            </label>
            <Select
              value={adjType}
              onValueChange={(value) => {
                onAdjTypeChange(value as LeaveAdjustmentType)
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableAdjustmentTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {getLeaveAdjustmentLabel(type, t)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">
              {t("leave:adminBalancesPage.fieldDays")}
            </label>
            <Input
              type="number"
              step="0.5"
              value={adjDays}
              onChange={(event) => {
                onAdjDaysChange(event.target.value)
              }}
              placeholder="e.g. 2 or -1"
            />
            {adjType === "ENCASHMENT" ? (
              <p className="text-[11px] text-warning">
                {t("leave:adminBalancesPage.fieldDaysEncashmentHint")}
              </p>
            ) : null}
          </div>

          {adjType === "ENCASHMENT" ? (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  {t("leave:adminBalancesPage.fieldPayrollMonth")}
                </label>
                <Input
                  type="number"
                  min={1}
                  max={12}
                  value={payrollMonth}
                  onChange={(event) => {
                    onPayrollMonthChange(event.target.value)
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground">
                  {t("leave:adminBalancesPage.fieldPayrollYear")}
                </label>
                <Input
                  type="number"
                  min={2000}
                  max={2100}
                  value={payrollYear}
                  onChange={(event) => {
                    onPayrollYearChange(event.target.value)
                  }}
                />
              </div>
            </div>
          ) : null}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">
              {t("leave:adminBalancesPage.fieldReason")}
            </label>
            <Textarea
              rows={2}
              value={adjReason}
              onChange={(event) => {
                onAdjReasonChange(event.target.value)
              }}
              placeholder={t("leave:adminBalancesPage.fieldReasonPlaceholder")}
            />
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            {t("common:actions.cancel")}
          </Button>
          <Button type="button" disabled={!canSubmit} onClick={onSubmit} className="gap-1.5">
            {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            <span>{t("leave:adminBalancesPage.submitAdjust")}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
