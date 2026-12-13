import { Request } from "express"

export interface IAuthenticatedRequest extends Request {
  user: {
    empId: string
    username: string
  }
}

export interface IJwtPayload {
  empId: string
  username: string
  version?: number
  iat?: number
  exp?: number
}
/**
 * Data Transfer Object for Login request
 */
export interface ILoginDto {
  username: string
  password: string
}

/**
 * Data Transfer Object for Forgot Password request
 */
export interface IForgotPasswordDto {
  email: string
}

/**
 * Data Transfer Object for Change Password request
 */
export interface IChangePasswordDto {
  oldPassword: string
  newPassword: string
}

/**
 * Data Transfer Object for Reset Password request
 */
export interface IResetPasswordDto {
  token: string
  newPassword: string
}

/**
 * Data Transfer Object for Token Validation request
 */
export interface IValidateResetTokenDto {
  token: string
}

/**
 * Data Transfer Object for successful authentication response
 */
export interface IAuthResponseDto {
  employee: {
    id: string
    username: string
    email: string
    fullName: string
    roles: string[]
    permissions: string[]
    personalEmployeeId: string | null
    personalEmployee: {
      id: string
      fullName: string
      email: string
    } | null
  }
}

export interface IRefreshTokenDocument {
  id: string
  employeeId: string
  tokenHash: string
  expiresAt: Date
  createdAt: Date
  revokedAt: Date | null
}

export interface IRefreshResultDto {
  employee: IAuthResponseDto["employee"]
}

/**
 * Data Transfer Object for logout response
 */
export interface ILogoutResponseDto {
  message: string
}

/**
 * Data Transfer Object for generic authentication message response
 */
export interface IGenericAuthResponseDto {
  message: string
}

/**
 * Data Transfer Object for token validation response
 */
export interface ITokenValidationResponseDto {
  isValid: boolean
  message?: string
}

/**
 * Interface for Activity Log item
 */
export interface IActivityLogItem {
  id: string
  employeeId?: string | null
  employeeName?: string | null
  category: string
  actionType: string
  ipAddress?: string | null
  details?: Record<string, unknown>
  createdAt: Date
}

/**
 * Filter for Activity Logs
 */
export interface IActivityLogQuery {
  employeeId?: string
  category?: string
  actionType?: string
  fromDate?: Date
  toDate?: Date
  page?: number
  limit?: number
}

/**
 * Paginated response for Activity Logs
 */
