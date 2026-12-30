import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

import { type IStickyLayoutResult, getStickyCellProps } from "../data-table-sticky"
import type { IDataTableColumn } from "../data-table.types"

/** Props accepted by `DataTableLoadingRow`. */
export interface IDataTableLoadingRowProps<T> {
  count: number
  columns: IDataTableColumn<T>[]
  stickyLayout: IStickyLayoutResult
  isStickyEnabled: boolean
  tdClass: string
}

/**
 * Mirrors sticky column coordinates on skeleton placeholder rows during initial table loads
 * to prevent cumulative layout shifts when row data resolves.
 *
 * @param props - Row count, visible columns, and computed sticky layout (`IDataTableLoadingRowProps`).
 */
export function DataTableLoadingRow<T>({
  count,
  columns,
  stickyLayout,
  isStickyEnabled,
  tdClass,
}: IDataTableLoadingRowProps<T>) {
  return (
    <>
      {Array.from({ length: count }).map((_, rIdx) => (
        <tr key={`loading-row-${rIdx}`}>
          {columns.map((col) => {
            const stickyProps = getStickyCellProps(col, stickyLayout, {
              isStickyEnabled,
            })
            return (
              <td
                key={`loading-col-${col.id}`}
                className={cn(tdClass, "border-b border-border bg-card", stickyProps.className)}
                style={stickyProps.style}
              >
                <Skeleton className="h-4 w-4/5 rounded-md" />
              </td>
            )
          })}
        </tr>
      ))}
    </>
  )
}
