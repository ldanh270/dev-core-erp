import type { IDataTableColumn } from "@/components/common"
import { StatusPill } from "@/components/common"
import {
  TASK_STATUS,
  getTaskPriorityVariant,
  getTaskStatusVariant,
  getTaskTrackerVariant,
} from "@/config/entities/project.config"
import { TABLE_COL_WIDTH, getTableColWidthPx } from "@/config/table-columns.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { ITask } from "@/types/task.types"
import { formatShortId } from "@/utils/formatters"

import { useMemo } from "react"

import { ExternalLink, MoreHorizontal } from "lucide-react"
import { Link } from "react-router-dom"

export interface IUseTaskTableColumnsOptions {
  onOpenActionMenu: (task: ITask, rect: DOMRect) => void
}

/**
 * Generates table column definitions for the task dashboard and task lists.
 * Reuses shared `StatusPill`, `formatShortId`, and semantic variant helpers from `project.config`.
 */
export function useTaskTableColumns({ onOpenActionMenu }: IUseTaskTableColumnsOptions) {
  const { t } = useLocale()

  return useMemo<IDataTableColumn<ITask>[]>(
    () => [
      {
        id: "id",
        header: t("project:tasksKanban.tableColumns.id"),
        width: "92px",
        cell: (task) => <span className={TYPOGRAPHY.CELL_CODE}>{formatShortId(task.id)}</span>,
      },
      {
        id: "project",
        header: t("project:tasksKanban.tableColumns.project"),
        width: "200px",
        truncate: true,
        cell: (task) => (
          <span className={cn(TYPOGRAPHY.CELL_SECONDARY, "truncate")}>
            {task.project?.name || "N/A"}
          </span>
        ),
      },
      {
        id: "tracker",
        header: t("project:tasksKanban.tableColumns.tracker"),
        width: "100px",
        cell: (task) => (
          <StatusPill
            label={task.tracker.toUpperCase()}
            variant={getTaskTrackerVariant(task.tracker)}
          />
        ),
      },
      {
        id: "title",
        header: t("project:tasksKanban.tableColumns.title"),
        minWidth: `${TABLE_COL_WIDTH.SCHEDULE}px`,
        truncate: true,
        cell: (task) => (
          <Link
            to={`/project/task/${task.id}`}
            className={cn(
              TYPOGRAPHY.CELL_PRIMARY,
              "text-primary hover:underline inline-flex items-center gap-1 group truncate",
            )}
          >
            <span className="truncate">{task.title}</span>
            <ExternalLink className="size-3 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
        ),
      },
      {
        id: "status",
        header: t("project:tasksKanban.tableColumns.status"),
        width: getTableColWidthPx("PRIORITY"),
        cell: (task) => (
          <StatusPill
            label={
              task.status === TASK_STATUS.TODO
                ? t("project:tasksKanban.status.todo")
                : task.status === TASK_STATUS.REOPENED
                  ? t("project:tasksKanban.status.reopened")
                  : task.status === TASK_STATUS.IN_PROGRESS
                    ? t("project:tasksKanban.status.inProgress")
                    : task.status === TASK_STATUS.IN_REVIEW
                      ? t("project:tasksKanban.status.inReview")
                      : task.status === TASK_STATUS.DONE
                        ? t("project:tasksKanban.status.done")
                        : t("project:tasksKanban.status.cancelled")
            }
            variant={getTaskStatusVariant(task.status)}
          />
        ),
      },
      {
        id: "priority",
        header: t("project:tasksKanban.tableColumns.priority"),
        width: `${TABLE_COL_WIDTH.ACTIONS}px`,
        cell: (task) => (
          <StatusPill
            label={
              task.priority === "URGENT"
                ? t("project:tasksKanban.priority.urgent")
                : task.priority === "HIGH"
                  ? t("project:tasksKanban.priority.high")
                  : task.priority === "MEDIUM"
                    ? t("project:tasksKanban.priority.medium")
                    : t("project:tasksKanban.priority.low")
            }
            variant={getTaskPriorityVariant(task.priority)}
          />
        ),
      },
      {
        id: "progress",
        header: "%",
        align: "right",
        width: "50px",
        cell: (task) => (
          <span className={cn(TYPOGRAPHY.CELL_SECONDARY, "font-semibold")}>{task.progress}%</span>
        ),
      },
      {
        id: "actions",
        header: "",
        align: "right",
        width: "44px",
        cell: (task) => (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              const rect = e.currentTarget.getBoundingClientRect()
              onOpenActionMenu(task, rect)
            }}
            className="rounded-full p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
            aria-label={t("common:actions.actions")}
          >
            <MoreHorizontal className="size-4" />
          </button>
        ),
      },
    ],
    [onOpenActionMenu, t],
  )
}
