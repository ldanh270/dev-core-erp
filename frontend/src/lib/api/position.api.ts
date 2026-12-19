import apiClient from "@/lib/api-client"

/**
 * Position domain entity interface.
 */
export interface IPosition {
  id: string
  name: string
  code: string
  description: string | null
  allowedTaskTrackers: string[]
  allowedApplicationTypes: string[]
  createdAt: string
  updatedAt: string
}

/**
 * ProjectPositionRule interface mapping allowed trackers to positions per project.
 */
export interface IProjectPositionRule {
  id: string
  projectId: string
  positionId: string
  allowedTaskTrackers: string[]
  allowedApplicationTypes: string[]
  createdAt: string
  updatedAt: string
  position?: IPosition
}

/**
 * DTO to create a new position.
 */
export interface ICreatePositionDto {
  name: string
  code: string
  description?: string
  allowedTaskTrackers?: string[]
  allowedApplicationTypes?: string[]
}

/**
 * DTO to update an existing position.
 */
export interface IUpdatePositionDto {
  name?: string
  code?: string
  description?: string | null
  allowedTaskTrackers?: string[]
  allowedApplicationTypes?: string[]
}

/**
 * DTO containing allowed configuration parameters for a position within a project.
 */
export interface IProjectPositionRuleDto {
  positionId: string
  allowedTaskTrackers: string[]
  allowedApplicationTypes: string[]
}

interface IApiResponse<T> {
  data: T
  error: { message: string; code?: string } | null
}

/**
 * API client endpoints for Position management.
 */
export const positionApi = {
  /**
   * Retrieves all organizational positions.
   */
  list: async (): Promise<IPosition[]> => {
    const response = await apiClient.get<IApiResponse<IPosition[]>>("/positions")
    return response.data.data
  },

  /**
   * Retrieves a single position by ID.
   */
  getOne: async (id: string): Promise<IPosition> => {
    const response = await apiClient.get<IApiResponse<IPosition>>(`/positions/${id}`)
    return response.data.data
  },

  /**
   * Submits request to create a new position.
   */
  create: async (data: ICreatePositionDto): Promise<IPosition> => {
    const response = await apiClient.post<IApiResponse<IPosition>>("/positions", data)
    return response.data.data
  },

  /**
   * Submits request to update an existing position.
   */
  update: async (id: string, data: IUpdatePositionDto): Promise<IPosition> => {
    const response = await apiClient.put<IApiResponse<IPosition>>(`/positions/${id}`, data)
    return response.data.data
  },

  /**
   * Submits request to delete/deactivate a position.
   */
  delete: async (id: string): Promise<IPosition> => {
    const response = await apiClient.delete<IApiResponse<IPosition>>(`/positions/${id}`)
    return response.data.data
  },

  /**
   * Retrieves all position rules configured for a project.
   */
  listProjectRules: async (projectId: string): Promise<IProjectPositionRule[]> => {
    const response = await apiClient.get<IApiResponse<IProjectPositionRule[]>>(
      `/positions/projects/${projectId}/position-rules`,
    )
    return response.data.data
  },

  /**
   * Submits batch update to configure position rules inside a project.
   */
  saveProjectRules: async (
    projectId: string,
    rules: IProjectPositionRuleDto[],
  ): Promise<IProjectPositionRule[]> => {
    const response = await apiClient.post<IApiResponse<IProjectPositionRule[]>>(
      `/positions/projects/${projectId}/position-rules`,
      { rules },
    )
    return response.data.data
  },
}
