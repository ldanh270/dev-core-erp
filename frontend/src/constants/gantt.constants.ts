import { i18n } from "@/i18n"

/**
 * Constants and filter configurations for Gantt chart querying and filtering.
 */
export const GANTT_FILTER_KEY = {
  STATUS: "status",
  TRACKER: "tracker",
  PRIORITY: "priority",
  AUTHOR: "author",
  ASSIGNEE: "assignee",
  TARGET_VERSION: "target_version",
  SUBJECT: "subject",
  PROGRESS: "progress",
  UPDATED_BY: "updated_by",
  LAST_UPDATED_BY: "last_updated_by",
  SUBPROJECT: "subproject",
  ISSUE: "issue",
  TXT_SUBJECT: "txt_subject",
  TXT_DESC: "txt_desc",
  TXT_NOTES: "txt_notes",
  TXT_ANY: "txt_any",
  DATE_CREATED: "date_created",
  DATE_UPDATED: "date_updated",
  DATE_CLOSED: "date_closed",
  DATE_START: "date_start",
  DATE_DUE: "date_due",
  TIME_EST: "time_est",
  TIME_SPENT: "time_spent",
  FILE_NAME: "file_name",
  FILE_DESC: "file_desc",
  AUTHOR_GROUP: "author_group",
  AUTHOR_ROLE: "author_role",
  ASSIGNEE_GROUP: "assignee_group",
  ASSIGNEE_ROLE: "assignee_role",
  VER_DATE: "ver_date",
  VER_STATUS: "ver_status",
  PROJ_STATUS: "proj_status",
  REL_RELATED: "rel_related",
  REL_DUPLICATE: "rel_duplicate",
  REL_DUPLICATED_BY: "rel_duplicated_by",
  REL_BLOCKS: "rel_blocks",
  REL_BLOCKED_BY: "rel_blocked_by",
  REL_PRECEDES: "rel_precedes",
  REL_FOLLOWS: "rel_follows",
  REL_COPIED_TO: "rel_copied_to",
  REL_COPIED_FROM: "rel_copied_from",
  REL_PARENT: "rel_parent",
  REL_CHILD: "rel_child",
  QUICK_REPORTED: "_reported",
  QUICK_UPDATED: "_updated",
  QUICK_WATCHED: "_watched",
} as const

export const QUICK_QUERY_TYPE = {
  ASSIGNED_TO_ME: "ASSIGNED_TO_ME",
  REPORTED_ISSUES: "REPORTED_ISSUES",
  UPDATED_ISSUES: "UPDATED_ISSUES",
  WATCHED_ISSUES: "WATCHED_ISSUES",
} as const

export const GANTT_FILTER_TYPE = {
  STATUS: "STATUS",
  TRACKER: "TRACKER",
  PRIORITY: "PRIORITY",
  EMPLOYEE: "EMPLOYEE",
  VERSION: "VERSION",
  TEXT: "TEXT",
  PROGRESS: "PROGRESS",
  NUMBER: "NUMBER",
  DATE: "DATE",
  RELATION: "RELATION",
} as const

export const GANTT_FILTER_OPERATOR = {
  IS: "is",
  IS_NOT: "is_not",
  LA: "là",
  KHONG_LA: "không là",
  TOI: "tôi",
  NONE: "none",
  ANY: "any",
  CHUA: "chứa",
  KHONG_CHUA: "không chứa",
  BAT_DAU_BANG: "bắt đầu bằng",
  KET_THUC_BANG: "kết thúc bằng",
  EQUAL: "=",
  GREATER_THAN_EQUAL: ">=",
  LESS_THAN_EQUAL: "<=",
  TODAY: "today",
  YESTERDAY: "yesterday",
  IN_DAYS: "in_days",
  MORE_THAN_DAYS: "more_than_days",
  AFTER: "after",
  BEFORE: "before",
  BETWEEN: "between",
  OVERDUE: "overdue",
  OPEN: "open",
  DONG: "đóng",
  TAT_CA: "tất cả",
} as const

export const PROJECT_QUERY_KEY = {
  GANTT: "projectGantt",
  CUSTOM_QUERIES: "customQueries",
  TASKS: "tasks",
  OVERVIEW: "overview",
} as const

