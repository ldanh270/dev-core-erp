import { PAYROLL_QUERY_KEYS } from "@/config/entities/payroll.config"
import {
  type ICreatePayrollAdjustmentPayload,
  createPayrollAdjustment,
  deletePayrollAdjustment,
  getPayrollAdjustments,
  previewPayrollAdjustment,
  updatePayrollAdjustment,
} from "@/lib/api/payroll.api"
import { toast } from "@/lib/toast"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

function extractError(err: unknown, fallback: string): string {
  const error = err as { response?: { data?: { error?: { message?: string }; message?: string } } }
  return error.response?.data?.error?.message || error.response?.data?.message || fallback
}

/**
 * Fetches period-scoped payroll adjustments with TanStack Query caching and period/type filters.
 */
export function usePayrollAdjustments(params?: {
  month?: number
  year?: number
  type?: string
  search?: string
}) {
  return useQuery({
    queryKey: [...PAYROLL_QUERY_KEYS.PAYROLL_ADJUSTMENTS, params],
    queryFn: () => getPayrollAdjustments(params),
  })
}

/** TanStack Query mutation hook to preview payroll adjustment and invalidate dependent cached queries. */
export function usePreviewPayrollAdjustment() {
  return useMutation({
    mutationFn: (payload: ICreatePayrollAdjustmentPayload) => previewPayrollAdjustment(payload),
  })
}

/** TanStack Query mutation hook to create payroll adjustment and invalidate dependent cached queries. */
export function useCreatePayrollAdjustment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ICreatePayrollAdjustmentPayload) => createPayrollAdjustment(payload),
    onSuccess: (res) => {
      const synced = res.syncedPayrollIds.length
      toast.success(
        synced > 0
          ? `Đã tạo khoản phát sinh và tự động đồng bộ vào ${synced} bảng lương nháp`
          : "Đã tạo khoản phát sinh thành công",
      )
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLL_DETAILS })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLL_ADJUSTMENTS })
    },
    onError: (err: unknown) => toast.error(extractError(err, "Không thể tạo khoản phát sinh")),
  })
}

/** TanStack Query mutation hook to update payroll adjustment and invalidate dependent cached queries. */
export function useUpdatePayrollAdjustment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      ...payload
    }: Partial<ICreatePayrollAdjustmentPayload> & { id: string; isActive?: boolean }) =>
      updatePayrollAdjustment(id, payload),
    onSuccess: () => {
      toast.success("Đã cập nhật khoản phát sinh")
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLL_DETAILS })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLL_ADJUSTMENTS })
    },
    onError: (err: unknown) => toast.error(extractError(err, "Không thể cập nhật khoản phát sinh")),
  })
}

/** TanStack Query mutation hook to delete payroll adjustment and invalidate dependent cached queries. */
export function useDeletePayrollAdjustment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deletePayrollAdjustment(id),
    onSuccess: () => {
      toast.success("Đã xóa khoản phát sinh")
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLLS })
      void queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLL_DETAILS })
      return queryClient.invalidateQueries({ queryKey: PAYROLL_QUERY_KEYS.PAYROLL_ADJUSTMENTS })
    },
    onError: (err: unknown) => toast.error(extractError(err, "Không thể xóa khoản phát sinh")),
  })
}
