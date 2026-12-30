import { StatusPill } from "@/components/common"
import {
  TASK_STATUS,
  getTaskPriorityVariant,
  getTaskTrackerVariant,
} from "@/config/entities/project.config"
import { i18n } from "@/i18n"
import type { ITask } from "@/types/task.types"
import { formatDate, formatShortId } from "@/utils/formatters"

import React from "react"

import { Link } from "react-router-dom"

/**
 * Default table column configurations and cell renderers for project issues.
 */
export const ALL_FILTER_VALUE = "all"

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
  cellClassName?: string
  align?: "left" | "center" | "right"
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
    cellClassName: "font-mono text-xs font-semibold text-muted-foreground whitespace-nowrap",
    render: (task: ITask) => formatShortId(task.id),
  },
  tracker: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.tracker")
    },
    className: "w-24 font-semibold text-xs",
    render: (task: ITask) => (
      <StatusPill
        label={formatTracker(task.tracker)}
        variant={getTaskTrackerVariant(task.tracker)}
      />
    ),
  },
  title: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.title")
    },
    className: "font-semibold text-xs min-w-[200px]",
    cellClassName: "max-w-62.5 truncate font-medium",
    render: (task: ITask) => (
      <Link
        to={`/project/task/${task.id}`}
        className="text-primary hover:underline flex items-center gap-1 truncate"
      >
        {task.title}
      </Link>
    ),
  },
  assignee: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.assignee")
    },
    className: "w-28 font-semibold text-xs",
    cellClassName: "text-xs whitespace-nowrap",
    render: (task: ITask) =>
      task.assignee ? (
        <span className="font-semibold text-foreground">{task.assignee.fullName}</span>
      ) : (
        <span className="text-muted-foreground italic">
          {i18n.t("project:ganttIssues.common.notSpecified")}
        </span>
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
        : task.status === TASK_STATUS.DONE || task.status === TASK_STATUS.CANCELLED
      const variant = isCompleted
        ? "success"
        : customStatus?.name.toLowerCase().includes("progress")
          ? "warning"
          : "info"
      return <StatusPill label={label} variant={variant} />
    },
  },
  priority: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.priority")
    },
    className: "w-24 font-semibold text-xs",
    render: (task: ITask) => (
      <StatusPill
        label={formatPriority(task.priority)}
        variant={getTaskPriorityVariant(task.priority)}
      />
    ),
  },
  progress: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.progress")
    },
    className: "w-16 text-right font-semibold text-xs",
    cellClassName: "font-bold text-xs tabular-nums",
    align: "right",
    render: (task: ITask) => `${task.progress}%`,
  },
  author: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.author")
    },
    className: "w-28 font-semibold text-xs",
    cellClassName: "text-xs text-foreground font-semibold whitespace-nowrap",
    render: (task: ITask) =>
      task.createdBy ? task.createdBy.fullName : i18n.t("project:ganttIssues.common.unknown"),
  },
  startDate: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.startDate")
    },
    className: "w-24 font-semibold text-xs",
    cellClassName: "text-xs text-muted-foreground font-mono whitespace-nowrap",
    render: (task: ITask) => (task.startDate ? formatDate(task.startDate) : "-"),
  },
  dueDate: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.dueDate")
    },
    className: "w-24 font-semibold text-xs",
    cellClassName: "text-xs text-muted-foreground font-mono whitespace-nowrap",
    render: (task: ITask) => (task.dueDate ? formatDate(task.dueDate) : "-"),
  },
  estimatedTime: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.estimatedTime")
    },
    className: "w-24 font-semibold text-xs text-right",
    cellClassName: "text-xs font-mono font-semibold whitespace-nowrap",
    align: "right",
    render: (task: ITask) => (task.estimatedTime ? `${task.estimatedTime}h` : "-"),
  },
  updatedAt: {
    get label(): string {
      return i18n.t("project:ganttIssues.issues.columns.updatedAt")
    },
    className: "w-28 font-semibold text-xs",
    cellClassName: "text-xs text-muted-foreground font-mono whitespace-nowrap",
    render: (task: ITask) => (task.updatedAt ? formatDate(task.updatedAt) : "-"),
  },
}
