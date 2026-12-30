import { useDataTableGrid } from "@/hooks/common/use-data-table-grid"
import { cn } from "@/lib/utils"

import type { MouseEvent, ReactNode } from "react"

import type { LucideIcon } from "lucide-react"

import type { DataTableStickyColumnsProp, IDataTableColumn } from "../data-table.types"
import { DataTableBodyRow } from "./DataTableBodyRow"
import { DataTableEmptyState } from "./DataTableEmptyState"
import { DataTableHeader } from "./DataTableHeader"
import { DataTableLoadingRow } from "./DataTableLoadingRow"

/** Props accepted by `DataTableGrid`. */
export interface IDataTableGridProps<T> {
  columns: IDataTableColumn<T>[]
  stickyColumns?: DataTableStickyColumnsProp
  data: T[]
  isLoading?: boolean
  isFetching?: boolean
  loadingRowsCount?: number
  density?: "normal" | "compact"
  keyExtractor?: (item: T, index: number) => string | number
  renderRows?: () => ReactNode
  onRowClick?: (item: T, index: number) => void
  onRowContextMenu?: (e: MouseEvent, item: T, index: number) => void
  rowClassName?: (item: T, index: number) => string | undefined
  activeRowKey?: string | number | null
  emptyState?: {
    icon?: LucideIcon
    title: string
    description?: string
    action?: ReactNode
  }
  hasActiveSearch?: boolean
  searchValue?: string
  onResetFilters?: () => void
}

/**
 * Renders the scrollable viewport table grid with sticky headers/columns, loading skeletons,
 * empty state overlay, and right-edge overflow hint. Presentation only; responsive column
 * filtering, sticky geometry, and row event guards live in `useDataTableGrid`.
 *
 * @param props - Column definitions, row data, density, and interaction callbacks (`IDataTableGridProps`).
 */
export function DataTableGrid<T>({
  columns,
  stickyColumns,
  data,
  isLoading = false,
  isFetching = false,
  loadingRowsCount = 8,
  density = "normal",
  keyExtractor,
  renderRows,
  onRowClick,
  onRowContextMenu,
  rowClassName,
  activeRowKey,
  emptyState,
  hasActiveSearch = false,
  searchValue = "",
  onResetFilters,
}: IDataTableGridProps<T>) {
  const {
    thClass,
    tdClass,
    visibleColumns,
    stickyLayout,
    isStickyEnabled,
    scrollContainerRef,
    isScrolledX,
    canScrollRight,
    isEmpty,
    isBackgroundFetching,
    handleRowClick,
    handleRowKeyDown,
    handleRowContextMenu,
  } = useDataTableGrid({
    columns,
    stickyColumns,
    data,
    isLoading,
    isFetching,
    density,
    onRowClick,
    onRowContextMenu,
  })

  return (
    <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
      <div
        ref={scrollContainerRef}
        className="relative flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-auto"
      >
        <table
          aria-busy={isLoading || isFetching || undefined}
          className={cn(
            "w-full shrink-0 border-separate border-spacing-0 text-left",
            stickyLayout.totalMinWidth && "table-fixed",
          )}
          style={
            stickyLayout.totalMinWidth ? { minWidth: `${stickyLayout.totalMinWidth}px` } : undefined
          }
        >
          <DataTableHeader
            columns={visibleColumns}
            stickyLayout={stickyLayout}
            isStickyEnabled={isStickyEnabled}
            isScrolledX={isScrolledX}
            thClass={thClass}
          />

          {!isEmpty && (
            <tbody
              className={cn(
                "divide-y divide-border transition-opacity duration-150",
                isBackgroundFetching && "opacity-60",
              )}
            >
              {isLoading ? (
                <DataTableLoadingRow
                  count={loadingRowsCount}
                  columns={visibleColumns}
                  stickyLayout={stickyLayout}
                  isStickyEnabled={isStickyEnabled}
                  tdClass={tdClass}
                />
              ) : renderRows ? (
                renderRows()
              ) : (
                data.map((item, idx) => {
                  const rowKey = keyExtractor ? keyExtractor(item, idx) : idx
                  const isActiveRow =
                    activeRowKey !== undefined && activeRowKey !== null && rowKey === activeRowKey

                  return (
                    <DataTableBodyRow
                      key={rowKey}
                      item={item}
                      index={idx}
                      columns={visibleColumns}
                      stickyLayout={stickyLayout}
                      isStickyEnabled={isStickyEnabled}
                      isScrolledX={isScrolledX}
                      tdClass={tdClass}
                      isActiveRow={isActiveRow}
                      isClickable={Boolean(onRowClick)}
                      customRowClassName={rowClassName ? rowClassName(item, idx) : undefined}
                      onRowClick={onRowClick ? handleRowClick : undefined}
                      onRowKeyDown={onRowClick ? handleRowKeyDown : undefined}
                      onRowContextMenu={onRowContextMenu ? handleRowContextMenu : undefined}
                    />
                  )
                })
              )}
            </tbody>
          )}
        </table>

        {isEmpty && (
          <DataTableEmptyState
            hasActiveSearch={hasActiveSearch}
            searchValue={searchValue}
            onResetFilters={onResetFilters}
            emptyState={emptyState}
          />
        )}
      </div>

      {canScrollRight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-30 w-6 bg-linear-to-l from-card/90 to-transparent"
        />
      )}
    </div>
  )
}
