import apiClient from "@/lib/api-client"
import type {
  ICreateProjectTrackerDto,
  IProjectTracker,
  IUpdateProjectTrackerDto,
} from "@/types/project-tracker.types"

interface IApiResponse<T> {
  data: T
  error: { message: string; code?: string } | null
  status?: string
}

/**
 * API client endpoints for Project Trackers (project-scoped request types).
 */
export const projectTrackerApi = {
  /**
   * Lists all trackers configured in a project.
   */
  list: async (projectId: string): Promise<IProjectTracker[]> => {
    const response = await apiClient.get<IApiResponse<IProjectTracker[]>>(
      `/projects/${projectId}/trackers`,
    )
    return response.data.data
  },

  /**
   * Creates a new custom project tracker.
   */
  create: async (projectId: string, data: ICreateProjectTrackerDto): Promise<IProjectTracker> => {
    const response = await apiClient.post<IApiResponse<IProjectTracker>>(
      `/projects/${projectId}/trackers`,
      data,
    )
    return response.data.data
  },

  /**
   * Updates an existing project tracker.
   */
  update: async (
    projectId: string,
    id: string,
    data: IUpdateProjectTrackerDto,
  ): Promise<IProjectTracker> => {
    const response = await apiClient.patch<IApiResponse<IProjectTracker>>(
      `/projects/${projectId}/trackers/${id}`,
      data,
    )
    return response.data.data
  },

  /**
   * Deactivates/deletes a project tracker.
   */
  delete: async (projectId: string, id: string): Promise<void> => {
    await apiClient.delete<IApiResponse<null>>(`/projects/${projectId}/trackers/${id}`)
  },
}
