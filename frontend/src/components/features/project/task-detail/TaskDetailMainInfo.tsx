import { PageCard, SafeHtml, StatusPill } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { TASK_STATUS } from "@/config/entities/project.config"
import { useLocale } from "@/hooks/use-locale"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"
import type { IProjectTaskStatus } from "@/types/project-task-status.types"
import type { ITask } from "@/types/task.types"

import { Calendar, Clock, User } from "lucide-react"

function getStatusLabelKey(status: string) {
  switch (status) {
    case TASK_STATUS.TODO:
      return "project:tasksKanban.status.todo" as const
    case TASK_STATUS.IN_PROGRESS:
      return "project:tasksKanban.status.inProgress" as const
    case TASK_STATUS.IN_REVIEW:
      return "project:tasksKanban.status.inReview" as const
    case TASK_STATUS.DONE:
      return "project:tasksKanban.status.done" as const
    case TASK_STATUS.CANCELLED:
      return "project:tasksKanban.status.cancelled" as const
    case TASK_STATUS.REOPENED:
      return "project:tasksKanban.status.reopened" as const
    default:
      return null
  }
}

function getPriorityLabelKey(priority: string) {
  switch (priority.toLowerCase()) {
    case "low":
      return "project:tasksKanban.priority.low" as const
    case "medium":
      return "project:tasksKanban.priority.medium" as const
    case "high":
      return "project:tasksKanban.priority.high" as const
    case "urgent":
      return "project:tasksKanban.priority.urgent" as const
    default:
      return null
  }
}

function getPriorityColor(priority: string) {
  if (priority === "urgent") return "bg-destructive/10 text-destructive border-destructive/20"
  if (priority === "high")
    return "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-500"
  if (priority === "medium")
    return "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:text-blue-400"
  return "bg-secondary text-secondary-foreground"
}

interface ITaskDetailMainInfoProps {
  task: ITask
  statuses: IProjectTaskStatus[]
}

