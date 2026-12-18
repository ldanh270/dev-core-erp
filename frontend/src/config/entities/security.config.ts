import { i18n } from "@/i18n"

/**
 * Export lifecycle states used by security log export flows.
 */
export const EXPORT_STATUS = {
  IDLE: "IDLE",
  COUNTING: "COUNTING",
  FETCHING: "FETCHING",
  BUILDING: "BUILDING",
  SUCCESS: "SUCCESS",
  ERROR: "ERROR",
} as const

/**
 * Union type of all export lifecycle states.
 */
export type IExportStatus = (typeof EXPORT_STATUS)[keyof typeof EXPORT_STATUS]

/**
 * Badge variant union used across security status/category indicators.
 */
export type ISecurityBadgeVariant = "success" | "danger" | "warning" | "neutral" | "info"

/**
 * Maps activity actions to UI badge variants for security screens.
 */
export const ACTIVITY_ACTION_VARIANTS: Record<string, ISecurityBadgeVariant> = {
  LOGIN: "success",
  LOGOUT: "neutral",
  FAILED_LOGIN: "danger",
  ACCOUNT_LOCKED: "danger",
  ACCOUNT_UNLOCKED: "success",
  ROLE_ASSIGNED: "success",
  ROLE_REVOKED: "warning",
  password_changed: "warning",
  // Audit Types
  ROLE_REPLACED: "warning",
  PERMISSION_ASSIGNED: "success",
  PERMISSION_REVOKED: "warning",
  PERMISSION_REPLACED: "warning",
  ROLE_CREATED: "success",
  ROLE_UPDATED: "neutral",
  ROLE_DELETED: "danger",
  PERMISSION_CREATED: "success",
  PERMISSION_UPDATED: "neutral",
  PERMISSION_DELETED: "danger",
  EMPLOYEE_DEACTIVATED: "warning",
  EMPLOYEE_DELETED: "danger",
  PART_TIME_SHIFTS_ASSIGNED: "success",
} as const

/**
 * Maps activity actions to reactive localized UI labels.
 */
export const ACTIVITY_ACTION_LABELS: Record<string, string> = {
  get LOGIN(): string {
    return i18n.t("security:accessLogs.actionLabels.login")
  },
  get LOGOUT(): string {
    return i18n.t("security:accessLogs.actionLabels.logout")
  },
  get FAILED_LOGIN(): string {
    return i18n.t("security:accessLogs.actionLabels.failedLogin")
  },
  get ACCOUNT_LOCKED(): string {
    return i18n.t("security:accessLogs.actionLabels.accountLocked")
  },
  get ACCOUNT_UNLOCKED(): string {
    return i18n.t("security:accessLogs.actionLabels.accountUnlocked")
  },
  get ROLE_ASSIGNED(): string {
    return i18n.t("security:accessLogs.actionLabels.roleAssigned")
  },
  get ROLE_REVOKED(): string {
    return i18n.t("security:accessLogs.actionLabels.roleRevoked")
  },
  get password_changed(): string {
    return i18n.t("security:accessLogs.actionLabels.passwordChanged")
  },
  // Audit Types
  get ROLE_REPLACED(): string {
    return i18n.t("security:accessLogs.actionLabels.roleReplaced")
  },
  get PERMISSION_ASSIGNED(): string {
    return i18n.t("security:accessLogs.actionLabels.permissionAssigned")
  },
  get PERMISSION_REVOKED(): string {
    return i18n.t("security:accessLogs.actionLabels.permissionRevoked")
  },
  get PERMISSION_REPLACED(): string {
    return i18n.t("security:accessLogs.actionLabels.permissionReplaced")
  },
  get ROLE_CREATED(): string {
    return i18n.t("security:accessLogs.actionLabels.roleCreated")
  },
  get ROLE_UPDATED(): string {
    return i18n.t("security:accessLogs.actionLabels.roleUpdated")
  },
  get ROLE_DELETED(): string {
    return i18n.t("security:accessLogs.actionLabels.roleDeleted")
  },
  get PERMISSION_CREATED(): string {
    return i18n.t("security:accessLogs.actionLabels.permissionCreated")
  },
  get PERMISSION_UPDATED(): string {
    return i18n.t("security:accessLogs.actionLabels.permissionUpdated")
  },
  get PERMISSION_DELETED(): string {
    return i18n.t("security:accessLogs.actionLabels.permissionDeleted")
  },
  get EMPLOYEE_DEACTIVATED(): string {
    return i18n.t("security:accessLogs.actionLabels.employeeDeactivated")
  },
  get EMPLOYEE_DELETED(): string {
    return i18n.t("security:accessLogs.actionLabels.employeeDeleted")
  },
  get PART_TIME_SHIFTS_ASSIGNED(): string {
    return i18n.t("security:accessLogs.actionLabels.partTimeShiftsAssigned")
  },
}

/**
 * Resolves the localized UI label for a security activity action type.
 */
