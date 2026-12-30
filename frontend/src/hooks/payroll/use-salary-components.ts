import { API_ENDPOINTS } from "@/config/api.config"
import { PAYROLL_QUERY_KEYS } from "@/config/entities/payroll.config"
import apiClient from "@/lib/api-client"
import { getFormulaCatalog } from "@/lib/api/payroll.api"
import type { ISalaryComponent } from "@/types/payroll.types"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

/**
 * Fetches salary components from the payroll catalog with optional type, source, and active filters.
 */
export function useSalaryComponents(params?: {
  type?: string
  source?: string
  isActive?: boolean
}) {
  return useQuery({
    queryKey: [...PAYROLL_QUERY_KEYS.SALARY_COMPONENTS, params],
    queryFn: async () => {
      const response = await apiClient.get(API_ENDPOINTS.PAYROLL.SALARY_COMPONENTS, { params })
      return response.data.data as ISalaryComponent[]
    },
  })
}

/** TanStack Query hook fetching and caching formula catalog data from the ERP API. */
export function useFormulaCatalog() {
  return useQuery({
    queryKey: PAYROLL_QUERY_KEYS.FORMULA_CATALOG,
    queryFn: getFormulaCatalog,
    staleTime: 60_000,
  })
}

/** TanStack Query mutation hook to create salary component and invalidate dependent cached queries. */
export function useCreateSalaryComponent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<ISalaryComponent>) => {
      const response = await apiClient.post(API_ENDPOINTS.PAYROLL.SALARY_COMPONENTS, data)
      return response.data.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.FORMULA_CATALOG })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.SALARY_COMPONENTS })
    },
  })
}

/** TanStack Query mutation hook to update salary component and invalidate dependent cached queries. */
export function useUpdateSalaryComponent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<ISalaryComponent> & { id: string }) => {
      const response = await apiClient.put(`${API_ENDPOINTS.PAYROLL.SALARY_COMPONENTS}/${id}`, data)
      return response.data.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.FORMULA_CATALOG })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.SALARY_COMPONENTS })
    },
  })
}

/** TanStack Query mutation hook to delete salary component and invalidate dependent cached queries. */
export function useDeleteSalaryComponent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.delete(`${API_ENDPOINTS.PAYROLL.SALARY_COMPONENTS}/${id}`)
      return response.data.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.FORMULA_CATALOG })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.SALARY_COMPONENTS })
    },
  })
}
