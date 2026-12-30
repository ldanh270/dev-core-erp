import { CONTRACT_QUERY_KEYS } from "@/config/entities/employee-contract.config"
import { i18n } from "@/i18n"
import {
  createContract,
  deleteContract,
  getContractById,
  getContracts,
  getContractsByEmployee,
  getExpiringContracts,
  renewContract,
  terminateContract,
  updateContract,
} from "@/lib/api/employee-contract.api"
import { toast } from "@/lib/toast"
import type {
  ICreateContractPayload,
  IRenewContractPayload,
  ITerminateContractPayload,
  IUpdateContractPayload,
} from "@/types/employee-contract.types"

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

const CONTRACT_MESSAGES = {
  get CREATE(): string {
    return i18n.t("employees:contractsInsurance.toasts.createSuccess")
  },
  get UPDATE(): string {
    return i18n.t("employees:contractsInsurance.toasts.updateSuccess")
  },
  get DELETE(): string {
    return i18n.t("employees:contractsInsurance.toasts.deleteSuccess")
  },
  get TERMINATE(): string {
    return i18n.t("employees:contractsInsurance.toasts.terminateSuccess")
  },
  get RENEW(): string {
    return i18n.t("employees:contractsInsurance.toasts.renewSuccess")
  },
  get ERROR(): string {
    return i18n.t("employees:contractsInsurance.toasts.genericError")
  },
}

/**
 * Fetches paginated employment contracts with TanStack Query caching and filter reactivity.
 */
export function useContracts(params?: {
  employeeId?: string
  status?: string
  type?: string
  search?: string
  page?: number
  limit?: number
}) {
  return useQuery({
    queryKey: [...CONTRACT_QUERY_KEYS.LIST, params],
    queryFn: () => getContracts(params),
    placeholderData: keepPreviousData,
  })
}

/** TanStack Query hook fetching and caching contract data from the ERP API. */
export function useContract(id: string | null) {
  return useQuery({
    queryKey: [...CONTRACT_QUERY_KEYS.DETAIL, id],
    queryFn: () => (id ? getContractById(id) : Promise.reject(new Error("No contract ID"))),
    enabled: !!id,
  })
}

/** TanStack Query hook fetching and caching employee contracts data from the ERP API. */
export function useEmployeeContracts(employeeId: string | null, includeInactive = false) {
  return useQuery({
    queryKey: [...CONTRACT_QUERY_KEYS.EMPLOYEE(employeeId || ""), includeInactive],
    queryFn: () =>
      employeeId
        ? getContractsByEmployee(employeeId, includeInactive)
        : Promise.reject(new Error("No employee ID")),
    enabled: !!employeeId,
  })
}

/** TanStack Query hook fetching and caching expiring contracts data from the ERP API. */
export function useExpiringContracts(days = 30) {
  return useQuery({
    queryKey: [...CONTRACT_QUERY_KEYS.EXPIRING, days],
    queryFn: () => getExpiringContracts(days),
  })
}

/** TanStack Query mutation hook to create contract and invalidate dependent cached queries. */
export function useCreateContract() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: ICreateContractPayload) => createContract(data),
    onSuccess: () => {
      toast.success(CONTRACT_MESSAGES.CREATE)
      void queryClient.invalidateQueries({ queryKey: CONTRACT_QUERY_KEYS.LIST })
      void queryClient.invalidateQueries({ queryKey: CONTRACT_QUERY_KEYS.EMPLOYEE("") })
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message || CONTRACT_MESSAGES.ERROR)
    },
  })
}

/** TanStack Query mutation hook to update contract and invalidate dependent cached queries. */
export function useUpdateContract() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: IUpdateContractPayload }) =>
      updateContract(id, data),
    onSuccess: () => {
      toast.success(CONTRACT_MESSAGES.UPDATE)
      void queryClient.invalidateQueries({ queryKey: CONTRACT_QUERY_KEYS.LIST })
      void queryClient.invalidateQueries({ queryKey: CONTRACT_QUERY_KEYS.DETAIL })
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message || CONTRACT_MESSAGES.ERROR)
    },
  })
}

/** TanStack Query mutation hook to terminate contract and invalidate dependent cached queries. */
export function useTerminateContract() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ITerminateContractPayload }) =>
      terminateContract(id, data),
    onSuccess: () => {
      toast.success(CONTRACT_MESSAGES.TERMINATE)
      void queryClient.invalidateQueries({ queryKey: CONTRACT_QUERY_KEYS.LIST })
      void queryClient.invalidateQueries({ queryKey: CONTRACT_QUERY_KEYS.EMPLOYEE("") })
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message || CONTRACT_MESSAGES.ERROR)
    },
  })
}

/** TanStack Query mutation hook to renew contract and invalidate dependent cached queries. */
export function useRenewContract() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: IRenewContractPayload }) =>
      renewContract(id, data),
    onSuccess: () => {
      toast.success(CONTRACT_MESSAGES.RENEW)
      void queryClient.invalidateQueries({ queryKey: CONTRACT_QUERY_KEYS.LIST })
      void queryClient.invalidateQueries({ queryKey: CONTRACT_QUERY_KEYS.EMPLOYEE("") })
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message || CONTRACT_MESSAGES.ERROR)
    },
  })
}

/** TanStack Query mutation hook to delete contract and invalidate dependent cached queries. */
export function useDeleteContract() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteContract(id),
    onSuccess: () => {
      toast.success(CONTRACT_MESSAGES.DELETE)
      void queryClient.invalidateQueries({ queryKey: CONTRACT_QUERY_KEYS.LIST })
      void queryClient.invalidateQueries({ queryKey: CONTRACT_QUERY_KEYS.EMPLOYEE("") })
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message || CONTRACT_MESSAGES.ERROR)
    },
  })
}
