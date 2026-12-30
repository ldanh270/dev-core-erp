/** Canonical RBAC security audit actions recorded in `AuthorizationAuditLog`. */
export const AUDIT_ACTIONS = [
  "ROLE_ASSIGNED",
  "ROLE_REVOKED",
  "ROLE_REPLACED",
  "PERMISSION_ASSIGNED",
  "PERMISSION_REVOKED",
  "PERMISSION_REPLACED",
  "ROLE_CREATED",
  "ROLE_UPDATED",
  "ROLE_DELETED",
  "PERMISSION_CREATED",
  "PERMISSION_UPDATED",
  "PERMISSION_DELETED",
  "EMPLOYEE_DEACTIVATED",
  "EMPLOYEE_DELETED",
  "PART_TIME_SHIFTS_ASSIGNED",
] as const

export type AuditAction = (typeof AUDIT_ACTIONS)[number]

export interface IAuthorizationAuditLog {
  id: string
  actorId: string | null
  targetEmployeeId: string | null
  targetRoleId: string | null
  targetPermissionId: string | null
  action: string
  oldValue: unknown | null
  newValue: unknown | null
  metadata: unknown | null
  createdAt: Date
  actor?: { fullName: string } | null
  targetEmployee?: { fullName: string } | null
}

export interface ICreateAuditLogDto {
  actorId?: string | null
  targetEmployeeId?: string | null
  targetRoleId?: string | null
  targetPermissionId?: string | null
  action: AuditAction
  oldValue?: unknown | null
  newValue?: unknown | null
  metadata?: unknown | null
}

export interface IAuditLogQuery {
  page?: number
  limit?: number
  actorId?: string
  targetEmployeeId?: string
  targetRoleId?: string
  action?: string
  actionType?: string
  category?: string
  search?: string
  fromDate?: string
  toDate?: string
}

export interface IPaginatedAuditLogsDto {
  data: IAuthorizationAuditLog[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export interface IAuditRepository {
  createLog(data: ICreateAuditLogDto): Promise<IAuthorizationAuditLog>
  findLogById(id: string): Promise<IAuthorizationAuditLog | null>
  listLogsPaginated(query: IAuditLogQuery): Promise<IPaginatedAuditLogsDto>
  listLogsByEmployeeId(
    employeeId: string,
    query: Omit<IAuditLogQuery, "targetEmployeeId">,
  ): Promise<IPaginatedAuditLogsDto>
  listLogsByRoleId(
    roleId: string,
    query: Omit<IAuditLogQuery, "targetRoleId">,
  ): Promise<IPaginatedAuditLogsDto>
}

export interface IAuditService {
  log(event: ICreateAuditLogDto): Promise<void>
  getLogById(id: string): Promise<IAuthorizationAuditLog | null>
  listLogs(query: IAuditLogQuery): Promise<IPaginatedAuditLogsDto>
  listLogsByEmployee(
    employeeId: string,
    query: Omit<IAuditLogQuery, "targetEmployeeId">,
  ): Promise<IPaginatedAuditLogsDto>
  listLogsByRole(
    roleId: string,
    query: Omit<IAuditLogQuery, "targetRoleId">,
  ): Promise<IPaginatedAuditLogsDto>
}
