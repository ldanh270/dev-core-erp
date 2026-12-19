import apiClient from "@/lib/api-client"
import type {
  ICreateProjectRoleDto,
  IProjectRole,
  IUpdateProjectRoleDto,
} from "@/types/project-role.types"

interface IApiResponse<T> {
  data: T
  error: { message: string; code?: string } | null
  status?: string
}

/**
 * API client endpoints for Project Roles (custom member permissions/trackers rules).
 */
export const projectRoleApi = {
  /**
   * Lists all roles configured in a project.
   */
  list: async (projectId: string): Promise<IProjectRole[]> => {
    const response = await apiClient.get<IApiResponse<IProjectRole[]>>(
      `/projects/${projectId}/roles`,
    )
    return response.data.data
  },

  /**
   * Creates a new custom project role.
   */
  create: async (projectId: string, data: ICreateProjectRoleDto): Promise<IProjectRole> => {
    const response = await apiClient.post<IApiResponse<IProjectRole>>(
      `/projects/${projectId}/roles`,
      data,
    )
    return response.data.data
  },

  /**
   * Updates an existing project role.
   */
  update: async (
    projectId: string,
    id: string,
    data: IUpdateProjectRoleDto,
  ): Promise<IProjectRole> => {
    const response = await apiClient.patch<IApiResponse<IProjectRole>>(
      `/projects/${projectId}/roles/${id}`,
      data,
    )
    return response.data.data
  },

  /**
   * Deletes a project role.
   */
  delete: async (projectId: string, id: string): Promise<void> => {
    await apiClient.delete<IApiResponse<null>>(`/projects/${projectId}/roles/${id}`)
  },
}
