import type { DeepStringRecord } from "./common"
import { viProjectCoreDashboard } from "./project/core-dashboard"
import { viProjectGanttIssues } from "./project/gantt-issues"
import { viProjectHooks } from "./project/hooks"
import { viProjectTasksKanban } from "./project/tasks-kanban"

/** Vietnamese project management, tasks, kanban, gantt, issues, and capacity dictionary. */
export const viProject = {
  coreDashboard: viProjectCoreDashboard,
  tasksKanban: viProjectTasksKanban,
  ganttIssues: viProjectGanttIssues,
  hooks: viProjectHooks,
} as const

export type ProjectDictionary = DeepStringRecord<typeof viProject>
