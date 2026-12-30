import { DatePicker } from "@/components/common"
import { BulkAssignEmployeePicker } from "@/components/features/payroll/BulkAssignEmployeePicker"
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
import { Label } from "@/components/ui/label"
import { useBulkAssignPayslipTemplateDialog } from "@/hooks/payroll/use-bulk-assign-payslip-template-dialog"
import { useLocale } from "@/hooks/use-locale"
import type { IPayslipTemplate } from "@/types/payroll.types"

import { UserCheck } from "lucide-react"

/** Props contract for `BulkAssignPayslipTemplateDialog`. */
export interface IBulkAssignPayslipTemplateDialogProps {
  template: IPayslipTemplate | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Renders the modal dialog for bulk-assigning a payslip template to multiple employees.
 * UI only; employee fetching, selection, and mutation live in `useBulkAssignPayslipTemplateDialog`.
 *
 * @param props - Target payslip template and modal visibility controls (`IBulkAssignPayslipTemplateDialogProps`).
 */
export function BulkAssignPayslipTemplateDialog({
  template,
  open,
  onOpenChange,
}: IBulkAssignPayslipTemplateDialogProps) {
  const { t } = useLocale()
  const {
    search,
    setSearch,
    selectedIds,
    defaultBaseSalary,
    setDefaultBaseSalary,
    effectiveFrom,
    setEffectiveFrom,
    note,
    setNote,
    employees,
    isLoading,
    allVisibleSelected,
    isPending,
    toggleVisible,
    toggleOne,
    handleClose,
    handleSubmit,
  } = useBulkAssignPayslipTemplateDialog({ template, onOpenChange })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-180 rounded-xl overflow-hidden p-0">
        <DialogHeader className="px-5 py-4 border-b border-border">
          <DialogTitle className="flex items-center gap-2 text-base">
            <UserCheck className="size-4 text-primary" />
            {t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.title")}
          </DialogTitle>
          <DialogDescription>
            {t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.description", {
              name:
                template?.name ??
                t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.defaultTemplateName"),
            })}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 px-5 py-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="bulk-template-effective-from">
                {t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.effectiveFromLabel")}
              </Label>
              <DatePicker
                id="bulk-template-effective-from"
                value={effectiveFrom || null}
                onChange={(val) => setEffectiveFrom(val || "")}
                placeholder={t(
                  "payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.effectiveFromPlaceholder",
                )}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="bulk-template-default-salary">
                {t(
                  "payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.defaultBaseSalaryLabel",
                )}
              </Label>
              <Input
                id="bulk-template-default-salary"
                type="number"
                min={0}
                value={defaultBaseSalary}
                onChange={(event) => setDefaultBaseSalary(Number(event.target.value))}
                className="rounded-full"
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="bulk-template-note">
              {t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.noteLabel")}
            </Label>
            <Input
              id="bulk-template-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={t(
                "payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.notePlaceholder",
              )}
              className="rounded-full"
            />
          </div>

          <BulkAssignEmployeePicker
            search={search}
            onSearchChange={setSearch}
            employees={employees}
            isLoading={isLoading}
            selectedIds={selectedIds}
            allVisibleSelected={allVisibleSelected}
            onToggleVisible={toggleVisible}
            onToggleOne={toggleOne}
          />
        </div>

        <DialogFooter className="px-5 py-4 border-t border-border bg-muted/30">
          <Button variant="outline" className="rounded-full cursor-pointer" onClick={handleClose}>
            {t("actions.cancel")}
          </Button>
          <Button
            className="rounded-full cursor-pointer"
            onClick={handleSubmit}
            disabled={!template || selectedIds.length === 0 || isPending}
          >
            {isPending
              ? t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.assigning")
              : t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.assignAction")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
