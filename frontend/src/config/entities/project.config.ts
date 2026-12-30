import { i18n } from "@/i18n"

/**
 * Project status enumeration
 * Represents the lifecycle states of a project
 */
export const PROJECT_STATUS = {
  PLANNING: "PLANNING",
  ACTIVE: "ACTIVE",
  ON_HOLD: "ON_HOLD",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
} as const

/**
 * Array of all valid project statuses
 */
export const PROJECT_STATUSES = [
  PROJECT_STATUS.PLANNING,
  PROJECT_STATUS.ACTIVE,
  PROJECT_STATUS.ON_HOLD,
  PROJECT_STATUS.COMPLETED,
  PROJECT_STATUS.CANCELLED,
] as const

/**
 * Task creation policy enumeration
 */
export const PROJECT_STATUS_LABELS: Record<(typeof PROJECT_STATUSES)[number], string> = {
  get [PROJECT_STATUS.PLANNING](): string {
    return i18n.t("project:coreDashboard.status.planning")
  },
  get [PROJECT_STATUS.ACTIVE](): string {
    return i18n.t("project:coreDashboard.status.active")
  },
  get [PROJECT_STATUS.ON_HOLD](): string {
    return i18n.t("project:coreDashboard.status.onHold")
  },
  get [PROJECT_STATUS.COMPLETED](): string {
    return i18n.t("project:coreDashboard.status.completed")
  },
  get [PROJECT_STATUS.CANCELLED](): string {
    return i18n.t("project:coreDashboard.status.cancelled")
  },
}

export type ProjectStatusVariant = "success" | "warning" | "danger" | "info" | "neutral"

/** Maps a project status enum value to its semantic badge/pill visual variant. */
export function getProjectStatusVariant(status: string): ProjectStatusVariant {
  switch (status) {
    case PROJECT_STATUS.ACTIVE:
      return "success"
    case PROJECT_STATUS.PLANNING:
      return "neutral"
    case PROJECT_STATUS.ON_HOLD:
      return "warning"
    case PROJECT_STATUS.COMPLETED:
      return "info"
    case PROJECT_STATUS.CANCELLED:
    default:
      return "danger"
  }
}

/** Resolves the localized display label for a project status enum value via i18n. */
export function getProjectStatusLabel(status: string): string {
  switch (status.toUpperCase()) {
    case PROJECT_STATUS.PLANNING:
      return PROJECT_STATUS_LABELS[PROJECT_STATUS.PLANNING]
    case PROJECT_STATUS.ACTIVE:
      return PROJECT_STATUS_LABELS[PROJECT_STATUS.ACTIVE]
    case PROJECT_STATUS.ON_HOLD:
      return PROJECT_STATUS_LABELS[PROJECT_STATUS.ON_HOLD]
    case PROJECT_STATUS.COMPLETED:
      return PROJECT_STATUS_LABELS[PROJECT_STATUS.COMPLETED]
    case PROJECT_STATUS.CANCELLED:
      return PROJECT_STATUS_LABELS[PROJECT_STATUS.CANCELLED]
    default:
      return status
  }
}

export const TASK_CREATION_POLICY = {
  LEADER_ONLY: "LEADER_ONLY",
  ALL_MEMBERS: "ALL_MEMBERS",
} as const

/**
 * Array of all valid task creation policies
 */
export const TASK_CREATION_POLICIES = [
  TASK_CREATION_POLICY.LEADER_ONLY,
  TASK_CREATION_POLICY.ALL_MEMBERS,
] as const

/**
 * Task priority levels enumeration
 */
export const TASK_PRIORITY = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  URGENT: "URGENT",
} as const

export const TASK_PRIORITIES = [
  TASK_PRIORITY.LOW,
  TASK_PRIORITY.MEDIUM,
  TASK_PRIORITY.HIGH,
  TASK_PRIORITY.URGENT,
] as const

/**
 * Task status enumeration
 */
