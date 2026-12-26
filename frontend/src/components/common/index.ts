/**
 * Common UI primitives barrel export.
 * Import from "@/components/common" everywhere.
 */
export { PageCard } from "./PageCard"
export { PageContainer, type PageContainerVariant } from "./PageContainer"
export {
  SectionHeader,
  type ISectionHeaderLinkAction,
  type ISectionHeaderProps,
} from "./SectionHeader"
export { StatRow } from "./StatRow"
export { StatCard, type IStatCardProps } from "./StatCard"
export { IconBox } from "./IconBox"
export { StatusPill } from "./StatusPill"
export { EmptyState, type IEmptyStateProps } from "./EmptyState"
export { ErrorState, type IErrorStateProps } from "./ErrorState"
export { QueryState, type IQueryStateProps } from "./QueryState"
export { PageHeader, type IPageHeaderProps } from "./PageHeader"
export { BackButton, type IBackButtonProps } from "./BackButton"
export { ExportButton, type IExportButtonProps } from "./ExportButton"
export { SearchInput, type ISearchInputProps } from "./SearchInput"
export {
  DataTablePage,
  type IDataTableColumn,
  type IDataTableStickyConfig,
  type DataTableStickyColumnsProp,
  type IDataTableTabItem,
  type IDataTablePaginationConfig,
  type IDataTableRowAction,
  type IDataTableDetailDrawerConfig,
  type IDataTablePageProps,
} from "./DataTablePage"
export { DataTableToolbar } from "./DataTableToolbar"
export { AppDrawer } from "./AppDrawer"
export { AppModal } from "./AppModal"
export { ConfirmProvider } from "./ConfirmProvider"
export { useConfirm, usePrompt, type IConfirmOptions, type IPromptOptions } from "./confirm-context"
export { EntityFormPage } from "./EntityFormPage"
export {
  DetailPageLayout,
  type IDetailPageLayoutProps,
  type IDetailTabItem,
} from "./DetailPageLayout"
export { DashboardLayout, type IDashboardLayoutProps } from "./DashboardLayout"
export { MatrixPageLayout, type IMatrixPageLayoutProps } from "./MatrixPageLayout"
export { BoardPageLayout, type IBoardPageLayoutProps } from "./BoardPageLayout"
export { SettingsPageLayout, type ISettingsPageLayoutProps } from "./SettingsPageLayout"
export { ErrorPageLayout, type IErrorPageLayoutProps, type IQuickLinkItem } from "./ErrorPageLayout"
export { AppPagination, type IAppPaginationProps } from "./AppPagination"
export { SafeHtml } from "./SafeHtml"
export { DatePicker, type IDatePickerProps } from "./DatePicker"
export { DateRangePicker, type IDateRangePickerProps } from "./DateRangePicker"
export { formatDisplayDate, parseDate, formatDateToIso } from "./date-picker.utils"
export { TimePicker, type ITimePickerProps } from "./TimePicker"
export { DetailNotFound, type IDetailNotFoundProps } from "./DetailNotFound"
export {
  BoardContainer,
  BoardColumn,
  BoardColumnHeader,
  BoardCard,
  BoardAddColumnCard,
  BoardView,
  type IBoardContainerProps,
  type IBoardColumnProps,
  type IBoardColumnHeaderProps,
  type IBoardCardProps,
  type IBoardAddColumnCardProps,
  type IBoardViewProps,
} from "./board"
export { EntityCard, type IEntityCardProps, type IEntityCardBadge } from "./EntityCard"
export { CardsGrid, type ICardsGridProps } from "./CardsGrid"
export { SplitLayout, type ISplitLayoutProps } from "./SplitLayout"
export {
  TABLE_COL_WIDTH,
  getTableColWidthPx,
  type TableColWidthKey,
} from "@/config/table-columns.config"
export { TYPOGRAPHY, type TypographyToken } from "@/config/typography.config"
export { LAYOUT_DIMENSIONS, ANIMATION_DURATION } from "@/config/layout.config"
