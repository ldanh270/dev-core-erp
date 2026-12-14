import { type IDataTableColumn, SplitLayout } from "@/components/common"
import type { ITask } from "@/types/task.types"

import React from "react"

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
}

/**
 * Presenter component that layouts the assigned and reported task tables in a standardized SplitLayout.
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
}) => {
  return (
    <SplitLayout
      left={
        <DashboardTaskTable
          title={`Công việc được giao cho tôi (${assignedTotal})`}
          description="Các nhiệm vụ bạn cần thực hiện"
          columns={taskColumns}
          data={assignedTasks}
          isLoading={isLoadingAssigned}
          totalItems={assignedTotal}
          totalPages={assignedTotalPages}
          currentPage={assignedPage}
          itemsPerPage={assignedLimit}
          onPageChange={onAssignedPageChange}
          onItemsPerPageChange={onAssignedLimitChange}
          onRowContextMenu={onRowContextMenu}
          activeContextMenuTaskId={activeContextMenuTaskId}
          emptyTitle="Không có công việc nào"
          emptyDescription="Không có công việc nào được giao cho bạn."
        />
      }
      right={
        <DashboardTaskTable
          title={`Công việc tôi đã tạo / báo cáo (${reportedTotal})`}
          description="Các nhiệm vụ do bạn báo cáo hoặc tạo ra"
          cardIconClassName="bg-indigo-500/10 text-indigo-500"
          columns={taskColumns}
          data={reportedTasks}
          isLoading={isLoadingReported}
          totalItems={reportedTotal}
          totalPages={reportedTotalPages}
          currentPage={reportedPage}
          itemsPerPage={reportedLimit}
          onPageChange={onReportedPageChange}
          onItemsPerPageChange={onReportedLimitChange}
          onRowContextMenu={onRowContextMenu}
          activeContextMenuTaskId={activeContextMenuTaskId}
          emptyTitle="Không có công việc nào"
          emptyDescription="Chưa có công việc nào do bạn tạo hoặc báo cáo."
        />
      }
    />
  )
}
