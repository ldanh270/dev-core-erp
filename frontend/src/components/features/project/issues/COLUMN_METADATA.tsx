import { StatusPill } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { TableCell } from "@/components/ui/table"
import { getCurrentLocale, i18n } from "@/i18n"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { ITask } from "@/types/task.types"

import React from "react"

import { Link } from "react-router-dom"

/**
 * Default table column configurations and cell renderers for project issues.
 */
export const ALL_FILTER_VALUE = "all"

function getDateLocale(): string {
  return getCurrentLocale() === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"
}

/**
 * Returns localized label for task status codes in issue columns.
 */
export const formatStatus = (status: string): string => {
  switch (status.toLowerCase()) {
    case "todo":
      return i18n.t("project:ganttIssues.status.todo")
    case "in_progress":
      return i18n.t("project:ganttIssues.status.inProgress")
    case "in_review":
      return i18n.t("project:ganttIssues.status.inReview")
    case "done":
      return i18n.t("project:ganttIssues.status.done")
    case "cancelled":
      return i18n.t("project:ganttIssues.status.cancelled")
    case "reopened":
      return i18n.t("project:ganttIssues.status.reopened")
    default:
      return status
  }
}

/**
 * Returns localized label for task tracker codes in issue columns and filters.
 */
export const formatTracker = (tracker: string): string => {
  switch (tracker.toLowerCase()) {
    case "feature":
      return i18n.t("project:ganttIssues.trackers.feature")
    case "bug":
      return i18n.t("project:ganttIssues.trackers.bug")
    case "support":
      return i18n.t("project:ganttIssues.trackers.support")
    case "task":
      return i18n.t("project:ganttIssues.trackers.task")
    case "meeting":
      return i18n.t("project:ganttIssues.trackers.meeting")
    case "test":
      return i18n.t("project:ganttIssues.trackers.test")
    case "subtask":
      return i18n.t("project:ganttIssues.trackers.subtask")
    case "management":
      return i18n.t("project:ganttIssues.trackers.management")
    default:
      return tracker
  }
}

/**
 * Returns localized label for task priority codes in issue columns and filters.
 */
export const formatPriority = (priority: string): string => {
  switch (priority.toLowerCase()) {
    case "low":
      return i18n.t("project:ganttIssues.priority.low")
    case "medium":
      return i18n.t("project:ganttIssues.priority.medium")
    case "high":
      return i18n.t("project:ganttIssues.priority.high")
    case "urgent":
      return i18n.t("project:ganttIssues.priority.urgent")
    default:
      return priority
  }
}

export const AVAILABLE_COLUMNS = [
  {
    key: "id",
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.id")
    },
  },
  {
    key: "tracker",
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.tracker")
    },
  },
  {
    key: "title",
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.title")
    },
  },
  {
    key: "assignee",
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.assignee")
    },
  },
  {
    key: "status",
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.status")
    },
  },
  {
    key: "priority",
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.priority")
    },
  },
  {
    key: "progress",
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.progress")
    },
  },
  {
    key: "author",
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.author")
    },
  },
  {
    key: "startDate",
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.startDate")
    },
  },
  {
    key: "dueDate",
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.dueDate")
    },
  },
  {
    key: "estimatedTime",
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.estimatedTime")
    },
  },
  {
    key: "updatedAt",
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.updatedAt")
    },
  },
]

export interface IColumnDefinition {
  readonly label: string
  className: string
  render: (
    task: ITask,
    statuses?: { id: string; name: string; isCompleted: boolean }[],
  ) => React.ReactNode
}

