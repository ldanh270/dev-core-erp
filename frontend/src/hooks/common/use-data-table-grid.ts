import { computeStickyLayout, normalizeStickyConfig } from "@/components/common/data-table-sticky"
import type {
  DataTableStickyColumnsProp,
  IDataTableColumn,
} from "@/components/common/data-table.types"
import { useMediaQuery } from "@/hooks/use-media-query"
import { useTableHorizontalScroll } from "@/hooks/use-table-horizontal-scroll"

import { type KeyboardEvent, type MouseEvent, useCallback, useMemo } from "react"

const INTERACTIVE_ROW_SELECTOR =
  'button, a, input, select, textarea, [role="button"], [role="menuitem"], [role="checkbox"], [role="switch"], [data-row-click-ignore]'

/**
 * Returns `true` when an event originated from an interactive control nested inside a table cell,
 * preventing accidental row-click or detail-drawer triggers when interacting with buttons or menus.
 *
 * @param target - Native DOM event target.
 * @param rowElement - Enclosing `<tr>` element listening for row activation.
 * @returns `true` if a nested interactive descendant owns the event.
 */
function isInteractiveRowTarget(target: EventTarget | null, rowElement: HTMLElement): boolean {
  if (!(target instanceof Element)) return false
  const interactive = target.closest(INTERACTIVE_ROW_SELECTOR)
  return Boolean(interactive && interactive !== rowElement && rowElement.contains(interactive))
}

/** Options accepted by `useDataTableGrid`. */
export interface IUseDataTableGridOptions<T> {
  columns: IDataTableColumn<T>[]
  stickyColumns?: DataTableStickyColumnsProp
  data: T[]
  isLoading?: boolean
  isFetching?: boolean
  density?: "normal" | "compact"
  onRowClick?: (item: T, index: number) => void
  onRowContextMenu?: (e: MouseEvent, item: T, index: number) => void
}

/**
 * Computes responsive column visibility, sticky column offsets, horizontal scroll indicators,
 * density cell classes, and interactive row event guards for `DataTableGrid`.
 *
 * @param options - Column schema, sticky configuration, row dataset, and interaction callbacks.
 * @returns Derived layout metadata, scroll container ref, and safe row event handlers.
 */
export function useDataTableGrid<T>({
  columns,
  stickyColumns,
  data,
  isLoading = false,
  isFetching = false,
  density = "normal",
  onRowClick,
  onRowContextMenu,
}: IUseDataTableGridOptions<T>) {
  const isCompact = density === "compact"

  // Row height tokens: unified 44px header; 52px normal / 48px compact body rows.
  const thClass = isCompact
    ? "h-row-table-head px-3 py-0 text-xs font-semibold text-muted-foreground uppercase tracking-wider align-middle"
    : "h-row-table-head px-4 py-0 text-xs font-semibold text-muted-foreground uppercase tracking-wider align-middle"

  const tdClass = isCompact
    ? "h-row-table-body-compact px-3 py-2 text-sm align-middle"
    : "h-row-table-body px-4 py-2 text-sm align-middle"

  const isMd = useMediaQuery("(min-width: 768px)")
  const isLg = useMediaQuery("(min-width: 1024px)")
  const isXl = useMediaQuery("(min-width: 1280px)")

  const visibleColumns = useMemo(() => {
    return columns.filter((col) => {
      if (col.hideBelow === "md" && !isMd) return false
      if (col.hideBelow === "lg" && !isLg) return false
      if (col.hideBelow === "xl" && !isXl) return false
      return true
    })
  }, [columns, isMd, isLg, isXl])

  // Compute sticky left offsets and table min-width strictly over currently visible columns.
  const stickyLayout = useMemo(
    () => computeStickyLayout(visibleColumns, stickyColumns),
    [visibleColumns, stickyColumns],
  )
  const { minBreakpoint } = useMemo(() => normalizeStickyConfig(stickyColumns), [stickyColumns])
  const isStickyEnabled = minBreakpoint === "always" ? true : minBreakpoint === "lg" ? isLg : isMd

  const { scrollContainerRef, isScrolledX, canScrollRight } = useTableHorizontalScroll(
    stickyLayout.totalMinWidth ?? visibleColumns.length,
  )

  const isEmpty = !isLoading && data.length === 0
  const isBackgroundFetching = !isLoading && isFetching

  const handleRowClick = useCallback(
    (e: MouseEvent<HTMLTableRowElement>, item: T, index: number) => {
      if (!onRowClick) return
      if (isInteractiveRowTarget(e.target, e.currentTarget)) return
      const selectedText = window.getSelection()?.toString()
      if (selectedText && selectedText.trim().length > 0) return
      onRowClick(item, index)
    },
    [onRowClick],
  )

  const handleRowKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTableRowElement>, item: T, index: number) => {
      if (!onRowClick) return
      if (e.key !== "Enter" && e.key !== " ") return
      if (isInteractiveRowTarget(e.target, e.currentTarget)) return
      e.preventDefault()
      onRowClick(item, index)
    },
    [onRowClick],
  )

  const handleRowContextMenu = useCallback(
    (e: MouseEvent<HTMLTableRowElement>, item: T, index: number) => {
      onRowContextMenu?.(e, item, index)
    },
    [onRowContextMenu],
  )

  return {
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
  }
}
