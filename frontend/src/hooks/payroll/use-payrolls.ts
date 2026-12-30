import { API_ENDPOINTS } from "@/config/api.config"
import { PAYROLL_QUERY_KEYS } from "@/config/entities/payroll.config"
import { PAYROLL_MESSAGES } from "@/config/messages/payroll.message"
import apiClient from "@/lib/api-client"
import {
  approvePayroll,
  deletePayroll,
  generatePayroll,
  getPayrollAuditLogs,
  getPayrollDetails,
  getPayrolls,
  markPayrollPaid,
  previewEligibleEmployees,
  recalculatePayroll,
  rejectPayroll,
  reopenPayroll,
  submitPayroll,
  updatePayrollCellFormula,
  updatePayrollColumnFormula,
} from "@/lib/api/payroll.api"
import { toast } from "@/lib/toast"
import type { IPayrollScopePayload, IPayslip } from "@/types/payroll.types"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

function extractErrorMessage(err: unknown, fallback: string): string {
  const error = err as { response?: { data?: { error?: { message?: string }; message?: string } } }
  return error.response?.data?.error?.message || error.response?.data?.message || fallback
}

/**
 * Fetches a single employee's payslip breakdown for a specific payroll run when both IDs are provided.
 */
export function usePayslip(payrollId: string | null, employeeId: string | null) {
  return useQuery({
    queryKey: [...PAYROLL_QUERY_KEYS.PAYSLIP, payrollId, employeeId],
    queryFn: async () => {
      const response = await apiClient.get(
        `${API_ENDPOINTS.PAYROLL.BASE}/${payrollId}/payslips/${employeeId}`,
      )
      return response.data.data as IPayslip
    },
    enabled: !!payrollId && !!employeeId,
  })
}

/** TanStack Query hook fetching and caching payrolls data from the ERP API. */
export function usePayrolls(params?: { status?: string; year?: number; month?: number }) {
  return useQuery({
    queryKey: [...PAYROLL_QUERY_KEYS.PAYROLLS, params],
    queryFn: () => getPayrolls(params),
  })
}

/** TanStack Query hook fetching and caching payroll details data from the ERP API. */
export function usePayrollDetails(id: string) {
  return useQuery({
    queryKey: [...PAYROLL_QUERY_KEYS.PAYROLL_DETAILS, id],
    queryFn: () => getPayrollDetails(id),
    enabled: !!id,
  })
}

/** TanStack Query hook fetching and caching payroll audit logs data from the ERP API. */
export function usePayrollAuditLogs(payrollId: string, enabled = true) {
  return useQuery({
    queryKey: [...PAYROLL_QUERY_KEYS.PAYROLL_AUDIT_LOGS, payrollId],
    queryFn: () => getPayrollAuditLogs(payrollId),
    enabled: Boolean(payrollId) && enabled,
  })
}

/** TanStack Query mutation hook to preview eligible employees and invalidate dependent cached queries. */
export function usePreviewEligibleEmployees() {
  return useMutation({
    mutationFn: (payload: IPayrollScopePayload & { month: number; year: number }) =>
      previewEligibleEmployees(payload),
  })
}

/** TanStack Query mutation hook to generate payroll and invalidate dependent cached queries. */
export function useGeneratePayroll() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (
      data: Partial<IPayrollScopePayload> & { month: number; year: number; name?: string },
    ) => generatePayroll(data),
    onSuccess: () => {
      toast.success(PAYROLL_MESSAGES.SUCCESS.GENERATE_PAYROLL)
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err, PAYROLL_MESSAGES.ERRORS.GENERATE_PAYROLL))
    },
  })
}

/** TanStack Query mutation hook to update payroll column formula and invalidate dependent cached queries. */
export function useUpdatePayrollColumnFormula(payrollId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      itemId,
      formula,
      reason,
    }: {
      itemId: string
      formula: string | null
      reason: string
    }) => updatePayrollColumnFormula(payrollId, itemId, { formula, reason }),
    onSuccess: () => {
      toast.success("Đã cập nhật công thức cột và tính lại bảng lương")
      void queryClient.invalidateQueries({
        queryKey: [...PAYROLL_QUERY_KEYS.PAYROLL_DETAILS, payrollId],
      })
      void queryClient.invalidateQueries({
        queryKey: [...PAYROLL_QUERY_KEYS.PAYROLL_AUDIT_LOGS, payrollId],
      })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err, "Không thể cập nhật công thức cột"))
    },
  })
}

/** TanStack Query mutation hook to update payroll cell formula and invalidate dependent cached queries. */
export function useUpdatePayrollCellFormula(payrollId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      payslipId,
      detailId,
      formula,
      reason,
    }: {
      payslipId: string
      detailId: string
      formula: string | null
      reason: string
    }) => updatePayrollCellFormula(payrollId, payslipId, detailId, { formula, reason }),
    onSuccess: () => {
      toast.success("Đã cập nhật công thức ô và tính lại phiếu lương")
      void queryClient.invalidateQueries({
        queryKey: [...PAYROLL_QUERY_KEYS.PAYROLL_DETAILS, payrollId],
      })
      void queryClient.invalidateQueries({
        queryKey: [...PAYROLL_QUERY_KEYS.PAYROLL_AUDIT_LOGS, payrollId],
      })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err, "Không thể cập nhật công thức ô"))
    },
  })
}

