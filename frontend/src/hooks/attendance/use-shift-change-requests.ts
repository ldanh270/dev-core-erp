import { approvalsApi, shiftChangeRequestsApi } from "@/lib/api/attendance.api"
import type {
  IProcessApprovalPayload,
  ISubmitShiftChangeRequestPayload,
} from "@/types/attendance.types"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

/** TanStack Query cache key root for shift-change request queries and mutations. */
export const SHIFT_CHANGE_REQUESTS_KEY = ["shift-change-requests"] as const
export const APPROVALS_KEY = ["approvals"] as const

/** TanStack Query hook fetching and caching my shift change requests data from the ERP API. */
export function useMyShiftChangeRequests() {
  return useQuery({
    queryKey: SHIFT_CHANGE_REQUESTS_KEY,
    queryFn: shiftChangeRequestsApi.getMine,
  })
}

/** TanStack Query mutation hook to submit shift change request and invalidate dependent cached queries. */
export function useSubmitShiftChangeRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: ISubmitShiftChangeRequestPayload) => shiftChangeRequestsApi.submit(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: SHIFT_CHANGE_REQUESTS_KEY }),
  })
}

/** TanStack Query hook fetching and caching pending approvals data from the ERP API. */
export function usePendingApprovals() {
  return useQuery({
    queryKey: APPROVALS_KEY,
    queryFn: approvalsApi.getPending,
  })
}

/** TanStack Query mutation hook to process approval and invalidate dependent cached queries. */
export function useProcessApproval() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }: IProcessApprovalPayload & { id: string }) =>
      approvalsApi.process(id, data),
    onSuccess: () => {
      return Promise.all([
        qc.invalidateQueries({ queryKey: APPROVALS_KEY }),
        qc.invalidateQueries({ queryKey: SHIFT_CHANGE_REQUESTS_KEY }),
      ])
    },
  })
}