export const COLUMN_METADATA: Record<string, IColumnDefinition> = {
  id: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.id")
    },
    className: "w-16 font-semibold text-xs",
    render: (task: ITask) => (
      <TableCell className="font-mono text-[10px] font-semibold text-muted-foreground">
        #{task.id.substring(0, 5)}
      </TableCell>
    ),
  },
  tracker: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.tracker")
    },
    className: "w-24 font-semibold text-xs",
    render: (task: ITask) => {
      let trackerColor = "bg-secondary text-secondary-foreground border-border"
      if (task.tracker === "bug") {
        trackerColor = "bg-destructive/10 text-destructive border-destructive/20"
      } else if (task.tracker === "feature") {
        trackerColor =
          "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400"
      } else if (task.tracker === "support") {
        trackerColor = "bg-sky-500/10 text-sky-600 border-sky-500/20 dark:text-sky-400"
      }
      return (
        <TableCell>
          <Badge
            variant="outline"
            className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${trackerColor}`}
          >
            {formatTracker(task.tracker)}
          </Badge>
        </TableCell>
      )
    },
  },
  title: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.title")
    },
    className: "font-semibold text-xs min-w-[200px]",
    render: (task: ITask) => (
      <TableCell className="max-w-[250px] truncate font-medium">
        <Link
          to={`/project/task/${task.id}`}
          className="text-primary hover:underline flex items-center gap-1"
        >
          {task.title}
        </Link>
      </TableCell>
    ),
  },
  assignee: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.assignee")
    },
    className: "w-28 font-semibold text-xs",
    render: (task: ITask) => (
      <TableCell className="text-xs">
        {task.assignee ? (
          <span className="font-semibold text-foreground">{task.assignee.fullName}</span>
        ) : (
          <span className="text-muted-foreground italic">
            {i18n.t("project:ganttIssues.common.notSpecified")}
          </span>
        )}
      </TableCell>
    ),
  },
  status: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.status")
    },
    className: "w-28 font-semibold text-xs",
    render: (task: ITask, statuses = []) => {
      const customStatus = statuses.find((s) => s.id === task.statusId)
      const label = customStatus ? customStatus.name : formatStatus(task.status)
      const isCompleted = customStatus
        ? customStatus.isCompleted
        : task.status === "DONE" || task.status === "CANCELLED"
      const variant = isCompleted
        ? "success"
        : customStatus?.name.toLowerCase().includes("progress")
          ? "warning"
          : "info"
      return (
        <TableCell>
          <StatusPill label={label} variant={variant} />
        </TableCell>
      )
    },
  },
  priority: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.priority")
    },
    className: "w-24 font-semibold text-xs",
    render: (task: ITask) => {
      let priorityColor = "bg-secondary text-secondary-foreground"
      if (task.priority === "URGENT") {
        priorityColor = "bg-destructive/10 text-destructive border-destructive/20"
      } else if (task.priority === "HIGH") {
        priorityColor = "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-500"
      } else if (task.priority === "MEDIUM") {
        priorityColor = "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:text-blue-400"
      }
      return (
        <TableCell>
          <Badge variant="outline" className={`rounded-full text-[9px] ${priorityColor}`}>
            {formatPriority(task.priority)}
          </Badge>
        </TableCell>
      )
    },
  },
  progress: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.progress")
    },
    className: "w-16 text-right font-semibold text-xs",
    render: (task: ITask) => (
      <TableCell className="text-right font-bold text-xs">{task.progress}%</TableCell>
    ),
  },
  author: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.author")
    },
    className: "w-28 font-semibold text-xs",
    render: (task: ITask) => (
      <TableCell className="text-xs text-foreground font-semibold">
        {task.createdBy ? task.createdBy.fullName : i18n.t("project:ganttIssues.common.unknown")}
      </TableCell>
    ),
  },
  startDate: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.startDate")
    },
    className: "w-24 font-semibold text-xs",
    render: (task: ITask) => (
      <TableCell className="text-xs text-muted-foreground font-mono">
        {task.startDate ? new Date(task.startDate).toLocaleDateString(getDateLocale()) : "-"}
      </TableCell>
    ),
  },
  dueDate: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.dueDate")
    },
    className: "w-24 font-semibold text-xs",
    render: (task: ITask) => (
      <TableCell className="text-xs text-muted-foreground font-mono">
        {task.dueDate ? new Date(task.dueDate).toLocaleDateString(getDateLocale()) : "-"}
      </TableCell>
    ),
  },
  estimatedTime: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.estimatedTime")
    },
    className: "w-24 font-semibold text-xs text-right",
    render: (task: ITask) => (
      <TableCell className="text-xs text-right font-mono font-semibold">
        {task.estimatedTime ? `${task.estimatedTime}h` : "-"}
      </TableCell>
    ),
  },
  updatedAt: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.updatedAt")
    },
    className: "w-28 font-semibold text-xs",
    render: (task: ITask) => (
      <TableCell className="text-xs text-muted-foreground font-mono">
        {task.updatedAt ? new Date(task.updatedAt).toLocaleDateString(getDateLocale()) : "-"}
      </TableCell>
    ),
  },
}
