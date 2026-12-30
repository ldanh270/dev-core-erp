import { i18n } from "@/i18n"

/** Shared system-wide configuration constants for storage, pagination, search, upload, and HTTP. */
export const SYSTEM_CONFIG = {
  STORAGE_KEYS: {
    AUTH_TOKEN: "auth_token",
    AUTH_STORAGE: "auth-storage",
    SIDEBAR_STATE: "sidebar-state",
    THEME: "theme",
    LOCATION_CACHE: "userLocation",
    ACTIVE_PROJECT_ID: "activeProjectId",
    ACTIVE_TASK_ID: "activeTaskId",
    PARENT_TASK_ID: "parentTaskId",
    ACTIVE_JOB_POSTING_ID: "activeJobPostingId",
  },
  HTTP: {
    TIMEOUT_MS: 30_000,
  },
  QUERY: {
    /** Default TanStack Query freshness window so switching back to cached tabs avoids redundant refetches. */
    STALE_TIME_MS: 30_000,
  },
  PAGINATION: {
    DEFAULT_PAGE: 1,
    EMPTY_COUNT: 0,
    DEFAULT_LIMIT: 50,
    SMALL_LIMIT: 10,
    MEDIUM_LIMIT: 20,
    LARGE_LIMIT: 50,
    MODAL_LIMIT: 50,
    MAX_VISIBLE_PAGES: 5,
    PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
    /** Bulk fetch for admin dropdowns and schedule grids. */
    BULK_LIMIT: 1000,
  },
  SEARCH: {
    DEBOUNCE_MS: 400,
    FAST_DEBOUNCE_MS: 250,
  },
  UPLOAD: {
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    MAX_FILE_SIZE_MB: 10,
    ALLOWED_MIME_TYPES: "image/jpeg,image/png,image/webp,image/gif,application/pdf",
  },
} as const

/** Standard HTTP status codes used for API boundary checks. */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
} as const

/** Stable client and API error codes for programmatic branching. */
export const API_ERROR_CODES = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  INTERNAL_SERVER_ERROR: "INTERNAL_SERVER_ERROR",
  NETWORK_ERROR: "ERR_NETWORK",
  REQUEST_CANCELED: "ERR_CANCELED",
  REQUEST_TIMEOUT: "ECONNABORTED",
  UNKNOWN_ERROR: "UNKNOWN_ERROR",
} as const

/** Shared URL query parameter keys used across list views and filters. */
export const QUERY_PARAMS = {
  PAGE: "page",
  PAGE_SIZE: "pageSize",
  LIMIT: "limit",
  SEARCH: "search",
  SORT: "sort",
  STATUS: "status",
  STATUS_ID: "statusId",
  TRACKER: "tracker",
  PRIORITY: "priority",
  ASSIGNEE_ID: "assigneeId",
  CREATED_BY_ID: "createdById",
  PARENT_TASK_ID: "parentTaskId",
  CREATE_TASK: "createTask",
  CREATE_POSTING: "createPosting",
  TAB: "tab",
  CATEGORY: "category",
  TYPE: "type",
  TOKEN: "token",
  QUERY_ID: "queryId",
  POSTING_ID: "postingId",
  ACTION_TYPE: "actionType",
  FROM_DATE: "fromDate",
  TO_DATE: "toDate",
  METHOD: "method",
  ERROR: "error",
  SUCCESS: "success",
} as const

/**
 * Standard sorting directions
 */
export const SORT_ORDER = {
  ASC: "asc",
  DESC: "desc",
} as const

/**
 * Array of valid sorting directions
 */
export const SORT_ORDER_VALUES = [SORT_ORDER.ASC, SORT_ORDER.DESC] as const

export const COMMON_TEXTS = {
  NOT_AVAILABLE: "N/A",
  get SYSTEM(): string {
    return i18n.t("common:labels.system")
  },
} as const

export * from "./branding.config"
