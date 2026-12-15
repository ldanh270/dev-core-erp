import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useLocale } from "@/hooks/use-locale"
import { translateUiLabel } from "@/i18n/translate-ui-label"

import { Fragment } from "react"

import { MoreHorizontal } from "lucide-react"

import type { IDataTableRowAction } from "../data-table.types"

interface IDataTableRowActionsProps<T> {
  item: T
  actions: IDataTableRowAction<T>[]
}

/**
 * Standardized trailing action menu (`...`) for `DataTablePage` rows.
 * Stops click propagation so row-level click handlers (e.g. detail drawer) are never triggered.
 */
export function DataTableRowActions<T>({ item, actions }: IDataTableRowActionsProps<T>) {
  const { t, locale } = useLocale()
  const visibleActions = actions.filter((action) => !action.hidden)
  if (visibleActions.length === 0) {
    return null
  }

  return (
    <div
      data-row-click-ignore
      className="flex items-center justify-end"
      onClick={(e) => {
        e.stopPropagation()
      }}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground hover:text-foreground"
            aria-label={t("actions.actions")}
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44">
          {visibleActions.map((action, idx) => {
            const Icon = action.icon
            return (
              <Fragment key={action.id}>
                {action.separatorBefore && idx > 0 && <DropdownMenuSeparator />}
                <DropdownMenuItem
                  variant={action.variant}
                  disabled={action.disabled}
                  onSelect={() => {
                    action.onClick(item)
                  }}
                >
                  {Icon && <Icon className="size-4" />}
                  <span>{translateUiLabel(action.label, locale)}</span>
                </DropdownMenuItem>
              </Fragment>
            )
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