/** TanStack Query mutation hook to recalculate payroll and invalidate dependent cached queries. */
export function useRecalculatePayroll(payrollId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: { employeeIds?: string[]; resetOverrides?: boolean; reason: string }) =>
      recalculatePayroll(payrollId, payload),
    onSuccess: () => {
      toast.success("Đã tính lại bảng lương từ dữ liệu nguồn mới nhất")
      void queryClient.invalidateQueries({
        queryKey: [...PAYROLL_QUERY_KEYS.PAYROLL_DETAILS, payrollId],
      })
      void queryClient.invalidateQueries({
        queryKey: [...PAYROLL_QUERY_KEYS.PAYROLL_AUDIT_LOGS, payrollId],
      })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err, "Không thể tính lại bảng lương"))
    },
  })
}

/** TanStack Query mutation hook to submit payroll and invalidate dependent cached queries. */
export function useSubmitPayroll() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: submitPayroll,
    onSuccess: (_data, id) => {
      toast.success("Đã gửi bảng lương chờ phê duyệt")
      void queryClient.invalidateQueries({ queryKey: [...PAYROLL_QUERY_KEYS.PAYROLL_DETAILS, id] })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
    },
    onError: (err: unknown) =>
      toast.error(extractErrorMessage(err, "Không thể gửi duyệt bảng lương")),
  })
}

/** TanStack Query mutation hook to approve payroll and invalidate dependent cached queries. */
export function useApprovePayroll() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: approvePayroll,
    onSuccess: (_data, id) => {
      toast.success(PAYROLL_MESSAGES.SUCCESS.APPROVE_PAYROLL)
      void queryClient.invalidateQueries({ queryKey: [...PAYROLL_QUERY_KEYS.PAYROLL_DETAILS, id] })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err, PAYROLL_MESSAGES.ERRORS.APPROVE_PAYROLL))
    },
  })
}

/** TanStack Query mutation hook to reject payroll and invalidate dependent cached queries. */
export function useRejectPayroll() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => rejectPayroll(id, reason),
    onSuccess: (_data, vars) => {
      toast.success(PAYROLL_MESSAGES.SUCCESS.REJECT_PAYROLL)
      void queryClient.invalidateQueries({
        queryKey: [...PAYROLL_QUERY_KEYS.PAYROLL_DETAILS, vars.id],
      })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err, PAYROLL_MESSAGES.ERRORS.REJECT_PAYROLL))
    },
  })
}

/** TanStack Query mutation hook to reopen payroll and invalidate dependent cached queries. */
export function useReopenPayroll() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: reopenPayroll,
    onSuccess: (_data, id) => {
      toast.success("Đã mở lại bảng lương về trạng thái nháp")
      void queryClient.invalidateQueries({ queryKey: [...PAYROLL_QUERY_KEYS.PAYROLL_DETAILS, id] })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
    },
    onError: (err: unknown) => toast.error(extractErrorMessage(err, "Không thể mở lại bảng lương")),
  })
}

/** TanStack Query mutation hook to mark payroll paid and invalidate dependent cached queries. */
export function useMarkPayrollPaid() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markPayrollPaid,
    onSuccess: (_data, id) => {
      toast.success("Đã xác nhận thanh toán bảng lương và chốt cấn trừ tạm ứng")
      void queryClient.invalidateQueries({ queryKey: [...PAYROLL_QUERY_KEYS.PAYROLL_DETAILS, id] })
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.SALARY_ADVANCES })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
    },
    onError: (err: unknown) =>
      toast.error(extractErrorMessage(err, "Không thể xác nhận thanh toán")),
  })
}

/** TanStack Query mutation hook to delete payroll and invalidate dependent cached queries. */
export function useDeletePayroll() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deletePayroll,
    onSuccess: () => {
      toast.success("Đã xóa bảng lương nháp")
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
    },
    onError: (err: unknown) => toast.error(extractErrorMessage(err, "Không thể xóa bảng lương")),
  })
}

/** TanStack Query hook fetching and caching employee payslips history data from the ERP API. */
export function useEmployeePayslipsHistory(employeeId: string | null) {
  return useQuery({
    queryKey: [...PAYROLL_QUERY_KEYS.PAYSLIPS_HISTORY, employeeId],
    queryFn: async () => {
      const response = await apiClient.get(
        `${API_ENDPOINTS.PAYROLL.BASE}/employee/${employeeId}/payslips`,
      )
      return response.data.data as IPayslip[]
    },
    enabled: !!employeeId,
  })
}
