import apiClient from "@/lib/api-client"

interface IApiResponse<T> {
  data: T
  error: { message: string; code?: string } | null
}

/** Persisted per-user custom filter query returned by the backend custom-query API. */
export interface ICustomQuery {
  id: string
  name: string
  type: string
  projectId: string | null
  employeeId: string
  queryData: string
  createdAt: string
  updatedAt: string
}

export const customQueryApi = {
  list: async (projectId?: string, type: string = "gantt"): Promise<ICustomQuery[]> => {
    const response = await apiClient.get<IApiResponse<ICustomQuery[]>>("/custom-queries", {
      params: { projectId, type },
    })
    return response.data.data
  },

  create: async (data: {
    name: string
    type?: string
    projectId?: string | null
    queryData: string
  }): Promise<ICustomQuery> => {
    const response = await apiClient.post<IApiResponse<ICustomQuery>>("/custom-queries", data)
    return response.data.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete<IApiResponse<null>>(`/custom-queries/${id}`)
  },
}
