import { DataTablePage, type IDataTableDetailDrawerConfig } from "@/components/common"
import {
  type ApplicationListHookState,
  useApplicationList,
} from "@/hooks/application/use-application-list"
import { useLocale } from "@/hooks/use-locale"
import type { IApplicationListItem } from "@/lib/api/application.api"

import type { ReactNode } from "react"

import type { LucideIcon } from "lucide-react"

import { ApplicationFilterControls } from "./ApplicationFilterControls"
import { useApplicationColumns } from "./application-list.columns"

/** Props for the application list table view. */
export interface IApplicationListProps {
  mode: "mine" | "manage" | "all"
  title: string
  description?: string
  primaryAction?: {
    label: string
    icon?: LucideIcon
    onClick: () => void
  }
  subHeader?: ReactNode
  extraContent?: ReactNode
  onRowClick: (app: IApplicationListItem) => void
  activeRowKey?: string | null
  detailDrawer?: IDataTableDetailDrawerConfig<IApplicationListItem>
  hookState: ApplicationListHookState
}

/**
 * Renders the paginated application table view.
 * UI only; transition state, status tabs, and filter handlers live in `useApplicationList`.
 *
 * @param props - View mode, page metadata, row click callback, and query hook state.
 */
export function ApplicationList({
  mode,
  title,
  description,
  primaryAction,
  subHeader,
  extraContent,
  onRowClick,
  activeRowKey,
  detailDrawer,
  hookState,
}: IApplicationListProps) {
  const { t } = useLocale()
  const {
    applications,
    isLoading,
    isFetching,
    statusFilter,
    typeFilter,
    keyword,
    page,
    pageSize,
    totalPages,
    total,
    statusTabs,
    handleResetFilters,
    handleTypeFilterChange,
    handleTabChange,
    handleTabHover,
    handleSearch,
    handleClearSearch,
    handlePageChange,
    handleItemsPerPageChange,
  } = useApplicationList(hookState)

  const columns = useApplicationColumns(mode)

  return (
    <DataTablePage<IApplicationListItem>
      title={title}
      description={description}
      primaryAction={primaryAction}
      subHeader={subHeader}
      variant="viewport"
      tabs={
        mode !== "manage"
          ? {
              items: statusTabs,
              activeTab: statusFilter,
              onTabChange: handleTabChange,
              onTabHover: handleTabHover,
            }
          : undefined
      }
      search={
        mode !== "manage"
          ? {
              placeholder: t("application:list.searchPlaceholder"),
              value: keyword,
              onSearch: handleSearch,
              onClear: handleClearSearch,
            }
          : undefined
      }
      filters={
        mode !== "manage" ? (
          <ApplicationFilterControls
            typeFilter={typeFilter}
            onTypeFilterChange={handleTypeFilterChange}
            onReset={handleResetFilters}
          />
        ) : undefined
      }
      columns={columns}
      data={applications}
      keyExtractor={(app) => app.id}
      isLoading={isLoading}
      isFetching={isFetching}
      onRowClick={onRowClick}
      activeRowKey={activeRowKey}
      detailDrawer={detailDrawer}
      emptyState={{
        title: t("application:list.emptyTitle"),
        description: t("application:list.emptyDescription"),
      }}
      pagination={{
        currentPage: page,
        totalPages,
        totalItems: total,
        itemsPerPage: pageSize,
        onPageChange: handlePageChange,
        onItemsPerPageChange: handleItemsPerPageChange,
        pageSizeOptions: [10, 20, 50],
      }}
      extraContent={extraContent}
    />
  )
}
