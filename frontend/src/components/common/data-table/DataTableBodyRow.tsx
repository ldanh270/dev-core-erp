import { cn } from "@/lib/utils"

import type { KeyboardEvent, MouseEvent } from "react"

import { type IStickyLayoutResult, getStickyCellProps } from "../data-table-sticky"
import type { IDataTableColumn } from "../data-table.types"

/** Props accepted by `DataTableBodyRow`. */
export interface IDataTableBodyRowProps<T> {
  item: T
  index: number
  columns: IDataTableColumn<T>[]
  stickyLayout: IStickyLayoutResult
  isStickyEnabled: boolean
  isScrolledX: boolean
  tdClass: string
  isActiveRow: boolean
  isClickable: boolean
  customRowClassName?: string
  onRowClick?: (e: MouseEvent<HTMLTableRowElement>, item: T, index: number) => void
  onRowKeyDown?: (e: KeyboardEvent<HTMLTableRowElement>, item: T, index: number) => void
  onRowContextMenu?: (e: MouseEvent<HTMLTableRowElement>, item: T, index: number) => void
}

/**
 * Renders a single `DataTableGrid` body row with sticky cell alignment, optional truncation
 * tooltips, active-row styling, and keyboard/pointer interaction handlers.
 *
 * @param props - Row entity, visible columns, sticky state, and delegated event handlers (`IDataTableBodyRowProps`).
 */
export function DataTableBodyRow<T>({
  item,
  index,
  columns,
  stickyLayout,
  isStickyEnabled,
  isScrolledX,
  tdClass,
  isActiveRow,
  isClickable,
  customRowClassName,
  onRowClick,
  onRowKeyDown,
  onRowContextMenu,
}: IDataTableBodyRowProps<T>) {
  return (
    <tr
      data-active={isActiveRow || undefined}
      className={cn(
        "group hover:bg-muted/25",
        isClickable && "cursor-pointer",
        isActiveRow && "bg-primary/5",
        customRowClassName,
      )}
      onClick={
        onRowClick
          ? (e) => {
              onRowClick(e, item, index)
            }
          : undefined
      }
      onContextMenu={
        onRowContextMenu
          ? (e) => {
              onRowContextMenu(e, item, index)
            }
          : undefined
      }
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        onRowKeyDown
          ? (e) => {
              onRowKeyDown(e, item, index)
            }
          : undefined
      }
    >
      {columns.map((col) => {
        const stickyProps = getStickyCellProps(col, stickyLayout, {
          isStickyEnabled,
          isScrolledX,
        })
        const content = col.cell ? col.cell(item, index) : col.accessor ? col.accessor(item) : null

        return (
          <td
            key={col.id}
            className={cn(
              tdClass,
              "border-b border-border bg-card group-hover:bg-muted",
              isActiveRow && "bg-primary/5 group-hover:bg-primary/10",
              col.align === "center" && "text-center",
              col.align === "right" && "text-right",
              stickyProps.className,
              col.className,
            )}
            style={stickyProps.style}
          >
            {col.truncate ? (
              <div
                className="min-w-0 truncate"
                title={typeof content === "string" ? content : undefined}
              >
                {content}
              </div>
            ) : (
              content
            )}
          </td>
        )
      })}
    </tr>
  )
}
