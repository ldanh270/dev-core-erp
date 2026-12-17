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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { COMPONENT_TYPE, COMPONENT_VALUE_TYPE } from "@/config/entities/payroll.config"
import { useSalaryComponents } from "@/hooks/payroll/use-salary-components"
import { useLocale } from "@/hooks/use-locale"
import type { ISalaryComponent } from "@/types/payroll.types"

import { useMemo, useState } from "react"

import { Search } from "lucide-react"

interface ISalaryComponentSelectModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (components: ISalaryComponent[]) => void
  existingComponentIds?: string[]
}

/** Table presenter allowing selection checkboxes across registered components. */
function SalaryComponentSelectTable({
  isLoading,
  filteredComponents,
  selectedIds,
  handleToggleSelect,
  handleToggleAll,
}: {
  isLoading: boolean
  filteredComponents: ISalaryComponent[]
  selectedIds: Set<string>
  handleToggleSelect: (id: string) => void
  handleToggleAll: () => void
}) {
  const { t } = useLocale()

  const getTypeLabel = (type: string): string => {
    switch (type) {
      case COMPONENT_TYPE.ADDITION:
        return t("payroll:salaryTemplates.componentTypes.addition")
      case COMPONENT_TYPE.DEDUCTION:
        return t("payroll:salaryTemplates.componentTypes.deduction")
      default:
        return type
    }
  }

  const getValueTypeLabel = (valueType: string): string => {
    switch (valueType) {
      case COMPONENT_VALUE_TYPE.CURRENCY:
        return t("payroll:salaryTemplates.componentValueTypes.currency")
      case COMPONENT_VALUE_TYPE.NUMBER:
        return t("payroll:salaryTemplates.componentValueTypes.number")
      case COMPONENT_VALUE_TYPE.PERCENTAGE:
        return t("payroll:salaryTemplates.componentValueTypes.percentage")
      default:
        return valueType
    }
  }

  return (
    <div className="border border-border rounded-xl overflow-hidden bg-background flex-1 flex flex-col min-h-0">
      <div className="overflow-y-auto flex-1">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow className="border-b border-border hover:bg-transparent">
              <TableHead className="w-12 text-center">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-border cursor-pointer"
                  checked={
                    selectedIds.size === filteredComponents.length && filteredComponents.length > 0
                  }
                  onChange={handleToggleAll}
                />
              </TableHead>
              <TableHead className="font-semibold text-foreground">
                {t("payroll:salaryTemplates.salaryComponents.selectModal.colName")}
              </TableHead>
              <TableHead className="font-semibold text-foreground">
                {t("payroll:salaryTemplates.salaryComponents.selectModal.colType")}
              </TableHead>
              <TableHead className="font-semibold text-foreground">
                {t("payroll:salaryTemplates.salaryComponents.selectModal.colValueType")}
              </TableHead>
              <TableHead className="font-semibold text-foreground">
                {t("payroll:salaryTemplates.salaryComponents.selectModal.colFormula")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  {t("payroll:salaryTemplates.salaryComponents.selectModal.loadingText")}
                </TableCell>
              </TableRow>
            ) : filteredComponents.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center py-8 text-muted-foreground border-dashed"
                >
                  {t("payroll:salaryTemplates.salaryComponents.selectModal.emptyText")}
                </TableCell>
              </TableRow>
            ) : (
              filteredComponents.map((comp) => (
                <TableRow
                  key={comp.id}
                  className="border-b border-border hover:bg-muted/50 transition-colors"
                >
                  <TableCell className="text-center">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded border-border cursor-pointer"
                      checked={selectedIds.has(comp.id)}
                      onChange={() => {
                        handleToggleSelect(comp.id)
                      }}
                    />
                  </TableCell>
                  <TableCell className="text-foreground font-medium">{comp.name}</TableCell>
                  <TableCell className="text-muted-foreground">{getTypeLabel(comp.type)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {getValueTypeLabel(comp.valueType)}
                  </TableCell>
                  <TableCell className="text-muted-foreground font-mono text-sm">
                    {comp.formula}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

/**
 * Picker modal allowing selection of registered salary components when building a payslip template.
 */
export function SalaryComponentSelectModal({
  open,
  onOpenChange,
  onSelect,
  existingComponentIds = [],
}: ISalaryComponentSelectModalProps) {
  const { t } = useLocale()
  const { data: salaryComponents, isLoading } = useSalaryComponents()

  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<string>("all")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const filteredComponents = useMemo(() => {
    if (!salaryComponents) return []
    return salaryComponents.filter((comp) => {
      if (existingComponentIds.includes(comp.id)) return false

      const matchesSearch =
        comp.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        comp.name.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesType = filterType === "all" || comp.type === filterType

      return matchesSearch && matchesType
    })
  }, [salaryComponents, searchTerm, filterType, existingComponentIds])

  const handleToggleSelect = (id: string) => {
    const newSet = new Set(selectedIds)
    if (newSet.has(id)) {
      newSet.delete(id)
    } else {
      newSet.add(id)
    }
    setSelectedIds(newSet)
  }

  const handleToggleAll = () => {
    if (selectedIds.size === filteredComponents.length && filteredComponents.length > 0) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(filteredComponents.map((c) => c.id)))
    }
  }

  const handleSave = () => {
    if (!salaryComponents) return
    const selected = salaryComponents.filter((c) => selectedIds.has(c.id))
    onSelect(selected)
    onOpenChange(false)
    setTimeout(() => {
      setSelectedIds(new Set())
    }, 200)
  }

  const handleCancel = () => {
    onOpenChange(false)
    setTimeout(() => {
      setSelectedIds(new Set())
    }, 200)
  }

  const handleReset = () => {
    setSearchTerm("")
    setFilterType("all")
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        if (!val) {
          handleCancel()
        }
      }}
    >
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
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder={t(
                    "payroll:salaryTemplates.salaryComponents.selectModal.searchPlaceholder",
                  )}
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value)
                  }}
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
                  <SelectItem value="all" className="rounded-lg cursor-pointer focus:bg-muted">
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
              <Button
                variant="default"
                className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-none"
              >
                {t("payroll:salaryTemplates.salaryComponents.selectModal.searchButton")}
              </Button>
            </div>
          </div>

          <SalaryComponentSelectTable
            isLoading={isLoading}
            filteredComponents={filteredComponents}
            selectedIds={selectedIds}
            handleToggleSelect={handleToggleSelect}
            handleToggleAll={handleToggleAll}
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
