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
 * Maps activity actions to UI badge variants for security screens.
 */
export const ACTIVITY_ACTION_VARIANTS: Record<
  string,
  "success" | "danger" | "warning" | "neutral" | "info"
> = {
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
 * Maps activity actions to Vietnamese UI labels.
 */
export const ACTIVITY_ACTION_LABELS: Record<string, string> = {
  LOGIN: "Đăng nhập",
  LOGOUT: "Đăng xuất",
  FAILED_LOGIN: "Đăng nhập thất bại",
  ACCOUNT_LOCKED: "Khóa tài khoản",
  ACCOUNT_UNLOCKED: "Mở khóa tài khoản",
  ROLE_ASSIGNED: "Cấp vai trò",
  ROLE_REVOKED: "Thu hồi vai trò",
  password_changed: "Đổi mật khẩu",
  // Audit Types
  ROLE_REPLACED: "Cập nhật vai trò",
  PERMISSION_ASSIGNED: "Cấp quyền",
  PERMISSION_REVOKED: "Thu hồi quyền",
  PERMISSION_REPLACED: "Cập nhật quyền",
  ROLE_CREATED: "Tạo vai trò",
  ROLE_UPDATED: "Cập nhật vai trò",
  ROLE_DELETED: "Xóa vai trò",
  PERMISSION_CREATED: "Tạo quyền",
  PERMISSION_UPDATED: "Cập nhật quyền",
  PERMISSION_DELETED: "Xóa quyền",
  EMPLOYEE_DEACTIVATED: "Vô hiệu hóa nhân viên",
  EMPLOYEE_DELETED: "Xóa nhân viên",
  PART_TIME_SHIFTS_ASSIGNED: "Phân ca làm việc",
} as const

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
export const SECURITY_CATEGORY_VARIANTS: Record<
  string,
  "success" | "danger" | "warning" | "neutral" | "info"
> = {
  [SECURITY_ACTIVITY_CATEGORY.SECURITY]: "danger",
  [SECURITY_ACTIVITY_CATEGORY.ROLE]: "warning",
  [SECURITY_ACTIVITY_CATEGORY.PERMISSION]: "warning",
  [SECURITY_ACTIVITY_CATEGORY.EMPLOYEE]: "info",
} as const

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
