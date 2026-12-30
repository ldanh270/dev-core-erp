import { EmptyState } from "@/components/common/EmptyState"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import { translateUiLabel } from "@/i18n/translate-ui-label"

import type { ReactNode } from "react"

import { Inbox, type LucideIcon, RotateCcw } from "lucide-react"

/** Props accepted by `DataTableEmptyState`. */
export interface IDataTableEmptyStateProps {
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
export function DataTableEmptyState({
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
