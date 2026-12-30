/** Authentication activity log record displayed in personal and admin login history views. */
export interface IActivityLogItem {
  id: string
  employeeId?: string | null
  employeeName?: string | null
  category: string
  actionType: string
  ipAddress?: string | null
  details?: string | null
  createdAt: string
}

export interface IActivityLogQuery {
  employeeId?: string
  search?: string
  category?: string
  actionType?: string
  fromDate?: string
  toDate?: string
  page?: number
  limit?: number
}

export interface IPaginatedActivityLogsDto {
  data: IActivityLogItem[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export interface ISecuritySummaryDto {
  lockedAccountsCount: number
  failedLoginsToday: number
  successfulLoginsToday: number
  recentSecurityEvents: IActivityLogItem[]
  recentRoleEvents: IActivityLogItem[]
}

export interface ILockedAccountItem {
  employeeId: string
  employeeName: string
  email: string
  failedLoginCount: number
  lockedUntil: string | null
}

export interface IPermission {
  id: string
  name: string
  code: string
  module: string
  description: string | null
  isSystem: boolean
  createdAt: string
  updatedAt: string
}

export interface IRole {
  id: string
  name: string
  description: string | null
  isSystem: boolean
  isActive: boolean
  isDefault: boolean
  createdAt: string
  updatedAt: string
  permissionsCount?: number
  employeesCount?: number
}
