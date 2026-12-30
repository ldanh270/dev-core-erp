import { SalaryComponentSelectTable } from "@/components/features/payroll/SalaryComponentSelectTable"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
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
import { COMPONENT_TYPE } from "@/config/entities/payroll.config"
import {
  SALARY_COMPONENT_FILTER_ALL,
  useSalaryComponentSelectModal,
} from "@/hooks/payroll/use-salary-component-select-modal"
import { useLocale } from "@/hooks/use-locale"
import type { ISalaryComponent } from "@/types/payroll.types"

import { Search } from "lucide-react"

/** Props contract for `SalaryComponentSelectModal`. */
export interface ISalaryComponentSelectModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (components: ISalaryComponent[]) => void
  existingComponentIds?: string[]
}

/**
 * Renders the picker modal for adding registered salary components to a payslip template.
 * UI only; catalog querying, filtering, and selection state live in `useSalaryComponentSelectModal`.
 *
 * @param props - Modal visibility controls, selection callback, and excluded IDs (`ISalaryComponentSelectModalProps`).
 */
export function SalaryComponentSelectModal({
  open,
  onOpenChange,
  onSelect,
  existingComponentIds = [],
}: ISalaryComponentSelectModalProps) {
  const { t } = useLocale()
  const {
    isLoading,
    searchTerm,
    setSearchTerm,
    filterType,
    setFilterType,
    selectedIds,
    filteredComponents,
    isAllSelected,
    handleToggleSelect,
    handleToggleAll,
    handleSave,
    handleCancel,
    handleOpenChange,
    handleReset,
  } = useSalaryComponentSelectModal({ onOpenChange, onSelect, existingComponentIds })

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="w-full max-w-5xl max-h-[90vh] flex flex-col p-0 mx-auto overflow-hidden bg-background border border-border shadow-lg rounded-xl">
        <DialogHeader className="p-6 border-b border-border text-center shrink-0">
          <DialogTitle className="text-xl font-semibold tracking-tight text-foreground">
            {t("payroll:salaryTemplates.salaryComponents.selectModal.title")}
          </DialogTitle>
        </DialogHeader>

        <div className="p-6 space-y-6 w-full flex-1 overflow-hidden flex flex-col min-h-0">
          <div className="flex flex-col xl:flex-row items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-2 flex-1 w-full">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder={t(
                    "payroll:salaryTemplates.salaryComponents.selectModal.searchPlaceholder",
                  )}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 rounded-full border-border shadow-none"
                />
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-45 rounded-full border-border h-11 bg-card shadow-none focus:ring-1 focus:ring-primary">
                  <SelectValue
                    placeholder={t(
                      "payroll:salaryTemplates.salaryComponents.selectModal.typeFilterPlaceholder",
                    )}
                  />
                </SelectTrigger>
                <SelectContent className="border-border rounded-xl shadow-sm">
                  <SelectItem
                    value={SALARY_COMPONENT_FILTER_ALL}
                    className="rounded-lg cursor-pointer focus:bg-muted"
                  >
                    {t("payroll:salaryTemplates.salaryComponents.selectModal.allTypes")}
                  </SelectItem>
                  <SelectItem
                    value={COMPONENT_TYPE.ADDITION}
                    className="rounded-lg cursor-pointer focus:bg-muted"
                  >
                    {t("payroll:salaryTemplates.componentTypes.addition")}
                  </SelectItem>
                  <SelectItem
                    value={COMPONENT_TYPE.DEDUCTION}
                    className="rounded-lg cursor-pointer focus:bg-muted"
                  >
                    {t("payroll:salaryTemplates.componentTypes.deduction")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" className="rounded-full hover:bg-muted" onClick={handleReset}>
                {t("payroll:salaryTemplates.salaryComponents.selectModal.resetButton")}
              </Button>
            </div>
          </div>

          <SalaryComponentSelectTable
            isLoading={isLoading}
            filteredComponents={filteredComponents}
            selectedIds={selectedIds}
            isAllSelected={isAllSelected}
            onToggleSelect={handleToggleSelect}
            onToggleAll={handleToggleAll}
          />
        </div>

        <DialogFooter className="p-6 border-t border-border bg-muted/30 flex items-center justify-end gap-2 shrink-0">
          <Button
            variant="outline"
            className="rounded-full border-border text-destructive hover:bg-destructive hover:text-destructive-foreground shadow-none px-6"
            onClick={handleCancel}
          >
            {t("actions.cancel")}
          </Button>
          <Button
            className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-none px-8"
            onClick={handleSave}
            disabled={selectedIds.size === 0}
          >
            {t("payroll:salaryTemplates.salaryComponents.selectModal.addButton")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
