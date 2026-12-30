import { TASK_STATUS } from "@/config/entities/project.config"
import { useLocale } from "@/hooks/use-locale"
import type { IHoveredTaskState } from "@/types/gantt.types"

import { format } from "date-fns"

function getStatusLabelKey(status: string) {
  switch (status.toLowerCase()) {
    case "todo":
      return "project:ganttIssues.status.todo" as const
    case "in_progress":
      return "project:ganttIssues.status.inProgress" as const
    case "in_review":
      return "project:ganttIssues.status.inReview" as const
    case "done":
      return "project:ganttIssues.status.done" as const
    case "cancelled":
      return "project:ganttIssues.status.cancelled" as const
    case "reopened":
      return "project:ganttIssues.status.reopened" as const
    default:
      return null
  }
}

interface IGanttTaskHoverTooltipProps {
  hoveredTask: IHoveredTaskState | null
}

/** Hover tooltip displaying task progress, dates, and assignees over Gantt bars. */
export function GanttTaskHoverTooltip({ hoveredTask }: IGanttTaskHoverTooltipProps) {
  const { t } = useLocale()
  const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 1200
  const leftPos = hoveredTask ? Math.min(Math.max(hoveredTask.x, 160), viewportWidth - 160) : 0
  const isTopClose = hoveredTask ? hoveredTask.y < 140 : false
  const statusKey = hoveredTask ? getStatusLabelKey(hoveredTask.task.status) : null
  const localizedStatus = hoveredTask
    ? hoveredTask.task.status === TASK_STATUS.DONE && hoveredTask.isCompletedEarly
      ? t("project:ganttIssues.gantt.tooltip.completedEarly")
      : statusKey
        ? t(statusKey)
        : hoveredTask.task.status
    : ""

  return !hoveredTask ? null : (
    <div
      className="fixed pointer-events-none z-50 rounded-xl bg-foreground text-background p-3 shadow-2xl max-w-75 text-xs space-y-1 select-none border border-border/20 backdrop-blur-sm"
      style={{
        left: `${leftPos}px`,
        top: isTopClose ? `${hoveredTask.y + 16}px` : `${hoveredTask.y - 12}px`,
        transform: isTopClose ? "translate(-50%, 0)" : "translate(-50%, -100%)",
      }}
    >
      <p className="font-bold leading-snug">{hoveredTask.task.title}</p>
      <p className="text-background/80 font-medium text-[10px]">
        {t("project:ganttIssues.gantt.tooltip.schedule", {
          start: hoveredTask.task.startDate
            ? format(new Date(hoveredTask.task.startDate), "dd/MM/yyyy")
            : "?",
          end: hoveredTask.task.dueDate
            ? format(new Date(hoveredTask.task.dueDate), "dd/MM/yyyy")
            : "?",
        })}
      </p>
      <p className="font-medium text-[10px]">
        {t("project:ganttIssues.gantt.tooltip.progress", {
          progress: hoveredTask.task.progress,
          status: localizedStatus,
        })}
      </p>
      {hoveredTask.task.status === TASK_STATUS.DONE &&
        hoveredTask.isCompletedEarly &&
        hoveredTask.task.completedAt && (
          <p className="text-emerald-400 font-semibold text-[10px]">
            {t("project:ganttIssues.gantt.tooltip.completedAt", {
              date: format(new Date(hoveredTask.task.completedAt), "dd/MM/yyyy"),
            })}
          </p>
        )}
      {hoveredTask.isOverdue && (
        <p className="text-rose-400 font-bold text-[10px]">
          {t("project:ganttIssues.gantt.tooltip.overdueWarning")}
        </p>
      )}
    </div>
  )
}