export const DEFAULT_MONTHS_RANGE = 6
export const DEFAULT_MONTHS_RANGE_STRING = "6"
export const DEFAULT_RECENT_DAYS_RANGE = 7

export const FILTER_DEFINITIONS = {
  [GANTT_FILTER_KEY.STATUS]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.status")
    },
    type: GANTT_FILTER_TYPE.STATUS,
    group: "",
  },
  [GANTT_FILTER_KEY.TRACKER]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.tracker")
    },
    type: GANTT_FILTER_TYPE.TRACKER,
    group: "",
  },
  [GANTT_FILTER_KEY.PRIORITY]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.priority")
    },
    type: GANTT_FILTER_TYPE.PRIORITY,
    group: "",
  },
  [GANTT_FILTER_KEY.AUTHOR]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.author")
    },
    type: GANTT_FILTER_TYPE.EMPLOYEE,
    group: "",
  },
  [GANTT_FILTER_KEY.ASSIGNEE]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.assignee")
    },
    type: GANTT_FILTER_TYPE.EMPLOYEE,
    group: "",
  },
  [GANTT_FILTER_KEY.TARGET_VERSION]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.targetVersion")
    },
    type: GANTT_FILTER_TYPE.VERSION,
    group: "",
  },
  [GANTT_FILTER_KEY.SUBJECT]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.subject")
    },
    type: GANTT_FILTER_TYPE.TEXT,
    group: "",
  },
  [GANTT_FILTER_KEY.PROGRESS]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.progress")
    },
    type: GANTT_FILTER_TYPE.PROGRESS,
    group: "",
  },
  [GANTT_FILTER_KEY.UPDATED_BY]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.updatedBy")
    },
    type: GANTT_FILTER_TYPE.EMPLOYEE,
    group: "",
  },
  [GANTT_FILTER_KEY.LAST_UPDATED_BY]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.lastUpdatedBy")
    },
    type: GANTT_FILTER_TYPE.EMPLOYEE,
    group: "",
  },
  [GANTT_FILTER_KEY.SUBPROJECT]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.subproject")
    },
    type: GANTT_FILTER_TYPE.TEXT,
    group: "",
  },
  [GANTT_FILTER_KEY.ISSUE]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.issue")
    },
    type: GANTT_FILTER_TYPE.TEXT,
    group: "",
  },

  // Text search filter group
  [GANTT_FILTER_KEY.TXT_SUBJECT]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.txtSubject")
    },
    type: GANTT_FILTER_TYPE.TEXT,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.text")
    },
  },
  [GANTT_FILTER_KEY.TXT_DESC]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.txtDesc")
    },
    type: GANTT_FILTER_TYPE.TEXT,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.text")
    },
  },
  [GANTT_FILTER_KEY.TXT_NOTES]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.txtNotes")
    },
    type: GANTT_FILTER_TYPE.TEXT,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.text")
    },
  },
  [GANTT_FILTER_KEY.TXT_ANY]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.txtAny")
    },
    type: GANTT_FILTER_TYPE.TEXT,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.text")
    },
  },

  // Date filter group
  [GANTT_FILTER_KEY.DATE_DUE]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.dateDue")
    },
    type: GANTT_FILTER_TYPE.DATE,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.date")
    },
  },
  [GANTT_FILTER_KEY.DATE_START]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.dateStart")
    },
    type: GANTT_FILTER_TYPE.DATE,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.date")
    },
  },
  [GANTT_FILTER_KEY.DATE_CREATED]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.dateCreated")
    },
    type: GANTT_FILTER_TYPE.DATE,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.date")
    },
  },
  [GANTT_FILTER_KEY.DATE_UPDATED]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.dateUpdated")
    },
    type: GANTT_FILTER_TYPE.DATE,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.date")
    },
  },
  [GANTT_FILTER_KEY.DATE_CLOSED]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.dateClosed")
    },
    type: GANTT_FILTER_TYPE.DATE,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.date")
    },
  },

  // Time tracking filter group
  [GANTT_FILTER_KEY.TIME_EST]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.timeEst")
    },
    type: GANTT_FILTER_TYPE.NUMBER,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.timeTracking")
    },
  },
  [GANTT_FILTER_KEY.TIME_SPENT]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.timeSpent")
    },
    type: GANTT_FILTER_TYPE.NUMBER,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.timeTracking")
    },
  },

  // File filter group
  [GANTT_FILTER_KEY.FILE_NAME]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.fileName")
    },
    type: GANTT_FILTER_TYPE.TEXT,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.file")
    },
  },
  [GANTT_FILTER_KEY.FILE_DESC]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.fileDesc")
    },
    type: GANTT_FILTER_TYPE.TEXT,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.file")
    },
  },

  // Author filter group
  [GANTT_FILTER_KEY.AUTHOR_GROUP]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.authorGroup")
    },
    type: GANTT_FILTER_TYPE.TEXT,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.author")
    },
  },
  [GANTT_FILTER_KEY.AUTHOR_ROLE]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.authorRole")
    },
    type: GANTT_FILTER_TYPE.TEXT,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.author")
    },
  },

  // Assignee filter group
  [GANTT_FILTER_KEY.ASSIGNEE_GROUP]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.assigneeGroup")
    },
    type: GANTT_FILTER_TYPE.TEXT,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.assignee")
    },
  },
  [GANTT_FILTER_KEY.ASSIGNEE_ROLE]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.assigneeRole")
    },
    type: GANTT_FILTER_TYPE.TEXT,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.assignee")
    },
  },

  // Target version filter group
  [GANTT_FILTER_KEY.VER_DATE]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.verDate")
    },
    type: GANTT_FILTER_TYPE.DATE,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.version")
    },
  },
  [GANTT_FILTER_KEY.VER_STATUS]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.verStatus")
    },
    type: GANTT_FILTER_TYPE.TEXT,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.version")
    },
  },

  // Project filter group
  [GANTT_FILTER_KEY.PROJ_STATUS]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.projStatus")
    },
    type: GANTT_FILTER_TYPE.TEXT,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.project")
    },
  },

  // Task relationship filter group
  [GANTT_FILTER_KEY.REL_RELATED]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.relRelated")
    },
    type: GANTT_FILTER_TYPE.RELATION,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.relation")
    },
  },
  [GANTT_FILTER_KEY.REL_DUPLICATE]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.relDuplicate")
    },
    type: GANTT_FILTER_TYPE.RELATION,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.relation")
    },
  },
  [GANTT_FILTER_KEY.REL_DUPLICATED_BY]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.relDuplicatedBy")
    },
    type: GANTT_FILTER_TYPE.RELATION,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.relation")
    },
  },
  [GANTT_FILTER_KEY.REL_BLOCKS]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.relBlocks")
    },
    type: GANTT_FILTER_TYPE.RELATION,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.relation")
    },
  },
  [GANTT_FILTER_KEY.REL_BLOCKED_BY]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.relBlockedBy")
    },
    type: GANTT_FILTER_TYPE.RELATION,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.relation")
    },
  },
  [GANTT_FILTER_KEY.REL_PRECEDES]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.relPrecedes")
    },
    type: GANTT_FILTER_TYPE.RELATION,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.relation")
    },
  },
  [GANTT_FILTER_KEY.REL_FOLLOWS]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.relFollows")
    },
    type: GANTT_FILTER_TYPE.RELATION,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.relation")
    },
  },
  [GANTT_FILTER_KEY.REL_COPIED_TO]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.relCopiedTo")
    },
    type: GANTT_FILTER_TYPE.RELATION,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.relation")
    },
  },
  [GANTT_FILTER_KEY.REL_COPIED_FROM]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.relCopiedFrom")
    },
    type: GANTT_FILTER_TYPE.RELATION,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.relation")
    },
  },
  [GANTT_FILTER_KEY.REL_PARENT]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.relParent")
    },
    type: GANTT_FILTER_TYPE.RELATION,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.relation")
    },
  },
  [GANTT_FILTER_KEY.REL_CHILD]: {
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.filters.fields.relChild")
    },
    type: GANTT_FILTER_TYPE.RELATION,
    get group(): string {
      return i18n.t("project:ganttIssues.gantt.filters.groups.relation")
    },
  },
}

/**
 * Available selectable columns in Gantt saved queries.
 */
export const GANTT_AVAILABLE_COLUMNS = [
  {
    key: "estimatedTime",
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.columns.estimatedTime")
    },
  },
  {
    key: "assignee",
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.columns.assignee")
    },
  },
  {
    key: "progress",
    get label(): string {
      return i18n.t("project:ganttIssues.gantt.columns.progress")
    },
  },
]
