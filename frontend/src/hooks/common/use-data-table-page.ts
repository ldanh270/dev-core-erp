import type {
  IDataTableColumn,
  IDataTableDetailDrawerConfig,
  IDataTablePageProps,
  IDataTableRowAction,
} from "@/components/common/data-table.types"
import { useLocale } from "@/hooks/use-locale"

import { type ComponentType, createElement, useCallback, useMemo, useState } from "react"

/** Internal column identifier reserved for the declarative trailing row-actions column. */
const ROW_ACTIONS_COLUMN_ID = "__row_actions__"
const ROW_ACTIONS_COLUMN_WIDTH = "72px"

/** Props contract expected by the injected row-actions renderer component. */
export interface IRowActionsRendererProps<T> {
  item: T
  actions: IDataTableRowAction<T>[]
}

/** Options accepted by `useDataTablePage`. */
export interface IUseDataTablePageOptions<T> {
  title: string
  variant: NonNullable<IDataTablePageProps<T>["variant"]>
  columns: IDataTableColumn<T>[]
  keyExtractor?: IDataTablePageProps<T>["keyExtractor"]
  onRowClick?: IDataTablePageProps<T>["onRowClick"]
  rowActions?: IDataTablePageProps<T>["rowActions"]
  rowActionsHeader?: string
  detailDrawer?: IDataTableDetailDrawerConfig<T>
  activeRowKey?: string | number | null
  searchValue?: string
  hasHeaderActions: boolean
  hasToolbarActions: boolean
  hasPrimaryAction: boolean
  RowActionsComponent: ComponentType<IRowActionsRendererProps<T>>
}

/**
 * Coordinates controlled/uncontrolled detail-drawer selection, synthetic row-actions column
 * injection, active-row highlighting, and toolbar visibility flags for `DataTablePage`.
 *
 * @param options - Page configuration, column definitions, and drawer/action descriptors.
 * @returns Resolved columns, drawer state/handlers, effective row click handler, and layout flags.
 */
export function useDataTablePage<T>({
  title,
  variant,
  columns,
  keyExtractor,
  onRowClick,
  rowActions,
  rowActionsHeader,
  detailDrawer,
  activeRowKey,
  searchValue,
  hasHeaderActions,
  hasToolbarActions,
  hasPrimaryAction,
  RowActionsComponent,
}: IUseDataTablePageOptions<T>) {
  const { t } = useLocale()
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
      id: ROW_ACTIONS_COLUMN_ID,
      header: resolvedRowActionsHeader,
      align: "right",
      width: ROW_ACTIONS_COLUMN_WIDTH,
      cell: (item, index) => {
        const items = typeof rowActions === "function" ? rowActions(item, index) : rowActions
        return createElement(RowActionsComponent, { item, actions: items })
      },
    }
    return [...columns, actionsCol]
  }, [RowActionsComponent, columns, rowActions, resolvedRowActionsHeader])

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

  const hasActiveSearch = Boolean(searchValue && searchValue.trim().length > 0)

  const hasRightToolbarActions = Boolean(
    hasToolbarActions || (variant !== "card" && (hasHeaderActions || hasPrimaryAction)),
  )

  const showCardHeader = variant === "card" && Boolean(title || hasHeaderActions)

  return {
    resolvedColumns,
    effectiveOnRowClick,
    resolvedActiveRowKey,
    hasActiveSearch,
    hasRightToolbarActions,
    showCardHeader,
    isDetailDrawerOpen,
    activeDrawerItem,
    closeDetailDrawer,
  }
}
