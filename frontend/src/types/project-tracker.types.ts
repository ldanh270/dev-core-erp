/** Configurable issue/task tracker category inside a project (e.g. Feature, Bug, Support). */
export interface IProjectTracker {
  id: string
  projectId: string
  name: string
  code: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ICreateProjectTrackerDto {
  name: string
  isActive?: boolean
}

export interface IUpdateProjectTrackerDto {
  name?: string
  isActive?: boolean
}
