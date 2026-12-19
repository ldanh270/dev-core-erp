export interface IProjectTaskStatus {
  id: string
  projectId: string
  name: string
  color: string
  order: number
  isDefault: boolean
  isCompleted: boolean
  createdAt: string
  updatedAt: string
}

export interface ICreateProjectTaskStatusDto {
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
