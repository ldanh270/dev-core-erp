import { EmptyState, PageCard, SectionHeader } from "@/components/common"
import { Badge } from "@/components/ui/badge"
import { TASK_STATUS } from "@/config/entities/project.config"
import { ROUTES } from "@/config/routes.config"
import { isOverviewTaskOverdue, useOverviewMyTasks } from "@/hooks/dashboard/use-overview-my-tasks"
import { useLocale } from "@/hooks/use-locale"
import { cn } from "@/lib/utils"
import type { TaskStatus } from "@/types/task.types"
import { formatDate } from "@/utils/formatters"

import { ArrowRight, FolderKanban, Loader2 } from "lucide-react"
import { Link } from "react-router-dom"

function getLocalizedTaskStatusLabel(
  status: TaskStatus,
  t: ReturnType<typeof useLocale>["t"],
): string {
  switch (status) {
    case TASK_STATUS.TODO:
      return t("common:overview.taskStatuses.todo")
    case TASK_STATUS.IN_PROGRESS:
      return t("common:overview.taskStatuses.inProgress")
    case TASK_STATUS.IN_REVIEW:
      return t("common:overview.taskStatuses.inReview")
    case TASK_STATUS.DONE:
      return t("common:overview.taskStatuses.done")
    case TASK_STATUS.CANCELLED:
      return t("common:overview.taskStatuses.cancelled")
    case TASK_STATUS.REOPENED:
      return t("common:overview.taskStatuses.reopened")
  }
}

/**
 * Displays the current user's open assigned tasks (ranked by due-date urgency)
 * inside a native ERP `PageCard`, sharing query/counting logic with `OverviewKpiStrip`.
 */
export function OverviewMyTasksCard() {
  const { t } = useLocale()
  const { visibleTasks, openCount, overdueCount, todayStartMs, isLoading } = useOverviewMyTasks()

  return (
    <PageCard padding="sm" className="flex h-full flex-col gap-3">
      <SectionHeader
        title={t("common:overview.myTasksTitle")}
        action={
          <div className="flex items-center gap-3 text-xs font-medium">
            <span className="text-primary tabular-nums">
              {t("common:overview.openTasksCount", { count: openCount })}
            </span>
            <span className="text-destructive tabular-nums">
              {t("common:overview.overdueTasksCount", { count: overdueCount })}
            </span>
            <Link
              to={ROUTES.PROJECT.MY_PROJECTS}
              className="inline-flex items-center gap-1 text-primary transition-colors hover:underline"
            >
              <span>{t("common:overview.viewAll")}</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        }
      />

      {isLoading ? (
        <div className="flex flex-1 items-center justify-center py-8">
          <Loader2 className="size-5 animate-spin text-primary" />
        </div>
      ) : visibleTasks.length === 0 ? (
        <EmptyState className="flex-1 py-8" message={t("common:overview.noTasksEmpty")} />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border/60">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 bg-muted/40 text-muted-foreground">
                <th className="px-3 py-2 font-semibold">{t("common:overview.taskCodeCol")}</th>
                <th className="px-3 py-2 font-semibold">{t("common:overview.taskTitleCol")}</th>
                <th className="px-3 py-2 font-semibold">{t("common:overview.taskProgressCol")}</th>
                <th className="px-3 py-2 font-semibold">{t("common:overview.taskStatusCol")}</th>
                <th className="px-3 py-2 text-right font-semibold">
                  {t("common:overview.taskDueDateCol")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {visibleTasks.map((task) => {
                const shortCode = task.id.slice(-6).toUpperCase()
                const progress = Math.max(0, Math.min(100, task.progress ?? 0))
                const overdue = isOverviewTaskOverdue(task, todayStartMs)

                return (
                  <tr key={task.id} className="transition-colors hover:bg-muted/30">
                    <td className="px-3 py-2.5 font-mono text-muted-foreground">#{shortCode}</td>
                    <td className="max-w-xs px-3 py-2.5">
                      <Link
                        to={`${ROUTES.PROJECT.TASK_DETAIL}/${task.id}`}
                        className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                      >
                        <FolderKanban className="size-3.5 shrink-0" />
                        <span className="truncate">{task.title}</span>
                      </Link>
                    </td>
                    <td className="w-32 px-3 py-2.5">
                      <div className="space-y-1">
                        <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                          {progress}%
                        </span>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge variant="secondary" className="text-[11px] font-medium">
                        {getLocalizedTaskStatusLabel(task.status, t)}
                      </Badge>
                    </td>
                    <td
                      className={cn(
                        "px-3 py-2.5 text-right tabular-nums",
                        overdue ? "font-semibold text-destructive" : "text-muted-foreground",
                      )}
                    >
                      {task.dueDate ? formatDate(task.dueDate) : "—"}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </PageCard>
  )
}