export interface IPaginatedActivityLogsDto {
  data: IActivityLogItem[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

/**
 * Interface for Locked Account item
 */
export interface ILockedAccountItem {
  employeeId: string
  employeeName: string
  email: string
  failedLoginCount: number
  lockedUntil: Date | null
}

/**
 * Interface for Security Dashboard Summary
 */
export type SecurityTimeRange = "today" | "7days" | "30days" | "all"

export interface ISecuritySummaryDto {
  lockedAccountsCount: number
  failedLoginsToday: number
  successfulLoginsToday: number
  recentSecurityEvents: IActivityLogItem[]
  recentRoleEvents: IActivityLogItem[]
}

/**
 * Internal interface for Employee document used in auth logic
 */
export interface IAuthEmployeeDocument {
  id: string
  username: string
  email: string
  fullName: string
  passwordHash: string
  status: string
  lockedUntil?: Date | null
  failedLoginCount: number
  lastLoginAt?: Date | null
}

/**
 * Interface for Authentication Repository (Data Access Layer)
 */
export interface IAuthRepository {
  /**
   * Finds an employee by ID, including the password hash
   */
  findById(id: string): Promise<IAuthEmployeeDocument | null>

  /**
   * Finds an employee by identifier (username or email), including the password hash
   */
  findAuthByIdentifier(identifier: string): Promise<IAuthEmployeeDocument | null>

  /**
   * Finds an employee by email
   */
  findAuthByEmail(email: string): Promise<IAuthEmployeeDocument | null>

  /**
   * Finds a pending password reset request by employee ID
   */
  findPendingRequestByEmployeeId(employeeId: string): Promise<unknown | null>

  /**
   * Finds a pending password reset request by token
   */
  findResetRequestByToken(token: string): Promise<unknown | null>

  /**
   * Invalidates all pending password reset requests for a user
   */
  invalidateAllPendingRequests(employeeId: string): Promise<void>

  /**
   * Creates a new password reset request
   */
  createResetRequest(data: { employeeId: string; token: string; expiresAt: Date }): Promise<void>

  /**
   * Updates the status of a password reset request
   */
  updateResetRequestStatus(requestId: string, status: string): Promise<void>

  /**
   * Creates a new refresh token
   */
  createRefreshToken(data: {
    employeeId: string
    tokenHash: string
    expiresAt: Date
  }): Promise<void>

  /**
   * Finds a refresh token by hash
   */
  findRefreshTokenByHash(tokenHash: string): Promise<IRefreshTokenDocument | null>

  /**
   * Revokes a specific refresh token
   */
  revokeRefreshToken(id: string): Promise<void>

  /**
   * Revokes all refresh tokens for a user
   */
  revokeAllUserRefreshTokens(employeeId: string): Promise<void>

  /**
   * Updates employee authentication fields
   */
  updateAuthEmployee(empId: string, data: Partial<IAuthEmployeeDocument>): Promise<void>

  /**
   * Logs an activity to the database
   */
  logActivity(data: {
    empId?: string
    category: "AUTH" | "ROLE" | "SECURITY"
    actionType:
      | "LOGIN"
      | "LOGOUT"
      | "FAILED_LOGIN"
      | "ROLE_ASSIGNED"
      | "ROLE_REVOKED"
      | "ACCOUNT_LOCKED"
      | "ACCOUNT_UNLOCKED"
      | "TOKEN_REUSE_DETECTED"
    ipAddress?: string
    timestamp: Date
    details?: string
  }): Promise<void>

  /**
   * Lists activity logs with pagination and filters
   */
  listActivityLogs(query: IActivityLogQuery): Promise<IPaginatedActivityLogsDto>

  /**
   * Gets a single activity log by ID
   */
  getActivityLogById(id: string): Promise<IActivityLogItem | null>

  /**
   * Gets a single activity log by ID scoped to one employee
   */
  getActivityLogByIdForEmployee(id: string, employeeId: string): Promise<IActivityLogItem | null>

  /**
   * Gets all currently locked employees
   */
  getLockedEmployees(): Promise<ILockedAccountItem[]>

  /**
   * Unlocks an employee account
   */
  unlockEmployee(empId: string): Promise<void>

  /**
   * Counts logs by type within a time range
   */
  countActivityLogs(
    category: "AUTH" | "ROLE" | "SECURITY",
    actionType: string,
    timeRange?: SecurityTimeRange,
  ): Promise<number>

  /**
   * Gets recent activity logs by category
   */
  getRecentLogsByCategory(
    category: "AUTH" | "ROLE" | "SECURITY",
    limit: number,
  ): Promise<IActivityLogItem[]>
}

/**
 * Interface for Authentication Service (Business Logic Layer)
 */
export interface IAuthService {
  /**
   * Authenticates a user and returns a token
   */
  login(
    data: ILoginDto,
    ipAddress?: string,
  ): Promise<
    IAuthResponseDto & { accessToken: string; refreshToken: string; refreshExpiresAt: Date }
  >

  /**
   * Refreshes access token using refresh token
   */
  refresh(
    rawRefreshToken: string,
  ): Promise<
    IRefreshResultDto & { accessToken: string; refreshToken: string; refreshExpiresAt: Date }
  >

  /**
   * Gets the currently authenticated user's information
   */
  getMe(empId: string): Promise<IAuthResponseDto["employee"]>

  /**
   * Processes a logout for a user
   */
  logout(empId: string, rawRefreshToken?: string, ipAddress?: string): Promise<ILogoutResponseDto>

  /**
   * Processes a forgot password request
   */
  forgotPassword(data: IForgotPasswordDto): Promise<IGenericAuthResponseDto>

  /**
   * Validates a password reset token
   */
  validateResetToken(data: IValidateResetTokenDto): Promise<ITokenValidationResponseDto>

  /**
   * Resets a user's password using a token
   */
  resetPassword(data: IResetPasswordDto): Promise<IGenericAuthResponseDto>

  /**
   * Changes a user's password (requires current password)
   */
  changePassword(empId: string, data: IChangePasswordDto): Promise<IGenericAuthResponseDto>

  /**
   * Gets activity logs
   */
  getActivityLogs(query: IActivityLogQuery): Promise<IPaginatedActivityLogsDto>

  /**
   * Gets activity logs of current user
   */
  getMyActivityLogs(empId: string, query: IActivityLogQuery): Promise<IPaginatedActivityLogsDto>

  /**
   * Gets activity log detail
   */
  getActivityLogDetail(id: string): Promise<IActivityLogItem | null>

  /**
   * Gets activity log detail for current user only
   */
  getMyActivityLogDetail(empId: string, id: string): Promise<IActivityLogItem | null>

  /**
   * Gets security dashboard summary
   */
  getSecuritySummary(timeRange?: SecurityTimeRange): Promise<ISecuritySummaryDto>

  /**
   * Gets locked accounts
   */
  getLockedAccounts(): Promise<ILockedAccountItem[]>

  /**
   * Unlocks an account
   */
  unlockAccount(empId: string, actorId: string, ipAddress?: string): Promise<void>
}
