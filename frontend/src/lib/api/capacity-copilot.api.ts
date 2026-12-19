/**
 * API client for Capacity Copilot.
 */
import apiClient from "@/lib/api-client"
import type {
  ICapacityBoardForecastResult,
  ICapacityForecastResult,
  IForecastProjectCapacityDto,
} from "@/types/capacity-copilot.types"

interface IApiResponse<T> {
  data: T
  error: { message: string; code?: string } | null
}

export const capacityCopilotApi = {
  forecastWeeklyBoard: async (
    data: IForecastProjectCapacityDto,
  ): Promise<ICapacityBoardForecastResult> => {
    const response = await apiClient.get<IApiResponse<ICapacityBoardForecastResult>>(
      "/capacity-copilot/weekly-board",
      { params: data },
    )
    return response.data.data
  },

  // Keep capacity forecasting outside Project Task AI so task assignment behavior remains untouched.
  forecastProject: async (
    projectId: string,
    data: IForecastProjectCapacityDto,
  ): Promise<ICapacityForecastResult> => {
    const response = await apiClient.post<IApiResponse<ICapacityForecastResult>>(
      `/capacity-copilot/projects/${projectId}/forecast`,
      data,
    )
    return response.data.data
  },
}
