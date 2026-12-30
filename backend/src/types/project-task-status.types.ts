/** Domain projection representing one configurable task workflow status inside a project. */
export interface IProjectTaskStatus {
  id: string
  projectId: string
  name: string
  color: string
  order: number
  isDefault: boolean
  isCompleted: boolean
  createdAt: Date
  updatedAt: Date
}

export interface ICreateProjectTaskStatusDto {
  projectId: string
  name: string
  color?: string
  order?: number
  isDefault?: boolean
  isCompleted?: boolean
}

export interface IUpdateProjectTaskStatusDto {
  name?: string
  color?: string
  order?: number
  isDefault?: boolean
  isCompleted?: boolean
}

export interface IProjectTaskStatusRepository {
  findById(id: string): Promise<IProjectTaskStatus | null>
  findByProjectAndName(projectId: string, name: string): Promise<IProjectTaskStatus | null>
  listByProjectId(projectId: string): Promise<IProjectTaskStatus[]>
  create(data: ICreateProjectTaskStatusDto): Promise<IProjectTaskStatus>
  update(id: string, data: IUpdateProjectTaskStatusDto): Promise<IProjectTaskStatus | null>
  delete(id: string): Promise<boolean>
  findDefaultStatus(projectId: string): Promise<IProjectTaskStatus | null>
  clearDefaultStatus(projectId: string): Promise<void>
  getMaxOrder(projectId: string): Promise<number>
}

export interface IProjectTaskStatusService {
  getStatus(id: string, userId: string): Promise<IProjectTaskStatus | null>
  listStatuses(projectId: string, userId: string): Promise<IProjectTaskStatus[]>
  createStatus(data: ICreateProjectTaskStatusDto, userId: string): Promise<IProjectTaskStatus>
  updateStatus(
    id: string,
    data: IUpdateProjectTaskStatusDto,
    userId: string,
  ): Promise<IProjectTaskStatus | null>
  deleteStatus(id: string, fallbackStatusId: string | undefined, userId: string): Promise<boolean>
  createDefaultStatuses(projectId: string): Promise<IProjectTaskStatus[]>
}
