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
import {
  COMPONENT_SOURCE,
  COMPONENT_SOURCE_LABELS,
  COMPONENT_TYPE,
} from "@/config/entities/payroll.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { ISalaryComponent } from "@/types/payroll.types"

import { useMemo } from "react"

import { Eye, Lock, MoreHorizontal, Pencil, Trash2 } from "lucide-react"

interface IUseSalaryComponentsColumnsProps {
  currentPage: number
  pageSize: number
  onEdit: (item: ISalaryComponent) => void
  onDelete: (item: ISalaryComponent) => void
}

/**
 * Builds memoized TanStack Table columns for the salary components catalog view.
 */
export function useSalaryComponentsColumns({
  currentPage,
  pageSize,
  onEdit,
  onDelete,
}: IUseSalaryComponentsColumnsProps) {
  const { t } = useLocale()

  return useMemo<IDataTableColumn<ISalaryComponent>[]>(() => {
    const getTypeVariant = (type: string): "success" | "danger" | "info" => {
      if (type === COMPONENT_TYPE.ADDITION) return "success"
      if (type === COMPONENT_TYPE.DEDUCTION) return "danger"
      return "info"
    }

    const getTypeLabel = (type: string): string => {
      if (type === COMPONENT_TYPE.ADDITION) return "Thu nhập"
      if (type === COMPONENT_TYPE.DEDUCTION) return "Khấu trừ"
      return "Thông tin / Hằng số"
    }

    return [
      {
        id: "index",
        header: "#",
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
        header: "Thành phần lương & Mã biến",
        width: getTableColWidthPx("TITLE"),
        minWidth: "240px",
        sticky: true,
        cell: (item) => (
          <div className="flex flex-col">
            <span className="flex items-center gap-1.5">
              <span className={TYPOGRAPHY.CELL_PRIMARY}>{item.name}</span>
              {item.isSystem && <Lock className="size-3 text-muted-foreground" />}
            </span>
            <span className="font-mono text-xs text-primary">{item.code}</span>
          </div>
        ),
      },
      {
        id: "source",
        header: "Nguồn",
        width: "140px",
        minWidth: "130px",
        cell: (item) => (
          <StatusPill
            label={COMPONENT_SOURCE_LABELS[item.source] ?? item.source}
            variant={
              item.source === COMPONENT_SOURCE.SYSTEM
                ? "neutral"
                : item.source === COMPONENT_SOURCE.CONSTANT
                  ? "info"
                  : "success"
            }
          />
        ),
      },
      {
        id: "type",
        header: "Phân loại",
        width: "150px",
        minWidth: "140px",
        cell: (item) => (
          <StatusPill label={getTypeLabel(item.type)} variant={getTypeVariant(item.type)} />
        ),
      },
      {
        id: "isTaxable",
        header: "Chịu thuế",
        width: "110px",
        minWidth: "100px",
        align: "center",
        cell: (item) =>
          item.type === COMPONENT_TYPE.ADDITION ? (
            <StatusPill
              label={item.isTaxable ? "Chịu thuế" : "Miễn thuế"}
              variant={item.isTaxable ? "info" : "neutral"}
            />
          ) : (
            <span className="text-muted-foreground text-xs">—</span>
          ),
      },
      {
        id: "formula",
        header: "Giá trị / Công thức Excel",
        width: "280px",
        minWidth: "220px",
        cell: (item) =>
          item.source === COMPONENT_SOURCE.SYSTEM ? (
            <span className="text-xs italic text-muted-foreground">
              Tự động nạp từ hệ thống (chấm công / hợp đồng)
            </span>
          ) : (
            <span
              className={cn(
                TYPOGRAPHY.CELL_CODE,
                "bg-muted/50 px-2 py-0.5 rounded-md font-mono text-xs inline-block max-w-65 truncate",
              )}
              title={item.formula}
            >
              {item.formula}
            </span>
          ),
      },
      {
        id: "actions",
        header: "",
        width: getTableColWidthPx("ACTIONS"),
        minWidth: `${TABLE_COL_WIDTH.ACTIONS}px`,
        align: "right",
        sticky: true,
        cell: (item) =>
          item.isSystem || item.source === COMPONENT_SOURCE.SYSTEM ? (
            <Button
              variant="ghost"
              size="icon"
              className="size-8 rounded-full"
              onClick={(e) => {
                e.stopPropagation()
                onEdit(item)
              }}
            >
              <Eye className="size-4 text-muted-foreground" />
            </Button>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 rounded-full hover:bg-muted/60 transition-colors cursor-pointer"
                  aria-label={t("actions.actions")}
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreHorizontal className="size-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-36 rounded-xl shadow-md border-border"
                onClick={(e) => e.stopPropagation()}
              >
                <DropdownMenuItem
                  onClick={() => onEdit(item)}
                  className="cursor-pointer text-xs font-medium"
                >
                  <Pencil className="size-3.5 mr-2" /> {t("actions.edit")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(item)}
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
