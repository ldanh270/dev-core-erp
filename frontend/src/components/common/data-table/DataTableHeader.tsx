import { useLocale } from "@/hooks/use-locale"
import { translateUiLabel } from "@/i18n/translate-ui-label"
import { cn } from "@/lib/utils"

import { type IStickyLayoutResult, getStickyCellProps } from "../data-table-sticky"
import type { IDataTableColumn } from "../data-table.types"

/** Props accepted by `DataTableHeader`. */
export interface IDataTableHeaderProps<T> {
  columns: IDataTableColumn<T>[]
  stickyLayout: IStickyLayoutResult
  isStickyEnabled: boolean
  isScrolledX: boolean
  thClass: string
}

/**
 * Renders the fixed-width `<colgroup>` (when sticky layout is active) and sticky `<thead>`
 * row with localized column headers for `DataTableGrid`.
 *
 * @param props - Visible columns, sticky geometry, horizontal scroll flag, and cell classes (`IDataTableHeaderProps`).
 */
export function DataTableHeader<T>({
  columns,
  stickyLayout,
  isStickyEnabled,
  isScrolledX,
  thClass,
}: IDataTableHeaderProps<T>) {
  const { locale } = useLocale()

  return (
    <>
      {stickyLayout.totalMinWidth && (
        <colgroup>
          {columns.map((col) => {
            const colWidth =
              col.width ||
              (stickyLayout.widths[col.id] ? `${stickyLayout.widths[col.id]}px` : undefined)
            return <col key={`col-${col.id}`} style={colWidth ? { width: colWidth } : undefined} />
          })}
        </colgroup>
      )}

      <thead className="sticky top-0 z-20 bg-card shadow-xs">
        <tr>
          {columns.map((col) => {
            const stickyProps = getStickyCellProps(col, stickyLayout, {
              isHeader: true,
              isStickyEnabled,
              isScrolledX,
            })
            return (
              <th
                key={col.id}
                className={cn(
                  thClass,
                  "border-b border-border bg-card whitespace-nowrap select-none",
                  col.align === "center" && "text-center",
                  col.align === "right" && "text-right",
                  stickyProps.className,
                  col.headerClassName,
                )}
                style={stickyProps.style}
              >
                {typeof col.header === "string" ? translateUiLabel(col.header, locale) : col.header}
              </th>
            )
          })}
        </tr>
      </thead>
    </>
  )
}
