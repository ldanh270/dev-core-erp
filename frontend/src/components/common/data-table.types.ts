import type { ReactNode } from "react"

import type { LucideIcon } from "lucide-react"

/** Column schema describing layout, rendering, sticky pinning, and responsive visibility. */
export interface IDataTableColumn<T> {
  id: string
  header: ReactNode | string
  className?: string
  headerClassName?: string
  accessor?: (item: T) => ReactNode
  cell?: (item: T, index: number) => ReactNode
  align?: "left" | "center" | "right"
  width?: string
  minWidth?: string
  /** Enables sticky column positioning from tablet breakpoint (>= 768px). Offset is automatically computed based on preceding sticky columns. */
  sticky?: boolean
  /** Backward-compatible alias for sticky */
  stickyLeft?: boolean
  /** Optional manual left offset override. If omitted, offset is automatically calculated. */
  stickyLeftOffset?: string
  /** Hides column below specified breakpoint */
  hideBelow?: "md" | "lg" | "xl"
  /** Enables text truncation with ellipsis and native tooltip on cell text */
  truncate?: boolean
}

/** Descriptor for a single filter tab rendered above a `DataTablePage` grid. */
export interface IDataTableTabItem {
  id: string
  label: string
  count?: number | string
  icon?: LucideIcon
}

/** Pagination state and callbacks passed from a table page to `AppPagination`. */
export interface IDataTablePaginationConfig {
  currentPage: number
  totalPages: number
  totalItems?: number
  itemsPerPage?: number
  onPageChange: (page: number) => void
  onItemsPerPageChange?: (limit: number) => void
  pageSizeOptions?: number[]
}

/** Declarative dropdown action item rendered in a table row's trailing menu. */
export interface IDataTableRowAction<T> {
  id: string
  label: string
  icon?: LucideIcon
  onClick: (item: T) => void
  variant?: "default" | "destructive"
  disabled?: boolean
  hidden?: boolean
  separatorBefore?: boolean
}

/** Configuration for the slide-over detail drawer integrated into `DataTablePage`. */
export interface IDataTableDetailDrawerConfig<T> {
  /** Optional controlled open state (e.g. when also opened via deep-link or row action menu). */
  isOpen?: boolean
  /** Optional controlled selected item; when omitted, DataTablePage manages selection internally. */
  selectedItem?: T | null
  /** Called when the drawer is closed (required when using controlled `isOpen` / `selectedItem`). */
  onClose?: () => void
  title?: (item: T | null) => ReactNode
  description?: (item: T | null) => ReactNode
  render: (item: T | null, controls: { close: () => void }) => ReactNode
  footer?: (item: T | null, controls: { close: () => void }) => ReactNode
  /** Renders a standard localized close button in the footer when `footer` is omitted. Defaults to `true`. */
  showDefaultCloseFooter?: boolean
  widthClassName?: string
  contentClassName?: string
}

/**
 * Configuration for pinning leading or named columns on the left while horizontally scrolling.
 * Pass a number shorthand (e.g. `2`) to pin the first N visible columns, or an options object.
 */
export interface IDataTableStickyConfig {
  /** Pins the first `count` visible columns from the left. */
  count?: number
  /** Pins specific columns by `id` in addition to any column-level `sticky: true`. */
  columnIds?: readonly string[]
  /** Minimum breakpoint at which column pinning activates. Defaults to `"md"` (>= 768px). */
  minBreakpoint?: "always" | "md" | "lg"
}

export type DataTableStickyColumnsProp = number | IDataTableStickyConfig

/** Props accepted by `DataTablePage`. */
export interface IDataTablePageProps<T> {
  title: string
  description?: string
  backHref?: string
  fallbackHref?: string
  onBack?: () => void
  backLabel?: string
  primaryAction?:
    | {
        label: string
        icon?: LucideIcon
        onClick: () => void
        disabled?: boolean
        variant?: "default" | "outline" | "secondary"
      }
    | ReactNode
  headerActions?: ReactNode
  subHeader?: ReactNode
  variant?: "viewport" | "fluid" | "card"
  className?: string
  // Optional className forwarded to the outer PageContainer wrapper.
  containerClassName?: string
  density?: "normal" | "compact"
  tabs?: {
    items: IDataTableTabItem[]
    activeTab: string
    onTabChange: (id: string) => void
    /** Optional hover/focus callback to prefetch an inactive tab's server query before click. */
    onTabHover?: (id: string) => void
  }
  search?: {
    placeholder?: string
    value?: string
    debounceMs?: number
    onSearch: (value: string) => void
    onClear?: () => void
  }
  onResetFilters?: () => void
  filters?: ReactNode
  toolbarActions?: ReactNode
  columns: IDataTableColumn<T>[]
  /** Pins important leading/named columns on the left while scrolling wide tables horizontally. */
  stickyColumns?: DataTableStickyColumnsProp
  data: T[]
  keyExtractor?: (item: T, index: number) => string | number
  renderRows?: () => ReactNode
  onRowClick?: (item: T, index: number) => void
  onRowContextMenu?: (e: React.MouseEvent, item: T, index: number) => void
  rowClassName?: (item: T, index: number) => string | undefined
  /** Optional declarative action menu rendered as the trailing actions column. */
  rowActions?: IDataTableRowAction<T>[] | ((item: T, index: number) => IDataTableRowAction<T>[])
  /** Header label for the declarative `rowActions` column. Defaults to the localized actions label. */
  rowActionsHeader?: string
  /** Built-in detail drawer opened automatically when a row is clicked. */
  detailDrawer?: IDataTableDetailDrawerConfig<T>
  /** Highlights the currently selected row (e.g. when a controlled detail drawer is open). */
  activeRowKey?: string | number | null
  /** Initial loading state when no rows are available yet; renders skeleton rows. */
  isLoading?: boolean
  /** Background or transition refetch state while previous rows remain visible; shows subtle progress without replacing rows with skeletons. */
  isFetching?: boolean
  loadingRowsCount?: number
  emptyState?: {
    icon?: LucideIcon
    title: string
    description?: string
    action?: ReactNode
  }
  pagination?: IDataTablePaginationConfig
  extraContent?: ReactNode
}
