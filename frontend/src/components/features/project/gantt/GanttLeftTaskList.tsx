import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useLocale } from "@/hooks/use-locale"
import type { ITask, ITaskSpentTime } from "@/types/task.types"

import { Clock, User } from "lucide-react"
import { Link } from "react-router-dom"

function getTrackerLabelKey(tracker: string) {
  switch (tracker.toLowerCase()) {
    case "feature":
      return "project:ganttIssues.trackers.feature" as const
    case "bug":
      return "project:ganttIssues.trackers.bug" as const
    case "support":
      return "project:ganttIssues.trackers.support" as const
    case "task":
      return "project:ganttIssues.trackers.task" as const
    case "meeting":
      return "project:ganttIssues.trackers.meeting" as const
    case "test":
      return "project:ganttIssues.trackers.test" as const
    case "subtask":
      return "project:ganttIssues.trackers.subtask" as const
    case "management":
      return "project:ganttIssues.trackers.management" as const
    default:
      return null
  }
}

interface IGanttLeftTaskListProps {
  treeTasks: (ITask & { depth: number })[]
  showEstTime: boolean
  showAssignee: boolean
  onSelectTaskForReview: (task: ITask) => void
}

/** Sticky left sidebar rendering the hierarchical task tree for the Gantt chart. */
export function GanttLeftTaskList({
  treeTasks,
  showEstTime,
  showAssignee,
  onSelectTaskForReview,
}: IGanttLeftTaskListProps) {
  const { t } = useLocale()

  return (
    <div className="col-span-4 flex flex-col bg-muted/10">
      {/* Header */}
      <div className="h-16 border-b border-border/40 flex items-center px-4 bg-muted/20">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {t("project:ganttIssues.gantt.taskList.header")}
        </span>
      </div>

      {/* Rows */}
      <div className="flex flex-col">
        {treeTasks.length === 0 ? (
          <div className="p-8 text-center text-xs text-muted-foreground">
            {t("project:ganttIssues.gantt.taskList.empty")}
          </div>
        ) : (
          treeTasks.map((task: ITask & { depth: number }) => {
            const trackerKey = task.tracker ? getTrackerLabelKey(task.tracker) : null
            const trackerLabel = trackerKey
              ? t(trackerKey)
              : task.tracker
                ? task.tracker.charAt(0).toUpperCase() + task.tracker.slice(1)
                : t("project:ganttIssues.trackers.task")

            return (
              <div
                key={task.id}
                className="h-16 flex items-center justify-between px-4 border-b border-border/40 hover:bg-muted/5 transition-colors"
              >
                <div
                  className="flex flex-col min-w-0 pr-2"
                  style={{ paddingLeft: `${task.depth * 16}px` }}
                >
                  <div className="flex items-center text-[11px] font-normal text-foreground">
                    {task.depth > 0 && (
                      <span className="text-muted-foreground/45 font-mono select-none mr-1.5 shrink-0">
                        └─
                      </span>
                    )}
                    <button
                      onClick={() => {
                        onSelectTaskForReview(task)
                      }}
                      className="text-primary hover:underline font-normal shrink-0 mr-1 cursor-pointer"
                    >
                      {trackerLabel} #{task?.id ? task.id.slice(-5) : "—"}
                    </button>
                    <span className="truncate text-foreground" title={task.title}>
                      :{" "}
                      <Link
                        to={`/project/task/${task.id}`}
                        className="hover:text-primary hover:underline transition-colors cursor-pointer text-foreground"
                      >
                        {task.title}
                      </Link>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5 pl-2">
                    {task.estimatedTime && showEstTime ? (
                      <div className="flex items-center gap-1 font-normal">
                        <Clock className="size-3 text-muted-foreground" />
                        <span>
                          {task.spentTimes?.reduce(
                            (s: number, st: ITaskSpentTime) => s + st.hours,
                            0,
                          ) || 0}
                          h / {task.estimatedTime}h
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* Assignee profile avatar */}
                {showAssignee &&
                  (task.assignee ? (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex items-center gap-1 bg-secondary border border-border/40 py-0.5 px-2 rounded-full text-[10px] font-normal cursor-default shrink-0">
                            <User className="size-2.5 text-muted-foreground" />
                            <span className="max-w-15 truncate">
                              {task.assignee.fullName.split(" ").pop()}
                            </span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent className="text-xs rounded-xl">
                          <p className="font-semibold">{task.assignee.fullName}</p>
                          <p className="text-muted-foreground text-[10px]">{task.assignee.email}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  ) : (
                    <span className="text-[10px] text-muted-foreground italic bg-secondary border border-dashed border-border/40 py-0.5 px-2 rounded-full shrink-0">
                      {t("project:ganttIssues.common.unassigned")}
                    </span>
                  ))}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
