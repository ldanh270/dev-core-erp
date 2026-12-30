import { PAYROLL_QUERY_KEYS } from "@/config/entities/payroll.config"
import {
  type ICreateAdvanceBatchPayload,
  type ICreatePersonalAdvancePayload,
  approveSalaryAdvance,
  cancelPersonalAdvance,
  createAdvanceBatch,
  disburseAdvanceBatch,
  disburseSalaryAdvance,
  getMySalaryAdvances,
  getSalaryAdvanceBatches,
  getSalaryAdvances,
  getTerminatedAdvanceDebt,
  previewAdvanceBatch,
  rejectSalaryAdvance,
  requestPersonalAdvance,
  settleAdvanceOutsidePayroll,
} from "@/lib/api/payroll.api"
import { toast } from "@/lib/toast"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

function extractError(err: unknown, fallback: string): string {
  const error = err as { response?: { data?: { error?: { message?: string }; message?: string } } }
  return error.response?.data?.error?.message || error.response?.data?.message || fallback
}

/**
 * Fetches the currently signed-in employee's personal salary advance history.
 */
export function useMySalaryAdvances() {
  return useQuery({
    queryKey: PAYROLL_QUERY_KEYS.MY_SALARY_ADVANCES,
    queryFn: getMySalaryAdvances,
  })
}

export function useSalaryAdvances(params?: {
  status?: string
  source?: string
  employeeId?: string
  month?: number
  year?: number
  hasRemainingDebt?: boolean
}) {
  return useQuery({
    queryKey: [...PAYROLL_QUERY_KEYS.SALARY_ADVANCES, params],
    queryFn: () => getSalaryAdvances(params),
  })
}

export function useSalaryAdvanceBatches() {
  return useQuery({
    queryKey: PAYROLL_QUERY_KEYS.SALARY_ADVANCE_BATCHES,
    queryFn: getSalaryAdvanceBatches,
  })
}

export function useTerminatedAdvanceDebt() {
  return useQuery({
    queryKey: PAYROLL_QUERY_KEYS.TERMINATED_ADVANCE_DEBT,
    queryFn: getTerminatedAdvanceDebt,
  })
}

export function useRequestPersonalAdvance() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ICreatePersonalAdvancePayload) => requestPersonalAdvance(payload),
    onSuccess: () => {
      toast.success("Đã gửi đơn xin tạm ứng lương")
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.MY_SALARY_ADVANCES })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.SALARY_ADVANCES })
    },
    onError: (err: unknown) => toast.error(extractError(err, "Không thể gửi đơn tạm ứng")),
  })
}

export function useCancelPersonalAdvance() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => cancelPersonalAdvance(id),
    onSuccess: () => {
      toast.success("Đã hủy đơn tạm ứng")
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.MY_SALARY_ADVANCES })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.SALARY_ADVANCES })
    },
    onError: (err: unknown) => toast.error(extractError(err, "Không thể hủy đơn tạm ứng")),
  })
}

export function usePreviewAdvanceBatch() {
  return useMutation({
    mutationFn: (payload: ICreateAdvanceBatchPayload) => previewAdvanceBatch(payload),
  })
}

export function useCreateAdvanceBatch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ICreateAdvanceBatchPayload) => createAdvanceBatch(payload),
    onSuccess: (res) => {
      toast.success(
        res.syncedPayrollIds.length > 0
          ? `Đã tạo đợt tạm ứng và tự động cấn trừ vào ${res.syncedPayrollIds.length} bảng lương nháp`
          : "Đã tạo đợt tạm ứng công ty",
      )
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.SALARY_ADVANCE_BATCHES })
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.SALARY_ADVANCES })
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLL_DETAILS })
    },
    onError: (err: unknown) => toast.error(extractError(err, "Không thể tạo đợt tạm ứng")),
  })
}

export function useApproveSalaryAdvance() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => approveSalaryAdvance(id),
    onSuccess: () => {
      toast.success("Đã duyệt đơn tạm ứng")
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.SALARY_ADVANCES })
    },
    onError: (err: unknown) => toast.error(extractError(err, "Không thể duyệt đơn tạm ứng")),
  })
}

export function useRejectSalaryAdvance() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => rejectSalaryAdvance(id, reason),
    onSuccess: () => {
      toast.success("Đã từ chối đơn tạm ứng")
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.SALARY_ADVANCES })
    },
    onError: (err: unknown) => toast.error(extractError(err, "Không thể từ chối đơn tạm ứng")),
  })
}

export function useDisburseSalaryAdvance() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => disburseSalaryAdvance(id),
    onSuccess: (res) => {
      toast.success(
        res.syncedPayrollIds.length > 0
          ? `Đã xác nhận giải ngân và đồng bộ vào ${res.syncedPayrollIds.length} bảng lương nháp`
          : "Đã xác nhận giải ngân khoản tạm ứng",
      )
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLL_DETAILS })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.SALARY_ADVANCES })
    },
    onError: (err: unknown) => toast.error(extractError(err, "Không thể xác nhận giải ngân")),
  })
}

export function useDisburseAdvanceBatch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (batchId: string) => disburseAdvanceBatch(batchId),
    onSuccess: (res) => {
      toast.success(`Đã giải ngân hàng loạt ${res.disbursedCount} khoản tạm ứng`)
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.SALARY_ADVANCE_BATCHES })
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.SALARY_ADVANCES })
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLL_DETAILS })
    },
    onError: (err: unknown) => toast.error(extractError(err, "Không thể giải ngân đợt tạm ứng")),
  })
}

export function useSettleAdvanceOutsidePayroll() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      settleAdvanceOutsidePayroll(id, reason),
    onSuccess: () => {
      toast.success("Đã tất toán khoản tạm ứng ngoài bảng lương")
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.TERMINATED_ADVANCE_DEBT })
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.SALARY_ADVANCES })
    },
    onError: (err: unknown) => toast.error(extractError(err, "Không thể tất toán tạm ứng")),
  })
}
