import {
  DataTablePage,
  type IDataTableColumn,
  type IDataTablePageProps,
} from "@/components/common"
import type { ITask } from "@/types/task.types"

import { ClipboardList, Inbox } from "lucide-react"

export interface IDashboardTaskTableProps {
  title: string
  description: string
  cardIconClassName?: string
  className?: string
  density?: "normal" | "compact"
  tabs?: IDataTablePageProps<ITask>["tabs"]
  columns: IDataTableColumn<ITask>[]
  data: ITask[]
  isLoading: boolean
  totalItems: number
  totalPages: number
  currentPage: number
  itemsPerPage: number
  onPageChange: (page: number) => void
  onItemsPerPageChange: (limit: number) => void
  onRowContextMenu: (e: React.MouseEvent, task: ITask) => void
  activeContextMenuTaskId?: string | null
  emptyTitle: string
  emptyDescription: string
}

/** Paginated task list table for the Project Dashboard view. */
export function DashboardTaskTable({
  title,
  description,
  cardIconClassName,
  className,
  density,
  tabs,
  columns,
  data,
  isLoading,
  totalItems,
  totalPages,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  onRowContextMenu,
  activeContextMenuTaskId,
  emptyTitle,
  emptyDescription,
}: IDashboardTaskTableProps) {
  return (
    <DataTablePage<ITask>
      variant="card"
      className={className ?? "h-full"}
      density={density}
      cardIcon={ClipboardList}
      cardIconClassName={cardIconClassName}
      title={title}
      description={description}
      tabs={tabs}
      columns={columns}
      data={data}
      isLoading={isLoading}
      keyExtractor={(task) => task.id}
      onRowContextMenu={onRowContextMenu}
      rowClassName={(task) =>
        activeContextMenuTaskId === task.id ? "bg-primary/10 hover:bg-primary/15" : undefined
      }
      emptyState={{
        icon: Inbox,
        title: emptyTitle,
        description: emptyDescription,
      }}
      pagination={{
        currentPage,
        totalPages,
        totalItems,
        itemsPerPage,
        onPageChange,
        onItemsPerPageChange,
        pageSizeOptions: [10, 20, 50],
      }}
    />
  )
}
