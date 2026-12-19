import { DatePicker } from "@/components/common"
import { Badge } from "@/components/ui/badge"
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
import { SYSTEM_CONFIG } from "@/config/system.config"
import { useEmployees } from "@/hooks/employees/queries/use-employee-query"
import { useBulkAssignSalaryTemplate } from "@/hooks/payroll/use-employee-salary-config"
import { useLocale } from "@/hooks/use-locale"
import { toast } from "@/lib/toast"
import type { IEmployee } from "@/types/employee.types"
import type { IPayslipTemplate } from "@/types/payroll.types"

import { useState } from "react"

import { Loader2, Search, UserCheck } from "lucide-react"

/** Presenter subcomponent for searching and selecting employees to assign. */
function BulkAssignEmployeePicker({
  search,
  onSearchChange,
  employees,
  isLoading,
  selectedIds,
  allVisibleSelected,
  onToggleVisible,
  onToggleOne,
}: {
  search: string
  onSearchChange: (value: string) => void
  employees: IEmployee[]
  isLoading: boolean
  selectedIds: string[]
  allVisibleSelected: boolean
  onToggleVisible: () => void
  onToggleOne: (employeeId: string) => void
}) {
  const { t } = useLocale()

  return (
    <div className="grid gap-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4  -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => {
            onSearchChange(event.target.value)
          }}
          placeholder={t(
            "payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.searchEmployeePlaceholder",
          )}
          className="rounded-full pl-9"
        />
      </div>

      <div className="flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={onToggleVisible}
          className="rounded-full text-primary hover:underline cursor-pointer"
        >
          {allVisibleSelected
            ? t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.deselectVisible")
            : t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.selectVisible")}
        </button>
        <Badge variant="outline" className="rounded-full shadow-none">
          {t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.selectedCount", {
            count: selectedIds.length,
          })}
        </Badge>
      </div>

      <div className="h-72 overflow-auto rounded-xl border border-border">
        <div className="divide-y divide-border">
          {isLoading ? (
            <div className="flex h-24 items-center justify-center">
              <Loader2 className="size-5  animate-spin text-muted-foreground" />
            </div>
          ) : (
            employees.map((employee: IEmployee) => (
              <label
                key={employee.id}
                className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-muted/40"
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(employee.id)}
                  onChange={() => {
                    onToggleOne(employee.id)
                  }}
                  className="size-4  rounded border-border accent-primary"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{employee.fullName}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {employee.position ||
                      t(
                        "payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.noPosition",
                      )}{" "}
                    · {employee.email}
                  </span>
                </span>
              </label>
            ))
          )}
          {!isLoading && employees.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-muted-foreground">
              {t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.emptyEmployees")}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

interface IBulkAssignPayslipTemplateDialogProps {
  template: IPayslipTemplate | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Modal dialog to bulk assign payslip templates to multiple employees or departments.
 */
export function BulkAssignPayslipTemplateDialog({
  template,
  open,
  onOpenChange,
}: IBulkAssignPayslipTemplateDialogProps) {
  const { t } = useLocale()
  const [search, setSearch] = useState("")
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [defaultBaseSalary, setDefaultBaseSalary] = useState(0)
  const [effectiveFrom, setEffectiveFrom] = useState(new Date().toISOString().split("T")[0])
  const [note, setNote] = useState("")
  const assignMutation = useBulkAssignSalaryTemplate()

  const { data: employeeData, isLoading } = useEmployees({
    page: 1,
    limit: SYSTEM_CONFIG.PAGINATION.BULK_LIMIT,
    search,
  })

  const employees = employeeData?.data ?? []
  const visibleIds = employees.map((employee) => employee.id)
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id))

  const toggleVisible = () => {
    setSelectedIds((current) =>
      allVisibleSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : Array.from(new Set([...current, ...visibleIds])),
    )
  }

  const toggleOne = (employeeId: string) => {
    setSelectedIds((current) =>
      current.includes(employeeId)
        ? current.filter((id) => id !== employeeId)
        : [...current, employeeId],
    )
  }

  const handleSubmit = async () => {
    if (!template || selectedIds.length === 0) return
    try {
      const result = await assignMutation.mutateAsync({
        employeeIds: selectedIds,
        templateId: template.id,
        defaultBaseSalary,
        effectiveFrom: new Date(effectiveFrom).toISOString(),
        note: note || undefined,
      })
      toast.success(
        t(
          result.assignedCount === 1
            ? "payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.assignSuccessOne"
            : "payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.assignSuccessOther",
          { count: result.assignedCount },
        ),
      )
      setSelectedIds([])
      setNote("")
      onOpenChange(false)
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(
        error.response?.data?.message ||
          t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.assignErrorFallback"),
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-180 rounded-xl overflow-hidden p-0">
        <DialogHeader className="px-5 py-4 border-b border-border">
          <DialogTitle className="flex items-center gap-2 text-base">
            <UserCheck className="size-4  text-primary" />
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
                onChange={(val) => {
                  setEffectiveFrom(val || "")
                }}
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
                onChange={(event) => {
                  setDefaultBaseSalary(Number(event.target.value))
                }}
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
              onChange={(event) => {
                setNote(event.target.value)
              }}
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
          <Button
            variant="outline"
            className="rounded-full cursor-pointer"
            onClick={() => {
              onOpenChange(false)
            }}
          >
            {t("actions.cancel")}
          </Button>
          <Button
            className="rounded-full cursor-pointer"
            onClick={handleSubmit}
            disabled={!template || selectedIds.length === 0 || assignMutation.isPending}
          >
            {assignMutation.isPending
              ? t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.assigning")
              : t("payroll:salaryTemplates.payslipTemplates.bulkAssignDialog.assignAction")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
