import { SORT_ORDER } from "@/configs/system/db.config.ts"

/**
 * Domain interface representing a Permission.
 */
export interface IPermission {
  id: string
  name: string
  code: string
  module: string
  description: string | null
  isActive: boolean
  isSystem: boolean
  createdAt: Date
  updatedAt: Date
  createdBy: string | null
  updatedBy: string | null
  deletedAt: Date | null
}

/**
 * DTO for creating a new Permission.
 */
export interface ICreatePermissionDto {
  name: string
  code: string
  module: string
  description?: string | null
  createdBy?: string
}

/**
 * DTO for updating an existing Permission.
 */
export interface IUpdatePermissionDto {
  name?: string
  code?: string
  module?: string
  description?: string | null
  isActive?: boolean
  updatedBy?: string
}

/**
 * Query parameters structure for listing permissions.
 */
export interface IPermissionListQuery {
  page?: number
  limit?: number
  search?: string
  module?: string
  sortBy?: "name" | "code" | "module" | "createdAt"
  sortOrder?: (typeof SORT_ORDER)[keyof typeof SORT_ORDER]
}

/**
 * DTO for a paginated list of permissions.
 */
export interface IPaginatedPermissionsDto {
  data: IPermission[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

/**
 * Interface boundary for Permission repository database queries.
 */
export interface IPermissionRepository {
  listPermissionsPaginated(query: IPermissionListQuery): Promise<IPaginatedPermissionsDto>
  findById(id: string): Promise<IPermission | null>
  findByCode(code: string, includeSoftDeleted?: boolean): Promise<IPermission | null>
  createPermission(data: ICreatePermissionDto): Promise<IPermission>
  updatePermission(id: string, data: IUpdatePermissionDto): Promise<IPermission | null>
  deletePermission(id: string, actorId: string): Promise<boolean>
  countRoleAssignments(id: string): Promise<number>
}

/**
 * Interface boundary for Permission service business logic.
 */
export interface IPermissionService {
  listPermissions(query: IPermissionListQuery): Promise<IPaginatedPermissionsDto>
  getPermission(id: string): Promise<IPermission | null>
  createPermission(data: ICreatePermissionDto & { actorId: string }): Promise<IPermission>
  updatePermission(
    id: string,
    data: IUpdatePermissionDto & { actorId: string },
  ): Promise<IPermission | null>
  deletePermission(id: string, actorId: string): Promise<boolean>
}
