import type { IDataTableColumn } from "@/components/common"
import { StatusPill } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { TABLE_COL_WIDTH, getTableColWidthPx } from "@/config/table-columns.config"
import { TYPOGRAPHY } from "@/config/typography.config"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { ITask } from "@/types/task.types"

import { useMemo } from "react"

import { ExternalLink, MoreHorizontal } from "lucide-react"
import { Link } from "react-router-dom"

export interface IUseTaskTableColumnsOptions {
  onOpenActionMenu: (task: ITask, rect: DOMRect) => void
}

/**
 * Generates table column definitions for the task dashboard and task lists.
 */
export function useTaskTableColumns({ onOpenActionMenu }: IUseTaskTableColumnsOptions) {
  const { t } = useLocale()

  return useMemo<IDataTableColumn<ITask>[]>(
    () => [
      {
        id: "id",
        header: t("project:tasksKanban.tableColumns.id"),
        width: getTableColWidthPx("INDEX"),
        cell: (task) => <span className={TYPOGRAPHY.CELL_CODE}>#{task.id.substring(0, 5)}</span>,
      },
      {
        id: "project",
        header: t("project:tasksKanban.tableColumns.project"),
        width: getTableColWidthPx("DATE"),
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
        width: "90px",
        cell: (task) => {
          let trackerColor = "bg-secondary text-secondary-foreground"
          if (task.tracker === "bug") {
            trackerColor = "bg-destructive/10 text-destructive border-destructive/20"
          } else if (task.tracker === "feature") {
            trackerColor =
              "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400"
          } else if (task.tracker === "support") {
            trackerColor = "bg-sky-500/10 text-sky-600 border-sky-500/20 dark:text-sky-400"
          }

          return (
            <Badge
              variant="outline"
              className={cn(
                "rounded-full px-2 py-0.5 text-xs font-semibold uppercase",
                trackerColor,
              )}
            >
              {task.tracker}
            </Badge>
          )
        },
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
              task.status === "TODO"
                ? t("project:tasksKanban.status.todo")
                : task.status === "REOPENED"
                  ? t("project:tasksKanban.status.reopened")
                  : task.status === "IN_PROGRESS"
                    ? t("project:tasksKanban.status.inProgress")
                    : task.status === "IN_REVIEW"
                      ? t("project:tasksKanban.status.inReview")
                      : task.status === "DONE"
                        ? t("project:tasksKanban.status.done")
                        : t("project:tasksKanban.status.cancelled")
            }
            variant={
              task.status === "DONE"
                ? "success"
                : task.status === "IN_PROGRESS"
                  ? "warning"
                  : task.status === "REOPENED" || task.status === "IN_REVIEW"
                    ? "info"
                    : task.status === "CANCELLED"
                      ? "danger"
                      : "neutral"
            }
          />
        ),
      },
      {
        id: "priority",
        header: t("project:tasksKanban.tableColumns.priority"),
        width: `${TABLE_COL_WIDTH.ACTIONS}px`,
        cell: (task) => {
          let priorityColor = "bg-secondary text-secondary-foreground"
          if (task.priority === "URGENT") {
            priorityColor = "bg-destructive/10 text-destructive border-destructive/20"
          } else if (task.priority === "HIGH") {
            priorityColor = "bg-warning/10 text-warning border-warning/20"
          } else if (task.priority === "MEDIUM") {
            priorityColor = "bg-info/10 text-info border-info/20"
          }

          return (
            <Badge
              variant="outline"
              className={cn("rounded-full text-xs font-semibold px-2 py-0.5", priorityColor)}
            >
              {task.priority === "URGENT"
                ? t("project:tasksKanban.priority.urgent")
                : task.priority === "HIGH"
                  ? t("project:tasksKanban.priority.high")
                  : task.priority === "MEDIUM"
                    ? t("project:tasksKanban.priority.medium")
                    : t("project:tasksKanban.priority.low")}
            </Badge>
          )
        },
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
