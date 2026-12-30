import { CUSTOM_QUERY_TYPE } from "@/configs/entities/project.config.ts"

/** Union of supported saved custom query view types (`GANTT`, `ISSUES`, etc.). */
export type CustomQueryType = (typeof CUSTOM_QUERY_TYPE)[keyof typeof CUSTOM_QUERY_TYPE]

export interface ICustomQuery {
  id: string
  name: string
  type: string
  projectId: string | null
  employeeId: string
  queryData: string
  createdAt: Date
  updatedAt: Date
}

export interface ICreateCustomQueryDto {
  name: string
  type?: string
  projectId?: string | null
  queryData: string
}

export interface ICustomQueryRepository {
  findByEmployee(
    employeeId: string,
    projectId?: string | null,
    type?: CustomQueryType,
  ): Promise<ICustomQuery[]>
  findById(id: string): Promise<ICustomQuery | null>
  create(data: ICreateCustomQueryDto & { employeeId: string }): Promise<ICustomQuery>
  delete(id: string): Promise<boolean>
}

export interface ICustomQueryService {
  getQueries(
    employeeId: string,
    projectId?: string | null,
    type?: CustomQueryType,
  ): Promise<ICustomQuery[]>
  saveQuery(data: ICreateCustomQueryDto, employeeId: string): Promise<ICustomQuery>
  deleteQuery(id: string, employeeId: string): Promise<boolean>
}
