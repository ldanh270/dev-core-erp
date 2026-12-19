import { employeeApi } from "@/lib/api/employee.api"
import type {
  ICreateEmployeeDto,
  IEmployeeListQuery,
  IUpdateEmployeeDto,
  IUpdateStatusDto,
} from "@/types/employee.types"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export const employeeKeys = {
  all: ["employees"] as const,
  lists: () => [...employeeKeys.all, "list"] as const,
  list: (query: IEmployeeListQuery) => [...employeeKeys.lists(), query] as const,
  details: () => [...employeeKeys.all, "detail"] as const,
  detail: (id: string) => [...employeeKeys.details(), id] as const,
}

/**
 * Custom React Query hook to fetch a paginated, filtered list of employees.
 * Supports placeholder data from previous pages to prevent sudden loading states.
 *
 * @param query Filters, pagination, and sorting parameters for the list request
 * @param options Optional React Query settings, such as "enabled" control
 * @returns React Query query object containing the list of employees
 */
export function useEmployees(query: IEmployeeListQuery, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: employeeKeys.list(query),
    queryFn: () => employeeApi.list(query),
    placeholderData: (previousData) => previousData,
    ...options,
  })
}

/**
 * Custom hook to manage employee.
 */
export function useEmployee(id: string) {
  return useQuery({
    queryKey: employeeKeys.detail(id),
    queryFn: () => employeeApi.getOne(id),
    enabled: !!id,
  })
}

/**
 * Custom hook to manage createemployee.
 */
export function useCreateEmployee() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: ICreateEmployeeDto) => employeeApi.create(data),
    onSuccess: () => {
      return queryClient.invalidateQueries({ queryKey: employeeKeys.lists() })
    },
  })
}

/**
 * Custom hook to manage updateemployee.
 */
export function useUpdateEmployee() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: IUpdateEmployeeDto }) =>
      employeeApi.update(id, data),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(employeeKeys.detail(variables.id), data)
      return queryClient.invalidateQueries({ queryKey: employeeKeys.lists() })
    },
  })
}

/**
 * Custom hook to manage updateemployeestatus.
 */
export function useUpdateEmployeeStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: IUpdateStatusDto }) =>
      employeeApi.updateStatus(id, data),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(employeeKeys.detail(variables.id), data)
      return queryClient.invalidateQueries({ queryKey: employeeKeys.lists() })
    },
  })
}
