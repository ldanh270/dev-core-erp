import {
  type ICreateLeaveAdjustmentPayload,
  type IListCompanyLeaveBalancesParams,
  type IPreviewLeaveFormulaPayload,
  type IUpdateLeavePolicyPayload,
  leaveApi,
} from "@/lib/api/leave.api"

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export const LEAVE_QUERY_KEYS = {
  ALL: ["leaves"] as const,
  MY_BALANCE: (year?: number) => ["leaves", "my-balance", year ?? "current"] as const,
  EMPLOYEE_BALANCE: (employeeId: string, year?: number) =>
    ["leaves", "employee-balance", employeeId, year ?? "current"] as const,
  POLICY: ["leaves", "policy"] as const,
  COMPANY_BALANCES: (year: number) => ["leaves", "company-balances", year] as const,
  COMPANY_BALANCES_PAGINATED: (params: IListCompanyLeaveBalancesParams) =>
    ["leaves", "company-balances-paginated", params] as const,
} as const

/** Fetches the authenticated employee's leave balance summary and adjustment history. */
export function useMyLeaveBalance(year?: number) {
  return useQuery({
    queryKey: LEAVE_QUERY_KEYS.MY_BALANCE(year),
    queryFn: () => leaveApi.getMyBalance(year),
  })
}

/** Fetches the active company-wide leave policy settings. */
export function useLeavePolicy() {
  return useQuery({
    queryKey: LEAVE_QUERY_KEYS.POLICY,
    queryFn: () => leaveApi.getPolicy(),
  })
}

/** Updates company-wide leave policy settings and invalidates cached balances. */
export function useUpdateLeavePolicy() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: IUpdateLeavePolicyPayload) => leaveApi.updatePolicy(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: LEAVE_QUERY_KEYS.ALL })
    },
  })
}

/** Dry-run evaluates a leave quota or carry-over formula against sample variables. */
export function usePreviewLeaveFormula() {
  return useMutation({
    mutationFn: (payload: IPreviewLeaveFormulaPayload) => leaveApi.previewFormula(payload),
  })
}

/** Lists all active employees' leave balances for HR/Admin management. */
export function useCompanyLeaveBalances(year: number) {
  return useQuery({
    queryKey: LEAVE_QUERY_KEYS.COMPANY_BALANCES(year),
    queryFn: () => leaveApi.listCompanyBalances(year),
    placeholderData: keepPreviousData,
  })
}

/** Paginated workforce leave balances with server-side search and scope filtering. */
export function useCompanyLeaveBalancesPaginated(params: IListCompanyLeaveBalancesParams) {
  return useQuery({
    queryKey: LEAVE_QUERY_KEYS.COMPANY_BALANCES_PAGINATED(params),
    queryFn: () => leaveApi.listCompanyBalancesPaginated(params),
    placeholderData: keepPreviousData,
  })
}

/** Fetches a specific employee's leave balance summary and adjustment history ledger. */
export function useEmployeeLeaveBalanceDetail(employeeId: string | null, year: number) {
  return useQuery({
    queryKey: LEAVE_QUERY_KEYS.EMPLOYEE_BALANCE(employeeId ?? "", year),
    queryFn: () => {
      if (!employeeId) {
        return Promise.reject(new Error("Employee ID is required"))
      }
      return leaveApi.getEmployeeBalance(employeeId, year)
    },
    enabled: Boolean(employeeId),
  })
}

/** Creates an audited leave balance adjustment or payroll encashment entry. */
export function useCreateLeaveAdjustment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      employeeId,
      payload,
    }: {
      employeeId: string
      payload: ICreateLeaveAdjustmentPayload
    }) => leaveApi.createAdjustment(employeeId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: LEAVE_QUERY_KEYS.ALL })
    },
  })
}
