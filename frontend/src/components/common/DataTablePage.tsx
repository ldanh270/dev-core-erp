import { AppDrawer } from "@/components/common/AppDrawer"
import { AppPagination } from "@/components/common/AppPagination"
import { PageCard } from "@/components/common/PageCard"
import { PageContainer } from "@/components/common/PageContainer"
import { SearchInput } from "@/components/common/SearchInput"
import { Button } from "@/components/ui/button"
import { useDataTablePage } from "@/hooks/common/use-data-table-page"
import { useLocale } from "@/hooks/use-locale"
import { translateUiLabel } from "@/i18n/translate-ui-label"
import { cn } from "@/lib/utils"

import type { ReactNode } from "react"

import type { IDataTablePageProps } from "./data-table.types"
import { DataTableGrid } from "./data-table/DataTableGrid"
import { DataTableRowActions } from "./data-table/DataTableRowActions"
import { DataTableTabs } from "./data-table/DataTableTabs"

export type {
  IDataTableColumn,
  IDataTableStickyConfig,
  DataTableStickyColumnsProp,
  IDataTableTabItem,
  IDataTablePaginationConfig,
  IDataTableRowAction,
  IDataTableDetailDrawerConfig,
  IDataTablePageProps,
} from "./data-table.types"

/**
 * Renders the declarative or custom primary action node for the `DataTablePage` toolbar.
 *
 * @param primaryAction - Declarative button descriptor or pre-built React node.
 * @param locale - Active UI locale used to translate declarative labels.
 * @returns Rendered button element, custom node, or `null` when omitted.
 */
function renderPrimaryActionNode<T>(
  primaryAction: IDataTablePageProps<T>["primaryAction"],
  locale: ReturnType<typeof useLocale>["locale"],
): ReactNode {
  if (!primaryAction) return null
  if (typeof primaryAction === "object" && "label" in primaryAction) {
    const { label, icon: Icon, onClick, disabled, variant: btnVariant = "default" } = primaryAction
    return (
      <Button
        onClick={onClick}
        disabled={disabled}
        variant={btnVariant}
        className="rounded-full shadow-xs"
      >
        {Icon && <Icon className="size-4" />}
        <span>{translateUiLabel(label, locale)}</span>
      </Button>
    )
  }
  return primaryAction
}

/**
 * Composes a standardized ERP data table page with toolbar, tabs, sticky grid, pagination,
 * and optional row detail drawer. Presentation only; state and column resolution live in
 * `useDataTablePage`.
 *
 * @param props - Table schema, toolbar controls, pagination, and drawer configuration (`IDataTablePageProps`).
 */
