import type { CSSProperties } from "react"

import type { DataTableStickyColumnsProp, IDataTableColumn } from "./data-table.types"

/** Fallback pixel width used for a pinned column when no explicit pixel width is declared. */
const DEFAULT_STICKY_COL_WIDTH_PX = 160

/** Fallback pixel width used for unpinned columns when computing total horizontal scroll width. */
const DEFAULT_SCROLL_COL_WIDTH_PX = 140

export interface IStickyLayoutResult {
  /** Left offset (in px) for each sticky column = cumulative width of preceding sticky columns. */
  offsets: Record<string, number>
  /** Resolved pixel width (in px) for each sticky column. */
  widths: Record<string, number>
  /** ID of the rightmost sticky column (to append separator border and drop shadow). */
  lastStickyId: string | undefined
  /** Total minimum width (in px) of all columns combined to guarantee horizontal scrolling. */
  totalMinWidth: number | undefined
  /** Set of column IDs that have sticky positioning enabled. */
  stickyColIds: Set<string>
}

/**
 * Extracts numeric pixel value from a width or minWidth string/number (e.g., "220px", 220 -> 220).
 * Returns undefined for non-pixel units (e.g., "%", "rem") or invalid values.
 */
export function parsePixelWidth(width?: string | number): number | undefined {
  if (typeof width === "number") {
    return width > 0 ? width : undefined
  }
  if (typeof width === "string") {
    const trimmed = width.trim()
    if (trimmed.endsWith("px")) {
      const num = parseFloat(trimmed.slice(0, -2))
      return !isNaN(num) && num > 0 ? num : undefined
    }
  }
  return undefined
}

/**
 * Normalizes the `stickyColumns` prop into leading count, explicit column ID set, and breakpoint.
 *
 * @param stickyColumns - Shorthand count or full sticky configuration object.
 * @returns Normalized sticky column selection parameters.
 */
export function normalizeStickyConfig(stickyColumns?: DataTableStickyColumnsProp): {
  count: number
  columnIds: ReadonlySet<string>
  minBreakpoint: "always" | "md" | "lg"
} {
  if (typeof stickyColumns === "number") {
    return {
      count: Math.max(0, Math.floor(stickyColumns)),
      columnIds: new Set<string>(),
      minBreakpoint: "md",
    }
  }

  return {
    count: Math.max(0, Math.floor(stickyColumns?.count ?? 0)),
    columnIds: new Set(stickyColumns?.columnIds ?? []),
    minBreakpoint: stickyColumns?.minBreakpoint ?? "md",
  }
}

/**
 * Computes sticky column layout, left pixel offsets, and minimum table width for `DataTableGrid`.
 * Pure deterministic function supporting both per-column `sticky` flags and table-level `stickyColumns`.
 *
 * @param columns - Visible data table column definitions in display order.
 * @param stickyColumns - Optional table-level sticky column configuration or leading count.
 * @returns Computed offsets, widths, rightmost sticky column ID, and horizontal scroll min-width.
 */