export const TASK_STATUS = {
  TODO: "TODO",
  IN_PROGRESS: "IN_PROGRESS",
  IN_REVIEW: "IN_REVIEW",
  DONE: "DONE",
  CANCELLED: "CANCELLED",
  REOPENED: "REOPENED",
} as const

export const TASK_STATUSES = [
  TASK_STATUS.TODO,
  TASK_STATUS.IN_PROGRESS,
  TASK_STATUS.IN_REVIEW,
  TASK_STATUS.DONE,
  TASK_STATUS.CANCELLED,
  TASK_STATUS.REOPENED,
] as const

export const CUSTOM_QUERY_TYPE = {
  GANTT: "GANTT",
} as const

/**
 * Task tracker enumeration
 */
export const TASK_TRACKER = {
  FEATURE: "feature",
  BUG: "bug",
  SUPPORT: "support",
  TASK: "task",
  MEETING: "meeting",
  TEST: "test",
  SUBTASK: "subtask",
  MANAGEMENT: "management",
} as const

/**
 * Array of all valid task trackers
 */
export const TASK_TRACKERS = [
  TASK_TRACKER.FEATURE,
  TASK_TRACKER.BUG,
  TASK_TRACKER.SUPPORT,
  TASK_TRACKER.TASK,
  TASK_TRACKER.MEETING,
  TASK_TRACKER.TEST,
  TASK_TRACKER.SUBTASK,
  TASK_TRACKER.MANAGEMENT,
] as const

/** Semantic `StatusPill` variant for task lifecycle status codes. */
export function getTaskStatusVariant(status: string): ProjectStatusVariant {
  switch (status.toUpperCase()) {
    case TASK_STATUS.DONE:
      return "success"
    case TASK_STATUS.IN_PROGRESS:
      return "warning"
    case TASK_STATUS.IN_REVIEW:
    case TASK_STATUS.REOPENED:
      return "info"
    case TASK_STATUS.CANCELLED:
      return "danger"
    default:
      return "neutral"
  }
}

/** Semantic `StatusPill` variant for task priority levels. */
export function getTaskPriorityVariant(priority: string): ProjectStatusVariant {
  switch (priority.toUpperCase()) {
    case TASK_PRIORITY.URGENT:
      return "danger"
    case TASK_PRIORITY.HIGH:
      return "warning"
    case TASK_PRIORITY.MEDIUM:
      return "info"
    default:
      return "neutral"
  }
}

/** Semantic `StatusPill` variant for task tracker types. */
export function getTaskTrackerVariant(tracker: string): ProjectStatusVariant {
  switch (tracker.toLowerCase()) {
    case TASK_TRACKER.BUG:
      return "danger"
    case TASK_TRACKER.FEATURE:
      return "success"
    case TASK_TRACKER.SUPPORT:
      return "info"
    default:
      return "neutral"
  }
}

/**
 * Spent time activity types
 */
export const SPENT_TIME_ACTIVITY = {
  DEVELOP: "develop",
  DESIGN: "design",
  TEST: "test",
  MANAGE: "manage",
  OTHER: "OTHER",
} as const

export const SPENT_TIME_ACTIVITIES = [
  SPENT_TIME_ACTIVITY.DEVELOP,
  SPENT_TIME_ACTIVITY.DESIGN,
  SPENT_TIME_ACTIVITY.TEST,
  SPENT_TIME_ACTIVITY.MANAGE,
  SPENT_TIME_ACTIVITY.OTHER,
] as const

/** working_day = 1× rate; overtime = OT multiplier in PT payroll (see spent-time.config). */
export const SPENT_TIME_WORK_TIME_TYPE = {
  WORKING_DAY: "WORKING_DAY",
  OVERTIME: "OVERTIME",
} as const

export const SPENT_TIME_WORK_TIME_TYPES = [
  SPENT_TIME_WORK_TIME_TYPE.WORKING_DAY,
  SPENT_TIME_WORK_TIME_TYPE.OVERTIME,
] as const

/** pending → lead review | approved → payroll | rejected → excluded from totals */
export const SPENT_TIME_STATUS = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
} as const

