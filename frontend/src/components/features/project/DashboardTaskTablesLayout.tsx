import { type IDataTableColumn } from "@/components/common"
import { useLocale } from "@/hooks/use-locale"
import type { ITask } from "@/types/task.types"

import React, { useState } from "react"

import { DashboardTaskTable } from "./DashboardTaskTable"

export interface IDashboardTaskTablesLayoutProps {
  taskColumns: IDataTableColumn<ITask>[]
  assignedTasks: ITask[]
  assignedTotal: number
  assignedTotalPages: number
  assignedPage: number
  assignedLimit: number
  isLoadingAssigned: boolean
  onAssignedPageChange: (page: number) => void
  onAssignedLimitChange: (limit: number) => void
  reportedTasks: ITask[]
  reportedTotal: number
  reportedTotalPages: number
  reportedPage: number
  reportedLimit: number
  isLoadingReported: boolean
  onReportedPageChange: (page: number) => void
  onReportedLimitChange: (limit: number) => void
  onRowContextMenu: (e: React.MouseEvent, task: ITask) => void
  activeContextMenuTaskId?: string | null
  density?: "normal" | "compact"
  className?: string
}

type TaskTableTab = "assigned" | "reported"

/**
 * Presenter component displaying assigned and reported task queues inside a single
 * full-width tabbed `DashboardTaskTable` (native `DataTablePage` tabs pattern) so every
 * column stays readable without cramped side-by-side truncation.
 */
export const DashboardTaskTablesLayout: React.FC<IDashboardTaskTablesLayoutProps> = ({
  taskColumns,
  assignedTasks,
  assignedTotal,
  assignedTotalPages,
  assignedPage,
  assignedLimit,
  isLoadingAssigned,
  onAssignedPageChange,
  onAssignedLimitChange,
  reportedTasks,
  reportedTotal,
  reportedTotalPages,
  reportedPage,
  reportedLimit,
  isLoadingReported,
  onReportedPageChange,
  onReportedLimitChange,
  onRowContextMenu,
  activeContextMenuTaskId,
  density,
  className,
}) => {
  const { t } = useLocale()
  const [activeTab, setActiveTab] = useState<TaskTableTab>("assigned")
  const isAssignedTab = activeTab === "assigned"

  const stripCountSuffix = (label: string) => label.replace(/\s*\(\d+\)\s*$/, "")

  return (
    <DashboardTaskTable
      className={className}
      density={density}
      title={t("common:overview.myTasksTitle")}
      description={
        isAssignedTab
          ? t("project:coreDashboard.dashboard.assignedDescription")
          : t("project:coreDashboard.dashboard.reportedDescription")
      }
      cardIconClassName={isAssignedTab ? undefined : "bg-indigo-500/10 text-indigo-500"}
      tabs={{
        activeTab,
        onTabChange: (id) => {
          setActiveTab(id as TaskTableTab)
        },
        items: [
          {
            id: "assigned",
            label: stripCountSuffix(
              t("project:coreDashboard.dashboard.assignedTitle", { count: assignedTotal }),
            ),
            count: assignedTotal,
          },
          {
            id: "reported",
            label: stripCountSuffix(
              t("project:coreDashboard.dashboard.reportedTitle", { count: reportedTotal }),
            ),
            count: reportedTotal,
          },
        ],
      }}
      columns={taskColumns}
      data={isAssignedTab ? assignedTasks : reportedTasks}
      isLoading={isAssignedTab ? isLoadingAssigned : isLoadingReported}
      totalItems={isAssignedTab ? assignedTotal : reportedTotal}
      totalPages={isAssignedTab ? assignedTotalPages : reportedTotalPages}
      currentPage={isAssignedTab ? assignedPage : reportedPage}
      itemsPerPage={isAssignedTab ? assignedLimit : reportedLimit}
      onPageChange={isAssignedTab ? onAssignedPageChange : onReportedPageChange}
      onItemsPerPageChange={isAssignedTab ? onAssignedLimitChange : onReportedLimitChange}
      onRowContextMenu={onRowContextMenu}
      activeContextMenuTaskId={activeContextMenuTaskId}
      emptyTitle={t("project:coreDashboard.dashboard.emptyTasksTitle")}
      emptyDescription={
        isAssignedTab
          ? t("project:coreDashboard.dashboard.emptyAssignedDescription")
          : t("project:coreDashboard.dashboard.emptyReportedDescription")
      }
    />
  )
}
