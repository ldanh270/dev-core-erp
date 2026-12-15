import { AppDrawer } from "@/components/common/AppDrawer"
import { AppPagination } from "@/components/common/AppPagination"
import { PageCard } from "@/components/common/PageCard"
import { PageContainer } from "@/components/common/PageContainer"
import { SearchInput } from "@/components/common/SearchInput"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import { translateUiLabel } from "@/i18n/translate-ui-label"
import { cn } from "@/lib/utils"

import { type ReactNode, useCallback, useMemo, useState } from "react"

import type { LucideIcon } from "lucide-react"

import type { IDataTableColumn, IDataTablePageProps, IDataTableTabItem } from "./data-table.types"
import { DataTableGrid } from "./data-table/DataTableGrid"
import { DataTableRowActions } from "./data-table/DataTableRowActions"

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

interface IDataTableHeaderCardProps {
  title?: string
  description?: string
  cardIcon?: LucideIcon
  cardIconClassName?: string
  headerActions?: ReactNode
}

function DataTableHeaderCard({
  title,
  description,
  cardIcon: CardIcon,
  cardIconClassName,
  headerActions,
}: IDataTableHeaderCardProps) {
  return (
    <div className="flex items-center justify-between border-b border-border px-5 py-3.5 bg-card shrink-0">
      <div className="flex items-center gap-2.5">
        {CardIcon && (
          <div className={cn("rounded-full p-2 text-primary bg-primary/10", cardIconClassName)}>
            <CardIcon className="size-4" />
          </div>
        )}
        <div>
          <h3 className="font-bold text-sm text-foreground">{title}</h3>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
      </div>
      {headerActions}
    </div>
  )
}

interface IDataTableTabsProps {
  items: IDataTableTabItem[]
  activeTab: string
  onTabChange: (id: string) => void
}

function DataTableTabs({ items, activeTab, onTabChange }: IDataTableTabsProps) {
  const { locale } = useLocale()
  return (
    <nav className="flex items-center gap-1 border-b border-border bg-card px-0 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shrink-0 relative">
      {items.map((tab) => {
        const isActive = activeTab === tab.id
        const TabIcon = tab.icon
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              onTabChange(tab.id)
            }}
            className={cn(
              "relative flex h-row-tabs items-center gap-2 px-4 text-sm font-medium leading-5 transition-colors whitespace-nowrap cursor-pointer",
              isActive
                ? "text-primary font-semibold"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {TabIcon && <TabIcon className="size-4 shrink-0" />}
            <span>{translateUiLabel(tab.label, locale)}</span>
            {tab.count !== undefined && (
              <span
                className={cn(
                  "rounded-full h-5 min-w-5 px-2 flex items-center justify-center text-xs font-semibold border leading-none",
                  isActive
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted text-muted-foreground border-border",
                )}
              >
                {tab.count}
              </span>
            )}
            {isActive && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full" />
            )}
          </button>
        )
      })}
    </nav>
  )
}

/**
 * Data Table Page component with viewport scrolling, tabs, and pagination.
 */
export function DataTablePage<T>({
  title,
  description,
  primaryAction,
  headerActions,
  subHeader,
  variant = "viewport",
  cardIcon,
  cardIconClassName,
  className,
  containerClassName,
  density = "normal",
  tabs,
  search,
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
  loadingRowsCount = 8,
  emptyState,
  pagination,
  extraContent,
}: IDataTablePageProps<T>) {
  const { t, locale } = useLocale()
  const resolvedRowActionsHeader = rowActionsHeader ?? t("actions.actions")
  const [selectedDrawerRow, setSelectedDrawerRow] = useState<{
    item: T
    key: string | number
  } | null>(null)

  const isDrawerControlled =
    detailDrawer?.isOpen !== undefined || detailDrawer?.selectedItem !== undefined

  const isDetailDrawerOpen = detailDrawer
    ? isDrawerControlled
      ? Boolean(detailDrawer.isOpen ?? detailDrawer.selectedItem)
      : Boolean(selectedDrawerRow)
    : false

  const activeDrawerItem: T | null = detailDrawer
    ? isDrawerControlled
      ? (detailDrawer.selectedItem ?? null)
      : (selectedDrawerRow?.item ?? null)
    : null

  const closeDetailDrawer = useCallback(() => {
    if (isDrawerControlled) {
      detailDrawer?.onClose?.()
      return
    }
    setSelectedDrawerRow(null)
    detailDrawer?.onClose?.()
  }, [detailDrawer, isDrawerControlled])

  const resolvedColumns = useMemo<IDataTableColumn<T>[]>(() => {
    if (!rowActions) return columns
    const actionsCol: IDataTableColumn<T> = {
      id: "__row_actions__",
      header: resolvedRowActionsHeader,
      align: "right",
      width: "72px",
      cell: (item, index) => {
        const items = typeof rowActions === "function" ? rowActions(item, index) : rowActions
        return <DataTableRowActions item={item} actions={items} />
      },
    }
    return [...columns, actionsCol]
  }, [columns, rowActions, resolvedRowActionsHeader])

  const effectiveOnRowClick = useMemo(() => {
    if (onRowClick) return onRowClick
    if (!detailDrawer || isDrawerControlled) return undefined
    return (item: T, index: number) => {
      const key = keyExtractor ? keyExtractor(item, index) : index
      setSelectedDrawerRow({ item, key })
    }
  }, [onRowClick, detailDrawer, isDrawerControlled, keyExtractor])

  const resolvedActiveRowKey =
    activeRowKey ??
    (isDrawerControlled && activeDrawerItem && keyExtractor
      ? keyExtractor(activeDrawerItem, 0)
      : (selectedDrawerRow?.key ?? null))

  const hasActiveSearch = Boolean(search?.value && search.value.trim().length > 0)

  const renderPrimaryAction = () => {
    if (!primaryAction) return null
    if (typeof primaryAction === "object" && "label" in primaryAction) {
      const {
        label,
        icon: Icon,
        onClick,
        disabled,
        variant: btnVariant = "default",
      } = primaryAction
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

  const renderedPrimaryAction = renderPrimaryAction()
  const hasRightToolbarActions = Boolean(
    toolbarActions || (variant !== "card" && (headerActions || renderedPrimaryAction)),
  )

  const cardElement = (
    <PageCard
      padding="none"
      className={cn(
        "flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden rounded-card border border-border bg-card shadow-xs",
        className,
      )}
    >
      {/* Header section when rendered as an embedded card */}
      {variant === "card" && (title || headerActions) && (
        <DataTableHeaderCard
          title={title}
          description={description}
          cardIcon={cardIcon}
          cardIconClassName={cardIconClassName}
          headerActions={headerActions}
        />
      )}

      {/* Toolbar & filters */}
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

      {/* Tab navigation */}
      {tabs && (
        <DataTableTabs
          items={tabs.items}
          activeTab={tabs.activeTab}
          onTabChange={tabs.onTabChange}
        />
      )}

      {/* Table grid viewport */}
      <DataTableGrid
        columns={resolvedColumns}
        stickyColumns={stickyColumns}
        data={data}
        isLoading={isLoading}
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
      />

      {/* Pagination */}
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

  if (variant === "card") {
    return (
      <>
        {cardElement}
        {drawerElement}
      </>
    )
  }

  return (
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
