import type { ProjectDictionary } from "../vi/project"
import { enProjectCoreDashboard } from "./project/core-dashboard"
import { enProjectGanttIssues } from "./project/gantt-issues"
import { enProjectHooks } from "./project/hooks"
import { enProjectTasksKanban } from "./project/tasks-kanban"

/** English project management dictionary matching `viProject` keys strictly. */
export const enProject: ProjectDictionary = {
  coreDashboard: enProjectCoreDashboard,
  tasksKanban: enProjectTasksKanban,
  ganttIssues: enProjectGanttIssues,
  hooks: enProjectHooks,
}