export const SPENT_TIME_STATUSES = [
  SPENT_TIME_STATUS.PENDING,
  SPENT_TIME_STATUS.APPROVED,
  SPENT_TIME_STATUS.REJECTED,
] as const

export const SPENT_TIME_STATUS_LABELS: Record<(typeof SPENT_TIME_STATUSES)[number], string> = {
  get [SPENT_TIME_STATUS.PENDING](): string {
    return i18n.t("project:coreDashboard.spentTimeStatus.pending")
  },
  get [SPENT_TIME_STATUS.APPROVED](): string {
    return i18n.t("project:coreDashboard.spentTimeStatus.approved")
  },
  get [SPENT_TIME_STATUS.REJECTED](): string {
    return i18n.t("project:coreDashboard.spentTimeStatus.rejected")
  },
}

/** remote: Spent Time only | onsite: one GPS check-in/day, then Spent Time */
export const PROJECT_MEMBER_WORK_MODE = {
  REMOTE: "REMOTE",
  ONSITE: "ONSITE",
} as const

export const PROJECT_MEMBER_WORK_MODES = [
  PROJECT_MEMBER_WORK_MODE.REMOTE,
  PROJECT_MEMBER_WORK_MODE.ONSITE,
] as const

export const PROJECT_MEMBER_WORK_MODE_LABELS: Record<
  (typeof PROJECT_MEMBER_WORK_MODES)[number],
  string
> = {
  get [PROJECT_MEMBER_WORK_MODE.REMOTE](): string {
    return i18n.t("project:coreDashboard.workMode.remote")
  },
  get [PROJECT_MEMBER_WORK_MODE.ONSITE](): string {
    return i18n.t("project:coreDashboard.workMode.onsite")
  },
}

export type SpentTimeStatusValue = (typeof SPENT_TIME_STATUSES)[number]
export type ProjectMemberWorkModeValue = (typeof PROJECT_MEMBER_WORK_MODES)[number]

/** Resolves the localized display label for a spent time status enum value via i18n. */
export function getSpentTimeStatusLabel(status: string): string {
  switch (status) {
    case SPENT_TIME_STATUS.PENDING:
      return SPENT_TIME_STATUS_LABELS[SPENT_TIME_STATUS.PENDING]
    case SPENT_TIME_STATUS.APPROVED:
      return SPENT_TIME_STATUS_LABELS[SPENT_TIME_STATUS.APPROVED]
    case SPENT_TIME_STATUS.REJECTED:
      return SPENT_TIME_STATUS_LABELS[SPENT_TIME_STATUS.REJECTED]
    default:
      return status
  }
}

/** Resolves the localized display label for a project member work mode enum value via i18n. */
export function getProjectMemberWorkModeLabel(mode: string): string {
  switch (mode) {
    case PROJECT_MEMBER_WORK_MODE.REMOTE:
      return PROJECT_MEMBER_WORK_MODE_LABELS[PROJECT_MEMBER_WORK_MODE.REMOTE]
    case PROJECT_MEMBER_WORK_MODE.ONSITE:
      return PROJECT_MEMBER_WORK_MODE_LABELS[PROJECT_MEMBER_WORK_MODE.ONSITE]
    default:
      return mode
  }
}

/**
 * Project roles enumeration
 */
export const PROJECT_ROLE = {
  LEADER: "leader",
  DEVELOPER: "developer",
  TESTER: "tester",
  VIEWER: "viewer",
} as const

export const PROJECT_ROLES = [
  PROJECT_ROLE.LEADER,
  PROJECT_ROLE.DEVELOPER,
  PROJECT_ROLE.TESTER,
  PROJECT_ROLE.VIEWER,
] as const

/**
 * Centralized color palette for Kanban column customization
 */
export const KANBAN_PALETTE_COLORS = [
  "#6366F1",
  "#3B82F6",
  "#06B6D4",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
  "#6B7280",
] as const

export const DEFAULT_KANBAN_COLOR: string = "#6366F1"
