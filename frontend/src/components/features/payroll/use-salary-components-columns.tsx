import {
  type IDataTableColumn,
  StatusPill,
  TABLE_COL_WIDTH,
  getTableColWidthPx,
} from "@/components/common"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { COMPONENT_TYPE, COMPONENT_VALUE_TYPE } from "@/config/entities/payroll.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { ISalaryComponent } from "@/types/payroll.types"

import { useMemo } from "react"

import { MoreHorizontal, Pencil, Trash2 } from "lucide-react"

interface IUseSalaryComponentsColumnsProps {
  currentPage: number
  pageSize: number
  onEdit: (item: ISalaryComponent) => void
  onDelete: (item: ISalaryComponent) => void
}

/**
 * Hook returning DataTableColumn definitions for salary component configuration table.
 */
export function useSalaryComponentsColumns({
  currentPage,
  pageSize,
  onEdit,
  onDelete,
}: IUseSalaryComponentsColumnsProps) {
  const { t } = useLocale()

  return useMemo<IDataTableColumn<ISalaryComponent>[]>(() => {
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

    return [
      {
        id: "index",
        header: t("payroll:salaryTemplates.salaryComponents.columns.index"),
        width: getTableColWidthPx("INDEX"),
        minWidth: `${TABLE_COL_WIDTH.INDEX}px`,
        align: "center",
        sticky: true,
        cell: (_, idx) => (
          <span className={TYPOGRAPHY.CELL_CODE}>{(currentPage - 1) * pageSize + idx + 1}</span>
        ),
      },
      {
        id: "name",
        header: t("payroll:salaryTemplates.salaryComponents.columns.name"),
        width: getTableColWidthPx("TITLE"),
        minWidth: `${TABLE_COL_WIDTH.TITLE}px`,
        sticky: true,
        cell: (item) => (
          <div className="flex flex-col">
            <span className={TYPOGRAPHY.CELL_PRIMARY}>{item.name}</span>
            {item.description && (
              <span className={TYPOGRAPHY.CELL_SECONDARY}>{item.description}</span>
            )}
          </div>
        ),
      },
      {
        id: "type",
        header: t("payroll:salaryTemplates.salaryComponents.columns.type"),
        width: getTableColWidthPx("TYPE"),
        minWidth: `${TABLE_COL_WIDTH.TYPE}px`,
        cell: (item) => (
          <StatusPill
            label={getTypeLabel(item.type)}
            variant={item.type === COMPONENT_TYPE.ADDITION ? "success" : "danger"}
          />
        ),
      },
      {
        id: "valueType",
        header: t("payroll:salaryTemplates.salaryComponents.columns.valueType"),
        width: getTableColWidthPx("TYPE"),
        minWidth: `${TABLE_COL_WIDTH.TYPE}px`,
        cell: (item) => (
          <span className={TYPOGRAPHY.CELL_SECONDARY}>{getValueTypeLabel(item.valueType)}</span>
        ),
      },
      {
        id: "formula",
        header: t("payroll:salaryTemplates.salaryComponents.columns.formula"),
        width: getTableColWidthPx("TITLE"),
        minWidth: `${TABLE_COL_WIDTH.TITLE}px`,
        cell: (item) => (
          <span
            className={cn(
              TYPOGRAPHY.CELL_CODE,
              "bg-muted/50 px-2 py-0.5 rounded-md font-mono text-xs",
            )}
          >
            {item.formula}
          </span>
        ),
      },
      {
        id: "status",
        header: t("payroll:salaryTemplates.salaryComponents.columns.status"),
        width: getTableColWidthPx("STATUS"),
        minWidth: `${TABLE_COL_WIDTH.STATUS}px`,
        align: "center",
        cell: (item) => (
          <StatusPill
            label={
              item.isActive
                ? t("payroll:salaryTemplates.common.statusActive")
                : t("payroll:salaryTemplates.common.statusInactive")
            }
            variant={item.isActive ? "success" : "neutral"}
          />
        ),
      },
      {
        id: "actions",
        header: "",
        width: getTableColWidthPx("ACTIONS"),
        minWidth: `${TABLE_COL_WIDTH.ACTIONS}px`,
        align: "right",
        sticky: true,
        cell: (item) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 rounded-full hover:bg-muted/60 transition-colors cursor-pointer"
                aria-label={t("actions.actions")}
              >
                <MoreHorizontal className="size-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36 rounded-xl shadow-md border-border">
              <DropdownMenuItem
                onClick={() => {
                  onEdit(item)
                }}
                className="cursor-pointer text-xs font-medium"
              >
                <Pencil className="size-3.5 mr-2" /> {t("actions.edit")}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  onDelete(item)
                }}
                className="cursor-pointer text-xs font-medium text-destructive focus:text-destructive"
              >
                <Trash2 className="size-3.5 mr-2" /> {t("actions.delete")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ]
  }, [currentPage, pageSize, onEdit, onDelete, t])
}
