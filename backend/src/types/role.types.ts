import { SORT_ORDER } from "@/configs/system/db.config.ts"

import { Prisma } from "@prisma/client"

import { IPermission } from "./permission.types.ts"

/**
 * Domain interface representing an AppRole.
 */
export interface IAppRole {
  id: string
  name: string
  description: string | null
  isSystem: boolean
  isActive: boolean
  isDefault: boolean
  createdAt: Date
  updatedAt: Date
  createdBy: string | null
  updatedBy: string | null
  deletedAt: Date | null
  permissionsCount?: number
  employeesCount?: number
}

/**
 * DTO for creating a new Role.
 */
export interface ICreateRoleDto {
  name: string
  description?: string | null
  createdBy?: string
  isDefault?: boolean
}

/**
 * DTO for updating an existing Role.
 */
export interface IUpdateRoleDto {
  name?: string
  description?: string | null
  isActive?: boolean
  updatedBy?: string
  isDefault?: boolean
}

/**
 * Query parameters structure for listing roles.
 */
export interface IRoleListQuery {
  page?: number
  limit?: number
  search?: string
  isActive?: boolean
  sortBy?: "name" | "isActive" | "createdAt" | "updatedAt"
  sortOrder?: (typeof SORT_ORDER)[keyof typeof SORT_ORDER]
}

/**
 * DTO for a paginated list of roles.
 */
export interface IPaginatedRolesDto {
  data: IAppRole[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

/**
 * Interface boundary for Role repository database queries.
 */
export interface IRoleRepository {
  listRolesPaginated(query: IRoleListQuery): Promise<IPaginatedRolesDto>
  findById(id: string): Promise<IAppRole | null>
  findActiveByIds(ids: string[]): Promise<IAppRole[]>
  findByName(name: string, includeSoftDeleted?: boolean): Promise<IAppRole | null>
  createRole(data: ICreateRoleDto): Promise<IAppRole>
  updateRole(id: string, data: IUpdateRoleDto): Promise<IAppRole | null>
  deleteRole(id: string, actorId: string): Promise<boolean>
  countEmployeeAssignments(id: string): Promise<number>
  countPermissionAssignments(id: string): Promise<number>
  countRemainingAdminUsers(roleId: string, tx?: Prisma.TransactionClient): Promise<number>
  /** Find permissions assigned to a role */
  findPermissionsByRoleId(roleId: string): Promise<IPermission[]>
  /** Assign a permission to a role (Idempotent) */
  assignPermission(
    roleId: string,
    permissionId: string,
    actorId?: string,
  ): Promise<{ success: boolean; created: boolean }>
  /** Revoke a permission from a role (Idempotent) */
  revokePermission(roleId: string, permissionId: string): Promise<boolean>
  /** Bulk replace role permissions inside a transaction */
  updatePermissions(roleId: string, permissionIds: string[], actorId?: string): Promise<void>
  /** Looks up an active, non-deleted permission by ID for role assignment validation. */
  findActivePermissionById(permissionId: string): Promise<{ id: string; code: string } | null>
  /** Looks up any non-deleted permission by ID for protected-permission revocation checks. */
  findPermissionById(permissionId: string): Promise<{ id: string; code: string } | null>
  /** Batch-validates active, non-deleted permission IDs for bulk role permission replacement. */
  findActivePermissionsByIds(permissionIds: string[]): Promise<Array<{ id: string; code: string }>>
}

/**
 * Interface boundary for Role service business logic.
 */
export interface IRoleService {
  listRoles(query: IRoleListQuery): Promise<IPaginatedRolesDto>
  getRole(id: string): Promise<IAppRole | null>
  createRole(data: ICreateRoleDto & { actorId: string }): Promise<IAppRole>
  updateRole(id: string, data: IUpdateRoleDto & { actorId: string }): Promise<IAppRole | null>
  deleteRole(id: string, actorId: string): Promise<boolean>
  /** Find permissions assigned to a role */
  getRolePermissions(roleId: string): Promise<IPermission[]>
  /** Assign a permission to a role */
  assignPermission(
    roleId: string,
    permissionId: string,
    actorId?: string,
  ): Promise<{ success: boolean; created: boolean }>
  /** Revoke a permission from a role */
  revokePermission(roleId: string, permissionId: string, actorId?: string): Promise<boolean>
  /** Bulk replace role permissions */
  updatePermissions(roleId: string, permissionIds: string[], actorId?: string): Promise<void>
}
