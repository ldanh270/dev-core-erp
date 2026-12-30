/** Configurable role definition assigned to project members. */
export interface IProjectRole {
  id: string
  projectId: string
  name: string
  code: string
  allowedTaskTrackers: string[]
  createdAt: string
  updatedAt: string
}

export interface ICreateProjectRoleDto {
  name: string
  allowedTaskTrackers?: string[]
}

export interface IUpdateProjectRoleDto {
  name?: string
  allowedTaskTrackers?: string[]
}
