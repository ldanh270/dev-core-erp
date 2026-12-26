import { EmptyState } from "@/components/common/EmptyState"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useLocale } from "@/hooks/use-locale"
import { useMediaQuery } from "@/hooks/use-media-query"
import { useTableHorizontalScroll } from "@/hooks/use-table-horizontal-scroll"
import { translateUiLabel } from "@/i18n/translate-ui-label"
import { cn } from "@/lib/utils"

import { type ReactNode, useMemo } from "react"

import { Inbox, type LucideIcon, RotateCcw } from "lucide-react"

import {
  type IStickyLayoutResult,
  computeStickyLayout,
  getStickyCellProps,
  normalizeStickyConfig,
} from "../data-table-sticky"
import type { DataTableStickyColumnsProp, IDataTableColumn } from "../data-table.types"

interface IDataTableLoadingRowProps<T> {
  count: number
  columns: IDataTableColumn<T>[]
  stickyLayout: IStickyLayoutResult
  isStickyEnabled: boolean
  tdClass: string
}

/**
 * Mirror the exact sticky column coordinates on skeleton rows during loading
 * to prevent cumulative layout shifts (CLS) when table data resolves.
 */
function DataTableLoadingRow<T>({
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

interface IDataTableEmptyStateProps {
  hasActiveSearch?: boolean
  searchValue?: string
  onResetFilters?: () => void
  emptyState?: {
    icon?: LucideIcon
    title: string
    description?: string
    action?: ReactNode
  }
}

/**
 * Renders the empty state pinned to the visible scrollport width so wide tables with
 * horizontal overflow never push or clip the empty state off-center.
 *
 * @param props - Active search context and optional custom empty state copy (`IDataTableEmptyStateProps`).
 */
function DataTableEmptyState({
  hasActiveSearch,
  searchValue,
  onResetFilters,
  emptyState,
}: IDataTableEmptyStateProps) {
  const { t, locale } = useLocale()
  const resolvedTitle = emptyState?.title
    ? translateUiLabel(emptyState.title, locale)
    : t("table.emptyTitle")
  const resolvedDescription = emptyState?.description
    ? translateUiLabel(emptyState.description, locale)
    : t("table.emptyDescription")

  const resetFiltersAction = onResetFilters ? (
    <Button type="button" variant="outline" size="sm" onClick={onResetFilters} className="gap-1.5">
      <RotateCcw className="size-3.5" aria-hidden="true" />
      <span>{t("table.resetFilters")}</span>
    </Button>
  ) : undefined

  return (
    <div className="sticky left-0 flex min-h-70 w-full flex-1 items-center justify-center p-6">
      {hasActiveSearch ? (
        <EmptyState
          icon={emptyState?.icon || Inbox}
          title={t("table.noSearchResultsTitle")}
          description={t("table.noSearchResultsDescription", { keyword: searchValue ?? "" })}
          action={resetFiltersAction}
        />
      ) : (
        <EmptyState
          icon={emptyState?.icon || Inbox}
          title={resolvedTitle}
          description={resolvedDescription}
          action={emptyState?.action ?? resetFiltersAction}
        />
      )}
    </div>
  )
}

const INTERACTIVE_ROW_SELECTOR =
  'button, a, input, select, textarea, [role="button"], [role="menuitem"], [role="checkbox"], [role="switch"], [data-row-click-ignore]'

/**
 * Returns true when an event originated from an interactive control nested inside a table cell,
 * preventing accidental row-click / detail-drawer triggers when clicking buttons, links, or menus.
 */
function isInteractiveRowTarget(target: EventTarget | null, rowElement: HTMLElement): boolean {
  if (!(target instanceof Element)) return false
  const interactive = target.closest(INTERACTIVE_ROW_SELECTOR)
  return Boolean(interactive && interactive !== rowElement && rowElement.contains(interactive))
}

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
  onRowContextMenu?: (e: React.MouseEvent, item: T, index: number) => void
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
 * Core table engine rendering the viewport grid.
 * Handles GPU sticky coordinate layout, responsive column degradation (hideBelow),
 * row density sizing, and keyboard a11y navigation.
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
  const { locale } = useLocale()
  const isCompact = density === "compact"
  // Row height tokens: unified 44px header; 52px normal / 48px compact body rows
  const thClass = isCompact
    ? "h-row-table-head px-3 py-0 text-xs font-semibold text-muted-foreground uppercase tracking-wider align-middle"
    : "h-row-table-head px-4 py-0 text-xs font-semibold text-muted-foreground uppercase tracking-wider align-middle"

  const tdClass = isCompact
    ? "h-row-table-body-compact px-3 py-2 text-sm align-middle"
    : "h-row-table-body px-4 py-2 text-sm align-middle"

  // Progressive column visibility based on screen breakpoints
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

  // Pure mathematical sticky coordinate map (left offsets and min-width) on visible set only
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
          {/* colgroup enforces pixel column widths when sticky layout is active */}
          {stickyLayout.totalMinWidth && (
            <colgroup>
              {visibleColumns.map((col) => {
                const colWidth =
                  col.width ||
                  (stickyLayout.widths[col.id] ? `${stickyLayout.widths[col.id]}px` : undefined)
                return (
                  <col key={`col-${col.id}`} style={colWidth ? { width: colWidth } : undefined} />
                )
              })}
            </colgroup>
          )}

          <thead className="sticky top-0 z-20 bg-card shadow-xs">
            <tr>
              {visibleColumns.map((col) => {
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
                    {typeof col.header === "string"
                      ? translateUiLabel(col.header, locale)
                      : col.header}
                  </th>
                )
              })}
            </tr>
          </thead>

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
                    <tr
                      key={rowKey}
                      data-active={isActiveRow || undefined}
                      className={cn(
                        "group hover:bg-muted/25",
                        onRowClick && "cursor-pointer",
                        isActiveRow && "bg-primary/5",
                        rowClassName ? rowClassName(item, idx) : undefined,
                      )}
                      onClick={
                        onRowClick
                          ? (e) => {
                              if (isInteractiveRowTarget(e.target, e.currentTarget)) return
                              const selectedText = window.getSelection()?.toString()
                              if (selectedText && selectedText.trim().length > 0) return
                              onRowClick(item, idx)
                            }
                          : undefined
                      }
                      onContextMenu={
                        onRowContextMenu
                          ? (e) => {
                              onRowContextMenu(e, item, idx)
                            }
                          : undefined
                      }
                      tabIndex={onRowClick ? 0 : undefined}
                      onKeyDown={
                        onRowClick
                          ? (e) => {
                              if (e.key !== "Enter" && e.key !== " ") return
                              if (isInteractiveRowTarget(e.target, e.currentTarget)) return
                              e.preventDefault()
                              onRowClick(item, idx)
                            }
                          : undefined
                      }
                    >
                      {visibleColumns.map((col) => {
                        const stickyProps = getStickyCellProps(col, stickyLayout, {
                          isStickyEnabled,
                          isScrolledX,
                        })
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
                            {(() => {
                              const content = col.cell
                                ? col.cell(item, idx)
                                : col.accessor
                                  ? col.accessor(item)
                                  : null
                              if (col.truncate) {
                                return (
                                  <div
                                    className="min-w-0 truncate"
                                    title={typeof content === "string" ? content : undefined}
                                  >
                                    {content}
                                  </div>
                                )
                              }
                              return content
                            })()}
                          </td>
                        )
                      })}
                    </tr>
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

      {/* Subtle right-edge fade indicating more columns are available via horizontal scroll */}
      {canScrollRight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0  z-30 w-6 bg-linear-to-l from-card/90 to-transparent"
        />
      )}
    </div>
  )
}
