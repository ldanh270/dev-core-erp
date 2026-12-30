import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { COMPONENT_TYPE, COMPONENT_VALUE_TYPE } from "@/config/entities/payroll.config"
import { useLocale } from "@/hooks/use-locale"
import type { ISalaryComponent } from "@/types/payroll.types"

/** Props contract for `SalaryComponentSelectTable`. */
export interface ISalaryComponentSelectTableProps {
  isLoading: boolean
  filteredComponents: ISalaryComponent[]
  selectedIds: Set<string>
  isAllSelected: boolean
  onToggleSelect: (id: string) => void
  onToggleAll: () => void
}

/**
 * Renders the scrollable multi-select table of available salary components inside `SalaryComponentSelectModal`.
 *
 * @param props - Loading state, filtered catalog rows, and checkbox toggle callbacks (`ISalaryComponentSelectTableProps`).
 */
export function SalaryComponentSelectTable({
  isLoading,
  filteredComponents,
  selectedIds,
  isAllSelected,
  onToggleSelect,
  onToggleAll,
}: ISalaryComponentSelectTableProps) {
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
                  className="size-4 rounded border-border cursor-pointer"
                  checked={isAllSelected}
                  onChange={onToggleAll}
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
                      className="size-4 rounded border-border cursor-pointer"
                      checked={selectedIds.has(comp.id)}
                      onChange={() => onToggleSelect(comp.id)}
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
