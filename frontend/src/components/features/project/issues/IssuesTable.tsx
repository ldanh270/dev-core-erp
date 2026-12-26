import {
  DataTablePage,
  type IDataTableColumn,
  type IDataTablePaginationConfig,
} from "@/components/common"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/hooks/use-locale"
import type { ITask } from "@/types/task.types"

import { useMemo } from "react"

import { AlertCircle, MoreVertical } from "lucide-react"

import { COLUMN_METADATA } from "./COLUMN_METADATA"

const columnMetadataMap = new Map(Object.entries(COLUMN_METADATA))

interface IIssuesTableProps {
  isLoadingTasks: boolean
  isFetchingTasks?: boolean
  tasks: ITask[]
  displayColumns: string[]
  statuses: { id: string; name: string; isCompleted: boolean }[]
  onOpenContextMenu: (task: ITask, clientX: number, clientY: number) => void
  pagination?: IDataTablePaginationConfig
}

/** Table presentation component rendering project issues using the shared DataTablePage primitive. */
export function IssuesTable({
  isLoadingTasks,
  isFetchingTasks = false,
  tasks,
  displayColumns,
  statuses,
  onOpenContextMenu,
  pagination,
}: IIssuesTableProps) {
  const { t } = useLocale()

  const columns = useMemo<IDataTableColumn<ITask>[]>(() => {
    const dynamicColumns: IDataTableColumn<ITask>[] = []

    for (const colKey of displayColumns) {
      const col = columnMetadataMap.get(colKey)
      if (!col) continue

      dynamicColumns.push({
        id: colKey,
        header: col.label,
        headerClassName: col.className,
        className: col.cellClassName,
        align: col.align,
        cell: (task) => (colKey === "status" ? col.render(task, statuses) : col.render(task)),
      })
    }

    dynamicColumns.push({
      id: "actions",
      header: "",
      width: "48px",
      align: "right",
      cell: (task) => (
        <Button
          variant="ghost"
          size="icon-xs"
          className="rounded-full cursor-pointer"
          onClick={(e) => {
            e.stopPropagation()
            const rect = e.currentTarget.getBoundingClientRect()
            onOpenContextMenu(task, rect.left, rect.bottom)
          }}
        >
          <MoreVertical className="size-3.5" />
        </Button>
      ),
    })

    return dynamicColumns
  }, [displayColumns, statuses, onOpenContextMenu])

  return (
    <DataTablePage<ITask>
      variant="card"
      density="compact"
      title=""
      className="max-h-[calc(100vh-260px)]"
      columns={columns}
      data={tasks}
      isLoading={isLoadingTasks}
      isFetching={isFetchingTasks}
      keyExtractor={(task) => task.id}
      rowClassName={() => "cursor-pointer"}
      onRowContextMenu={(e, task) => {
        e.preventDefault()
        onOpenContextMenu(task, e.clientX, e.clientY)
      }}
      emptyState={{
        icon: AlertCircle,
        title: t("project:ganttIssues.issues.table.emptyTitle"),
        description: t("project:ganttIssues.issues.table.emptyDescription"),
      }}
      pagination={pagination}
    />
  )
}