/** Detailed metadata and attribute inspector for a selected task. */
export function TaskDetailMainInfo({ task, statuses }: ITaskDetailMainInfoProps) {
  const { t, locale } = useLocale()
  const dateLocale = locale === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"

  const statusKey = getStatusLabelKey(task.status)
  const priorityKey = getPriorityLabelKey(task.priority)
  const customStatus = statuses.find((s) => s.id === task.statusId)
  const statusLabel = customStatus ? customStatus.name : statusKey ? t(statusKey) : task.status
  const priorityLabel = priorityKey ? t(priorityKey) : task.priority
  const isCompleted = customStatus
    ? customStatus.isCompleted
    : task.status === TASK_STATUS.DONE || task.status === TASK_STATUS.CANCELLED
  const statusVariant = isCompleted
    ? "success"
    : customStatus?.name.toLowerCase().includes("progress")
      ? "warning"
      : "info"

  return (
    <div className="space-y-6">
      <PageCard className="p-6">
        <h3 className="mb-4 border-b border-border pb-2 text-base font-bold text-foreground">
          {t("project:tasksKanban.taskDetailMainInfo.infoTitle")}
        </h3>

        <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
          <div className="flex justify-between border-b border-border/40 pb-2">
            <span className="font-medium text-muted-foreground">
              {t("project:tasksKanban.taskDetailMainInfo.statusLabel")}
            </span>
            <StatusPill label={statusLabel} variant={statusVariant} />
          </div>

          <div className="flex justify-between border-b border-border/40 pb-2">
            <span className="font-medium text-muted-foreground">
              {t("project:tasksKanban.taskDetailMainInfo.priorityLabel")}
            </span>
            <Badge
              variant="outline"
              className={`rounded-full text-[10px] ${getPriorityColor(task.priority)}`}
            >
              {priorityLabel}
            </Badge>
          </div>

          <div className="flex justify-between border-b border-border/40 pb-2">
            <span className="font-medium text-muted-foreground">
              {t("project:tasksKanban.taskDetailMainInfo.assigneeLabel")}
            </span>
            {task.assignee ? (
              <span className="flex items-center gap-1 font-semibold text-foreground">
                <User className="size-3.5 text-muted-foreground" />
                {task.assignee.fullName}
              </span>
            ) : (
              <span className="italic text-muted-foreground">
                {t("project:tasksKanban.taskDetailMainInfo.notAssigned")}
              </span>
            )}
          </div>

          <div className="flex justify-between border-b border-border/40 pb-2">
            <span className="font-medium text-muted-foreground">
              {t("project:tasksKanban.taskDetailMainInfo.reporterLabel")}
            </span>
            <span className="flex items-center gap-1 font-semibold text-foreground">
              <User className="size-3.5 text-muted-foreground" />
              {task.createdBy?.fullName || "N/A"}
            </span>
          </div>

          <div className="flex justify-between border-b border-border/40 pb-2">
            <span className="font-medium text-muted-foreground">
              {t("project:tasksKanban.taskDetailMainInfo.startDateLabel")}
            </span>
            <span className="flex items-center gap-1 font-mono text-xs font-semibold text-foreground">
              <Calendar className="size-3.5 text-muted-foreground" />
              {task.startDate ? new Date(task.startDate).toLocaleDateString(dateLocale) : "-"}
            </span>
          </div>

          <div className="flex justify-between border-b border-border/40 pb-2">
            <span className="font-medium text-muted-foreground">
              {t("project:tasksKanban.taskDetailMainInfo.dueDateLabel")}
            </span>
            <span className="flex items-center gap-1 font-mono text-xs font-semibold text-foreground">
              <Calendar className="size-3.5 text-muted-foreground" />
              {task.dueDate ? new Date(task.dueDate).toLocaleDateString(dateLocale) : "-"}
            </span>
          </div>

          <div className="flex justify-between border-b border-border/40 pb-2">
            <span className="font-medium text-muted-foreground">
              {t("project:tasksKanban.taskDetailMainInfo.estimateLabel")}
            </span>
            <span className="flex items-center gap-1 font-semibold text-foreground">
              <Clock className="size-3.5 text-muted-foreground" />
              {task.estimatedTime
                ? t("project:tasksKanban.taskDetailMainInfo.hoursValue", {
                    hours: task.estimatedTime,
                  })
                : "-"}
            </span>
          </div>

          <div className="flex justify-between border-b border-border/40 pb-2">
            <span className="font-medium text-muted-foreground">
              {t("project:tasksKanban.taskDetailMainInfo.progressLabel")}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold">{task.progress}%</span>
              <div className="h-2 w-16 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${task.progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </PageCard>

      {/* Description & Results Section */}
      <PageCard className="p-6">
        <h3 className="mb-3 border-b border-border pb-2 text-base font-bold text-foreground">
          {t("project:tasksKanban.taskDetailMainInfo.descriptionTitle")}
        </h3>
        {task.description ? (
          <SafeHtml
            content={task.description}
            className="prose prose-sm dark:prose-invert max-w-none text-sm leading-relaxed text-foreground"
          />
        ) : (
          <p className="text-xs italic text-muted-foreground">
            {t("project:tasksKanban.taskDetailMainInfo.emptyDescription")}
          </p>
        )}
      </PageCard>

      {task.resultNotes && (
        <PageCard className="p-6">
          <h3 className="mb-3 flex items-center gap-2 border-b border-border pb-2 text-base font-bold text-foreground">
            <span className="h-2 w-2 rounded-full bg-success" />
            {t("project:tasksKanban.taskDetailMainInfo.resultsTitle")}
          </h3>
          <div className="space-y-4">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-muted-foreground">
                {t("project:tasksKanban.taskDetailMainInfo.resultNotesLabel")}
              </span>
              <SafeHtml
                content={task.resultNotes}
                className="prose prose-sm dark:prose-invert max-w-none rounded-lg border border-border/40 bg-muted/30 p-3 text-sm leading-relaxed text-foreground"
              />
            </div>
          </div>
        </PageCard>
      )}
    </div>
  )
}
