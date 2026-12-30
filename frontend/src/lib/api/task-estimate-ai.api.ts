import apiClient from "@/lib/api-client"

interface IApiResponse<T> {
  data: T
  error: { message: string; code?: string } | null
  status?: string
}

/** AI-generated task duration estimate and breakdown suggestion payload. */
export interface ITaskEstimateAiSuggestion {
  employeeId: string
  fullName: string
  position: string | null
  skillScore: number
  workloadScore: number
  availabilityScore: number
  finalScore: number
  reasons: string[]
}

export interface IGeneratedTaskSuggestion {
  title: string
  description: string
  tracker: string
  priority: string
  estimatedTime: number
}

export const taskEstimateAiApi = {
  getSuggestions: async (taskId: string): Promise<ITaskEstimateAiSuggestion[]> => {
    const response = await apiClient.get<IApiResponse<ITaskEstimateAiSuggestion[]>>(
      `/task-estimate-ai/tasks/${taskId}/suggestions`,
    )
    return response.data.data
  },

  generateTasks: async (projectId: string): Promise<IGeneratedTaskSuggestion[]> => {
    const response = await apiClient.post<IApiResponse<IGeneratedTaskSuggestion[]>>(
      `/task-estimate-ai/projects/${projectId}/generate-tasks`,
    )
    return response.data.data
  },
}