export function computeStickyLayout<T>(
  columns: IDataTableColumn<T>[],
  stickyColumns?: DataTableStickyColumnsProp,
): IStickyLayoutResult {
  const { count, columnIds } = normalizeStickyConfig(stickyColumns)
  const offsets: Record<string, number> = {}
  const widths: Record<string, number> = {}
  const stickyColIds = new Set<string>()

  let lastStickyId: string | undefined
  let accumulatedStickyWidth = 0
  let accumulatedTotalWidth = 0
  let hasAnyExplicitWidth = false

  columns.forEach((col, index) => {
    const explicitPx = parsePixelWidth(col.width) ?? parsePixelWidth(col.minWidth)
    if (explicitPx !== undefined) {
      hasAnyExplicitWidth = true
    }

    const isMarkedSticky =
      Boolean(col.sticky || col.stickyLeft) || index < count || columnIds.has(col.id)

    const effectivePx =
      explicitPx ?? (isMarkedSticky ? DEFAULT_STICKY_COL_WIDTH_PX : DEFAULT_SCROLL_COL_WIDTH_PX)
    accumulatedTotalWidth += effectivePx

    if (isMarkedSticky) {
      const manualOffset = parsePixelWidth(col.stickyLeftOffset)
      const currentOffset = manualOffset !== undefined ? manualOffset : accumulatedStickyWidth

      offsets[col.id] = currentOffset
      widths[col.id] = effectivePx
      stickyColIds.add(col.id)
      lastStickyId = col.id
      accumulatedStickyWidth = currentOffset + effectivePx
    }
  })

  const shouldEnforceMinWidth =
    accumulatedTotalWidth > 0 && (hasAnyExplicitWidth || stickyColIds.size > 0)

  return {
    offsets,
    widths,
    lastStickyId,
    totalMinWidth: shouldEnforceMinWidth ? accumulatedTotalWidth : undefined,
    stickyColIds,
  }
}

export type StickyCellStyle = CSSProperties & {
  [key: `--${string}`]: string | number | undefined
}

/** Options controlling sticky cell styling and scroll-aware elevation. */
export interface IStickyCellOptions {
  isHeader?: boolean
  isStickyEnabled?: boolean
  isScrolledX?: boolean
}

/**
 * Generates utility classes and inline styles for sticky header/body cells (`th`/`td`)
 * used inside `DataTableGrid` or custom `renderRows` implementations.
 *
 * @param col - Target column definition.
 * @param layout - Computed sticky layout from `computeStickyLayout`.
 * @param options - Cell role (`isHeader`), responsive toggle, and horizontal scroll state.
 * @returns Merged `className` and `style` props for the cell element.
 */
export function getStickyCellProps<T>(
  col: IDataTableColumn<T>,
  layout: IStickyLayoutResult,
  options?: IStickyCellOptions,
): { className?: string; style?: StickyCellStyle } {
  const isSticky = layout.stickyColIds.has(col.id)
  const isHeader = options?.isHeader ?? false
  const isStickyEnabled = options?.isStickyEnabled ?? true
  const isScrolledX = options?.isScrolledX ?? false
  const resolvedStickyWidth = layout.widths[col.id]
  const effectiveWidth =
    col.width || col.minWidth || (resolvedStickyWidth ? `${resolvedStickyWidth}px` : undefined)

  if (!isSticky || !isStickyEnabled) {
    if (isHeader) {
      return {
        className: "sticky top-0 z-20 bg-card",
        style: {
          width: effectiveWidth,
          minWidth: col.minWidth || col.width,
        },
      }
    }
    return {
      style: {
        width: effectiveWidth,
        minWidth: col.minWidth || col.width,
      },
    }
  }

  const isLast = col.id === layout.lastStickyId
  const offsetPx = layout.offsets[col.id] ?? 0

  const baseClass = isHeader
    ? "sticky top-0 z-30 bg-card [will-change:transform]"
    : "sticky z-10 bg-card group-hover:bg-muted [will-change:transform]"

  // Crisp vertical divider on the rightmost pinned column, plus scroll-aware elevation shadow
  // using valid CSS color-mix (works with hex theme tokens in both light and dark modes).
  const dividerClass = isLast
    ? isScrolledX
      ? "border-r border-border shadow-[6px_0_12px_-4px_color-mix(in_srgb,var(--foreground)_12%,transparent)]"
      : "border-r border-border"
    : ""

  return {
    className: `${baseClass} ${dividerClass}`.trim(),
    style: {
      width: effectiveWidth,
      minWidth: col.minWidth || effectiveWidth,
      maxWidth: effectiveWidth,
      left: `${offsetPx}px`,
      transform: "translate3d(0, 0, 0)",
      backfaceVisibility: "hidden",
    },
  }
}
