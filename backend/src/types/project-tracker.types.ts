/**
 * ProjectTracker domain entity.
 */
export interface IProjectTracker {
  id: string
  projectId: string
  name: string
  code: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

/**
 * DTO for creating a project tracker.
 */
export interface ICreateProjectTrackerDto {
  name: string
  isActive?: boolean
}

/**
 * DTO for updating a project tracker.
 */
export interface IUpdateProjectTrackerDto {
  name?: string
  isActive?: boolean
}

/**
 * Repository interface for project tracker operations.
 */
export interface IProjectTrackerRepository {
  list(projectId: string): Promise<IProjectTracker[]>
  findById(id: string): Promise<IProjectTracker | null>
  create(
    projectId: string,
    data: ICreateProjectTrackerDto & { code: string },
  ): Promise<IProjectTracker>
  update(
    id: string,
    data: IUpdateProjectTrackerDto & { code?: string },
  ): Promise<IProjectTracker | null>
  delete(id: string): Promise<void>
  createMany(
    projectId: string,
    trackers: Array<{ name: string; code: string; isActive: boolean }>,
  ): Promise<void>
}

/**
 * Service interface for project tracker business logic.
 */
export interface IProjectTrackerService {
  list(projectId: string): Promise<IProjectTracker[]>
  create(projectId: string, data: ICreateProjectTrackerDto): Promise<IProjectTracker>
  update(
    projectId: string,
    id: string,
    data: IUpdateProjectTrackerDto,
  ): Promise<IProjectTracker | null>
  delete(projectId: string, id: string): Promise<void>
}
