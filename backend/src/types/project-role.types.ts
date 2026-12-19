/**
 * ProjectRole domain entity.
 */
export interface IProjectRole {
  id: string
  projectId: string
  name: string
  code: string
  allowedTaskTrackers: string[]
  createdAt: Date
  updatedAt: Date
}

/**
 * DTO for creating a project role.
 */
export interface ICreateProjectRoleDto {
  name: string
  allowedTaskTrackers?: string[]
}

/**
 * DTO for updating a project role.
 */
export interface IUpdateProjectRoleDto {
  name?: string
  allowedTaskTrackers?: string[]
}

/**
 * Repository interface for project role operations.
 */
export interface IProjectRoleRepository {
  list(projectId: string): Promise<IProjectRole[]>
  findById(id: string): Promise<IProjectRole | null>
  findByCode(projectId: string, code: string): Promise<IProjectRole | null>
  create(projectId: string, data: ICreateProjectRoleDto & { code: string }): Promise<IProjectRole>
  update(id: string, data: IUpdateProjectRoleDto & { code?: string }): Promise<IProjectRole | null>
  delete(id: string): Promise<void>
  createMany(
    projectId: string,
    roles: Array<{ name: string; code: string; allowedTaskTrackers: string[] }>,
  ): Promise<void>
}

/**
 * Service interface for project role business logic.
 */
export interface IProjectRoleService {
  list(projectId: string): Promise<IProjectRole[]>
  create(projectId: string, data: ICreateProjectRoleDto): Promise<IProjectRole>
  update(projectId: string, id: string, data: IUpdateProjectRoleDto): Promise<IProjectRole | null>
  delete(projectId: string, id: string): Promise<void>
}
