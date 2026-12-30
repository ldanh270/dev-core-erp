import { DatePicker } from "@/components/common"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { TASK_PRIORITIES } from "@/config/entities/project.config"
import { useLocale } from "@/hooks/use-locale"
import type { IProjectMember } from "@/types/project.types"
import type { ITask, TaskPriority } from "@/types/task.types"

const PROGRESS_OPTIONS: number[] = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]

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

/** Props contract for `NewTaskPlanningFields`. */
export interface INewTaskPlanningFieldsProps {
  taskPriority: TaskPriority
  setTaskPriority: (priority: TaskPriority) => void
  taskAssignee: string
  setTaskAssignee: (assignee: string) => void
  members: IProjectMember[]
  parentTask: string
  setParentTask: (parentTask: string) => void
  projectTasks: ITask[]
  taskStart: string
  setTaskStart: (date: string) => void
  taskDue: string
  setTaskDue: (date: string) => void
  taskEstimate: string
  setTaskEstimate: (estimate: string) => void
  taskProgress: string
  setTaskProgress: (progress: string) => void
}

/**
 * Renders the priority, assignee, parent task, schedule dates, estimate, and progress grid
 * inside `NewTaskForm`.
 */
export function NewTaskPlanningFields({
  taskPriority,
  setTaskPriority,
  taskAssignee,
  setTaskAssignee,
  members,
  parentTask,
  setParentTask,
  projectTasks,
  taskStart,
  setTaskStart,
  taskDue,
  setTaskDue,
  taskEstimate,
  setTaskEstimate,
  taskProgress,
  setTaskProgress,
}: INewTaskPlanningFieldsProps) {
  const { t } = useLocale()

  const formatPriority = (priority: string) => {
    const key = getPriorityLabelKey(priority)
    return key ? t(key) : priority
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-border">
      <div className="space-y-1.5">
        <Label
          htmlFor="priority"
          className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider"
        >
          {t("project:tasksKanban.newTaskForm.priorityLabel")}
        </Label>
        <Select
          value={taskPriority}
          onValueChange={(val) => {
            setTaskPriority(val as TaskPriority)
          }}
        >
          <SelectTrigger id="priority" className="w-full border-border rounded-full bg-background">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" className="rounded-xl border-border bg-popover">
            {TASK_PRIORITIES.map((pr: TaskPriority) => (
              <SelectItem key={pr} value={pr} className="rounded-lg">
                {formatPriority(pr)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="assignee"
          className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider"
        >
          {t("project:tasksKanban.newTaskForm.assigneeLabel")}
        </Label>
        <Select value={taskAssignee} onValueChange={setTaskAssignee}>
          <SelectTrigger id="assignee" className="w-full border-border rounded-full bg-background">
            <SelectValue placeholder={t("project:tasksKanban.common.unassigned")} />
          </SelectTrigger>
          <SelectContent position="popper" className="rounded-xl border-border bg-popover">
            <SelectItem value="none">
              {t("project:tasksKanban.newTaskForm.unassignedOption")}
            </SelectItem>
            {members.map((m) => (
              <SelectItem key={m.id} value={m.employeeId}>
                {m.employee?.fullName || t("project:tasksKanban.common.unknown")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="parentTask"
          className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider"
        >
          {t("project:tasksKanban.newTaskForm.parentTaskLabel")}
        </Label>
        <Select value={parentTask} onValueChange={setParentTask}>
          <SelectTrigger
            id="parentTask"
            className="w-full border-border rounded-full bg-background"
          >
            <SelectValue placeholder={t("project:tasksKanban.newTaskForm.noParentPlaceholder")} />
          </SelectTrigger>
          <SelectContent position="popper" className="rounded-xl border-border bg-popover">
            <SelectItem value="none">
              {t("project:tasksKanban.newTaskForm.noParentOption")}
            </SelectItem>
            {projectTasks.map((tItem) => (
              <SelectItem key={tItem.id} value={tItem.id}>
                #{tItem.id ? tItem.id.slice(-6).toUpperCase() : ""} - {tItem.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider">
          {t("project:tasksKanban.newTaskForm.startDateLabel")}
        </Label>
        <DatePicker
          value={taskStart || null}
          onChange={(val) => {
            setTaskStart(val || "")
          }}
          placeholder={t("project:tasksKanban.editDialog.startDatePlaceholder")}
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider">
          {t("project:tasksKanban.newTaskForm.dueDateLabel")}
        </Label>
        <DatePicker
          value={taskDue || null}
          minDate={taskStart}
          onChange={(val) => {
            setTaskDue(val || "")
          }}
          placeholder={t("project:tasksKanban.editDialog.dueDatePlaceholder")}
        />
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="estimate"
          className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider"
        >
          {t("project:tasksKanban.newTaskForm.estimateLabel")}
        </Label>
        <Input
          id="estimate"
          type="number"
          min="0"
          step="0.5"
          placeholder={t("project:tasksKanban.newTaskForm.estimatePlaceholder")}
          value={taskEstimate}
          onChange={(e) => {
            setTaskEstimate(e.target.value)
          }}
          className="border-border rounded-full bg-background font-mono"
        />
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="progress"
          className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider"
        >
          {t("project:tasksKanban.newTaskForm.progressLabel")}
        </Label>
        <Select value={taskProgress} onValueChange={setTaskProgress}>
          <SelectTrigger
            id="progress"
            className="w-full border-border rounded-full bg-background font-mono"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" className="rounded-xl border-border bg-popover">
            {PROGRESS_OPTIONS.map((pct: number) => (
              <SelectItem key={pct} value={String(pct)}>
                {pct}%
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