export function getActivityActionLabel(actionType: string): string {
  switch (actionType) {
    case "LOGIN":
      return ACTIVITY_ACTION_LABELS.LOGIN
    case "LOGOUT":
      return ACTIVITY_ACTION_LABELS.LOGOUT
    case "FAILED_LOGIN":
      return ACTIVITY_ACTION_LABELS.FAILED_LOGIN
    case "ACCOUNT_LOCKED":
      return ACTIVITY_ACTION_LABELS.ACCOUNT_LOCKED
    case "ACCOUNT_UNLOCKED":
      return ACTIVITY_ACTION_LABELS.ACCOUNT_UNLOCKED
    case "ROLE_ASSIGNED":
      return ACTIVITY_ACTION_LABELS.ROLE_ASSIGNED
    case "ROLE_REVOKED":
      return ACTIVITY_ACTION_LABELS.ROLE_REVOKED
    case "password_changed":
      return ACTIVITY_ACTION_LABELS.password_changed
    case "ROLE_REPLACED":
      return ACTIVITY_ACTION_LABELS.ROLE_REPLACED
    case "PERMISSION_ASSIGNED":
      return ACTIVITY_ACTION_LABELS.PERMISSION_ASSIGNED
    case "PERMISSION_REVOKED":
      return ACTIVITY_ACTION_LABELS.PERMISSION_REVOKED
    case "PERMISSION_REPLACED":
      return ACTIVITY_ACTION_LABELS.PERMISSION_REPLACED
    case "ROLE_CREATED":
      return ACTIVITY_ACTION_LABELS.ROLE_CREATED
    case "ROLE_UPDATED":
      return ACTIVITY_ACTION_LABELS.ROLE_UPDATED
    case "ROLE_DELETED":
      return ACTIVITY_ACTION_LABELS.ROLE_DELETED
    case "PERMISSION_CREATED":
      return ACTIVITY_ACTION_LABELS.PERMISSION_CREATED
    case "PERMISSION_UPDATED":
      return ACTIVITY_ACTION_LABELS.PERMISSION_UPDATED
    case "PERMISSION_DELETED":
      return ACTIVITY_ACTION_LABELS.PERMISSION_DELETED
    case "EMPLOYEE_DEACTIVATED":
      return ACTIVITY_ACTION_LABELS.EMPLOYEE_DEACTIVATED
    case "EMPLOYEE_DELETED":
      return ACTIVITY_ACTION_LABELS.EMPLOYEE_DELETED
    case "PART_TIME_SHIFTS_ASSIGNED":
      return ACTIVITY_ACTION_LABELS.PART_TIME_SHIFTS_ASSIGNED
    default:
      return actionType
  }
}

/**
 * High-level categories assigned to security activity records.
 */
export const SECURITY_ACTIVITY_CATEGORY = {
  SECURITY: "SECURITY",
  ROLE: "ROLE",
  PERMISSION: "PERMISSION",
  EMPLOYEE: "EMPLOYEE",
} as const

/**
 * Resolves the localized label for a security activity log category.
 */
export function getActivityCategoryLabel(category: string): string {
  switch (category.toUpperCase()) {
    case "AUTH":
      return i18n.t("security:accessLogs.categories.auth")
    case "HRM":
      return i18n.t("security:accessLogs.categories.hrm")
    case "SECURITY":
      return i18n.t("security:accessLogs.categories.security")
    case "ATTENDANCE":
      return i18n.t("security:accessLogs.categories.attendance")
    case "SYSTEM":
      return i18n.t("security:accessLogs.categories.system")
    case "ROLE":
      return i18n.t("security:accessLogs.categories.role")
    case "PERMISSION":
      return i18n.t("security:accessLogs.categories.permission")
    case "EMPLOYEE":
      return i18n.t("security:accessLogs.categories.employee")
    default:
      return category
  }
}

/**
 * Action-name prefixes used to classify audit log records by domain.
 */
export const SECURITY_AUDIT_ACTION_PREFIX = {
  ROLE: "ROLE_",
  PERMISSION: "PERMISSION_",
  EMPLOYEE: "EMPLOYEE_",
} as const

/**
 * Supported scope values for security activity-log queries.
 */
export const SECURITY_QUERY_SCOPE = {
  ALL: "all",
  ME: "me",
} as const

/**
 * Union type of all supported security query scopes.
 */
export type ISecurityQueryScope = (typeof SECURITY_QUERY_SCOPE)[keyof typeof SECURITY_QUERY_SCOPE]

/**
 * Shared query-key segments for React Query caches in the security module.
 */
export const SECURITY_QUERY_KEY = {
  ROOT: "security",
  SUMMARY: "summary",
  LOCKED_ACCOUNTS: "locked-accounts",
  LOGS: "logs",
  DETAIL: "detail",
  ROLES: "roles",
  PERMISSIONS: "permissions",
  EMPLOYEES: "employees",
} as const

/**
 * Maps security categories to UI badge variants.
 */
export const SECURITY_CATEGORY_VARIANTS: Record<string, ISecurityBadgeVariant> = {
  [SECURITY_ACTIVITY_CATEGORY.SECURITY]: "danger",
  [SECURITY_ACTIVITY_CATEGORY.ROLE]: "warning",
  [SECURITY_ACTIVITY_CATEGORY.PERMISSION]: "warning",
  [SECURITY_ACTIVITY_CATEGORY.EMPLOYEE]: "info",
} as const

/**
 * Resolves the UI badge variant for a security activity category.
 */
export function getSecurityCategoryVariant(category: string): ISecurityBadgeVariant {
  switch (category) {
    case SECURITY_ACTIVITY_CATEGORY.SECURITY:
      return "danger"
    case SECURITY_ACTIVITY_CATEGORY.ROLE:
    case SECURITY_ACTIVITY_CATEGORY.PERMISSION:
      return "warning"
    case SECURITY_ACTIVITY_CATEGORY.EMPLOYEE:
      return "info"
    default:
      return "neutral"
  }
}

/**
 * Tabs available in the users-management screen.
 */
export const USERS_MANAGEMENT_TABS = {
  ALL: "all",
  LOCKED: "locked",
} as const

/**
 * Union type of all users-management tab keys.
 */
export type IUsersManagementTab = (typeof USERS_MANAGEMENT_TABS)[keyof typeof USERS_MANAGEMENT_TABS]