export function DataTablePage<T>({
  title,
  description,
  primaryAction,
  headerActions,
  subHeader,
  variant = "viewport",
  className,
  containerClassName,
  density = "normal",
  tabs,
  search,
  onResetFilters,
  filters,
  toolbarActions,
  columns,
  stickyColumns,
  data,
  keyExtractor,
  renderRows,
  onRowClick,
  onRowContextMenu,
  rowClassName,
  rowActions,
  rowActionsHeader,
  detailDrawer,
  activeRowKey,
  isLoading = false,
  isFetching = false,
  loadingRowsCount = 8,
  emptyState,
  pagination,
  extraContent,
}: IDataTablePageProps<T>) {
  const { t, locale } = useLocale()
  const renderedPrimaryAction = renderPrimaryActionNode(primaryAction, locale)

  const {
    resolvedColumns,
    effectiveOnRowClick,
    resolvedActiveRowKey,
    hasActiveSearch,
    hasRightToolbarActions,
    showCardHeader,
    isDetailDrawerOpen,
    activeDrawerItem,
    closeDetailDrawer,
  } = useDataTablePage<T>({
    title,
    variant,
    columns,
    keyExtractor,
    onRowClick,
    rowActions,
    rowActionsHeader,
    detailDrawer,
    activeRowKey,
    searchValue: search?.value,
    hasHeaderActions: Boolean(headerActions),
    hasToolbarActions: Boolean(toolbarActions),
    hasPrimaryAction: Boolean(renderedPrimaryAction),
    RowActionsComponent: DataTableRowActions,
  })

  const cardElement = (
    <PageCard
      padding="none"
      title={showCardHeader ? title : undefined}
      description={showCardHeader ? description : undefined}
      headerAction={showCardHeader ? headerActions : undefined}
      className={cn(
        "flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden",
        variant !== "card" && "border border-border shadow-xs",
        className,
      )}
      bodyClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      {(search || filters || hasRightToolbarActions) && (
        <div className="relative z-30 flex min-h-row-toolbar flex-col gap-2.5 border-b border-border px-toolbar-x py-2 sm:flex-row sm:items-center justify-between bg-card shrink-0">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            {search && (
              <SearchInput
                placeholder={
                  search.placeholder ? translateUiLabel(search.placeholder, locale) : undefined
                }
                value={search.value}
                debounceMs={search.debounceMs}
                onSearch={search.onSearch}
                onClear={search.onClear}
                className="w-full sm:max-w-xs"
              />
            )}
            {filters}
          </div>
          {hasRightToolbarActions && (
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {toolbarActions}
              {variant !== "card" && headerActions}
              {variant !== "card" && renderedPrimaryAction}
            </div>
          )}
        </div>
      )}

      {tabs && (
        <DataTableTabs
          items={tabs.items}
          activeTab={tabs.activeTab}
          onTabChange={tabs.onTabChange}
          onTabHover={tabs.onTabHover}
        />
      )}

      <DataTableGrid
        columns={resolvedColumns}
        stickyColumns={stickyColumns}
        data={data}
        isLoading={isLoading}
        isFetching={isFetching}
        loadingRowsCount={loadingRowsCount}
        density={density}
        keyExtractor={keyExtractor}
        renderRows={renderRows}
        onRowClick={effectiveOnRowClick}
        onRowContextMenu={onRowContextMenu}
        rowClassName={rowClassName}
        activeRowKey={resolvedActiveRowKey}
        emptyState={emptyState}
        hasActiveSearch={hasActiveSearch}
        searchValue={search?.value}
        onResetFilters={onResetFilters}
      />

      {pagination && (
        <div className="shrink-0 bg-card">
          <AppPagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalItems}
            itemsPerPage={pagination.itemsPerPage}
            onPageChange={pagination.onPageChange}
            onItemsPerPageChange={pagination.onItemsPerPageChange}
            pageSizeOptions={pagination.pageSizeOptions}
          />
        </div>
      )}
    </PageCard>
  )

  const resolvedDrawerFooter = detailDrawer ? (
    detailDrawer.footer ? (
      isDetailDrawerOpen ? (
        detailDrawer.footer(activeDrawerItem, { close: closeDetailDrawer })
      ) : undefined
    ) : detailDrawer.showDefaultCloseFooter !== false ? (
      <Button type="button" variant="outline" onClick={closeDetailDrawer}>
        {t("actions.close")}
      </Button>
    ) : undefined
  ) : undefined

  const drawerElement = detailDrawer ? (
    <AppDrawer
      isOpen={isDetailDrawerOpen}
      onClose={closeDetailDrawer}
      title={
        isDetailDrawerOpen && detailDrawer.title ? detailDrawer.title(activeDrawerItem) : undefined
      }
      description={
        isDetailDrawerOpen && detailDrawer.description
          ? detailDrawer.description(activeDrawerItem)
          : undefined
      }
      widthClassName={detailDrawer.widthClassName}
      contentClassName={detailDrawer.contentClassName ?? "p-modal-body"}
      footerActions={resolvedDrawerFooter}
    >
      {isDetailDrawerOpen
        ? detailDrawer.render(activeDrawerItem, { close: closeDetailDrawer })
        : null}
    </AppDrawer>
  ) : null

  return variant === "card" ? (
    <>
      {cardElement}
      {drawerElement}
    </>
  ) : (
    <PageContainer
      variant={variant === "viewport" ? "table" : "default"}
      className={containerClassName}
    >
      {subHeader}
      {cardElement}
      {extraContent}
      {drawerElement}
    </PageContainer>
  )
}
