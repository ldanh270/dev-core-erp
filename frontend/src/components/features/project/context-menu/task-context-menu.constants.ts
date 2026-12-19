/** Tracker choices for quick updates via task context menu. */
export const TRACKER_OPTIONS = [
  { labelKey: "project:tasksKanban.trackers.bug", value: "bug" },
  { labelKey: "project:tasksKanban.trackers.feature", value: "feature" },
  { labelKey: "project:tasksKanban.trackers.support", value: "support" },
  { labelKey: "project:tasksKanban.trackers.task", value: "task" },
] as const

/** Priority choices for quick updates via task context menu. */
export const PRIORITY_OPTIONS = [
  { labelKey: "project:tasksKanban.priority.low", value: "low" },
  { labelKey: "project:tasksKanban.priority.medium", value: "medium" },
  { labelKey: "project:tasksKanban.priority.high", value: "high" },
  { labelKey: "project:tasksKanban.priority.urgent", value: "urgent" },
] as const

/** Progress percentage choices for quick status changes via context menu. */
export const PROGRESS_OPTIONS = ["0", "10", "20", "30", "40", "50", "60", "70", "80", "90", "100"]

/** Fallback workflow statuses used when a project defines no custom statuses. */
export const DEFAULT_STATUSES = [
  { id: "todo", nameKey: "project:tasksKanban.status.todo" },
  { id: "in_progress", nameKey: "project:tasksKanban.status.inProgress" },
  { id: "in_review", nameKey: "project:tasksKanban.status.inReview" },
  { id: "done", nameKey: "project:tasksKanban.status.done" },
  { id: "cancelled", nameKey: "project:tasksKanban.status.cancelled" },
] as const
