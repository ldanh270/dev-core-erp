import { API_ENDPOINTS } from "@/config/api.config"
import apiClient from "@/lib/api-client.ts"
import type {
  IFormulaCatalog,
  IFormulaValidationResult,
  IPayroll,
  IPayrollAdjustment,
  IPayrollAuditLog,
  IPayrollScopePayload,
  IPayrollWithPayslips,
  IPayslipTemplate,
  IPreviewAdvanceBatchResult,
  IPreviewEligibleEmployeesResult,
  IPreviewPayrollAdjustmentResult,
  ISalaryAdvance,
  ISalaryAdvanceBatch,
  ISalaryComponent,
} from "@/types/payroll.types.ts"

// ── Salary Components & Formula Catalog ──────────────────────────────────────

/**
 * Fetches salary components from the payroll API with optional type, source, and active filters.
 */
export const getSalaryComponents = async (params?: {
  type?: string
  source?: string
  isActive?: boolean
}) => {
  const response = await apiClient.get<{ data: ISalaryComponent[] }>(
    API_ENDPOINTS.PAYROLL.SALARY_COMPONENTS,
    { params },
  )
  return response.data.data
}

export const createSalaryComponent = async (data: Partial<ISalaryComponent>) => {
  const response = await apiClient.post<{ data: ISalaryComponent }>(
    API_ENDPOINTS.PAYROLL.SALARY_COMPONENTS,
    data,
  )
  return response.data.data
}

export const getFormulaCatalog = async () => {
  const response = await apiClient.get<{ data: IFormulaCatalog }>(
    API_ENDPOINTS.PAYROLL.FORMULA_CATALOG,
  )
  return response.data.data
}

export const validatePayrollFormula = async (payload: { formula: string; code?: string }) => {
  try {
    const response = await apiClient.post<{ data: IFormulaValidationResult }>(
      API_ENDPOINTS.PAYROLL.VALIDATE_FORMULA,
      payload,
    )
    return response.data.data
  } catch (err: unknown) {
    const error = err as {
      response?: { data?: { error?: { message?: string; meta?: { errorCode?: string } } } }
    }
    return {
      valid: false,
      error: error.response?.data?.error?.message || "Công thức không hợp lệ",
      errorCode: error.response?.data?.error?.meta?.errorCode,
    } satisfies IFormulaValidationResult
  }
}

// ── Payslip Templates ────────────────────────────────────────────────────────

export const getPayslipTemplates = async (params?: { isActive?: boolean }) => {
  const response = await apiClient.get<{ data: IPayslipTemplate[] }>(
    API_ENDPOINTS.PAYROLL.PAYSLIP_TEMPLATES,
    { params },
  )
  return response.data.data
}

export const getDefaultPayslipTemplate = async (params?: {
  employeeType?: string
  workScheduleType?: string
}) => {
  const response = await apiClient.get<{ data: IPayslipTemplate | null }>(
    API_ENDPOINTS.PAYROLL.DEFAULT_PAYSLIP_TEMPLATE,
    { params },
  )
  return response.data.data
}

export interface ICreatePayslipTemplatePayload {
  name: string
  description?: string
  defaultForType?: string | null
  defaultForSchedule?: string | null
  isDefault?: boolean
  components: Array<{
    componentId: string
    displayName?: string | null
    overrideFormula?: string | null
    sortOrder?: number
  }>
}

export const createPayslipTemplate = async (data: ICreatePayslipTemplatePayload) => {
  const response = await apiClient.post<{ data: IPayslipTemplate }>(
    API_ENDPOINTS.PAYROLL.PAYSLIP_TEMPLATES,
    data,
  )
  return response.data.data
}

export const updatePayslipTemplate = async (
  id: string,
  data: Partial<ICreatePayslipTemplatePayload> & { isActive?: boolean },
) => {
  const response = await apiClient.put<{ data: IPayslipTemplate }>(
    `${API_ENDPOINTS.PAYROLL.PAYSLIP_TEMPLATES}/${id}`,
    data,
  )
  return response.data.data
}

export const deletePayslipTemplate = async (id: string) => {
  const response = await apiClient.delete(`${API_ENDPOINTS.PAYROLL.PAYSLIP_TEMPLATES}/${id}`)
  return response.data
}

// ── Payroll Header, Matrix, Formula Edits & Audit ────────────────────────────

export const getPayrolls = async (params?: { status?: string; year?: number; month?: number }) => {
  const response = await apiClient.get<{ data: IPayroll[] }>(API_ENDPOINTS.PAYROLL.BASE, { params })
  return response.data.data
}

export const getPayrollDetails = async (id: string) => {
  const response = await apiClient.get<{ data: IPayrollWithPayslips }>(
    `${API_ENDPOINTS.PAYROLL.BASE}/${id}`,
  )
  return response.data.data
}

export const previewEligibleEmployees = async (
  payload: IPayrollScopePayload & { month: number; year: number },
) => {
  const response = await apiClient.post<{ data: IPreviewEligibleEmployeesResult }>(
    API_ENDPOINTS.PAYROLL.PREVIEW_ELIGIBLE,
    payload,
  )
  return response.data.data
}

export const generatePayroll = async (
  data: Partial<IPayrollScopePayload> & { month: number; year: number; name?: string },
) => {
  const response = await apiClient.post<{ data: IPayroll }>(API_ENDPOINTS.PAYROLL.GENERATE, data)
  return response.data.data
}

export const updatePayrollColumnFormula = async (
  payrollId: string,
  itemId: string,
  payload: { formula: string | null; reason: string },
) => {
  const response = await apiClient.patch<{ data: IPayrollWithPayslips }>(
    `${API_ENDPOINTS.PAYROLL.BASE}/${payrollId}/items/${itemId}/formula`,
    payload,
  )
  return response.data.data
}

export const updatePayrollCellFormula = async (
  payrollId: string,
  payslipId: string,
  detailId: string,
  payload: { formula: string | null; reason: string },
) => {
  const response = await apiClient.patch<{ data: IPayrollWithPayslips }>(
    `${API_ENDPOINTS.PAYROLL.BASE}/${payrollId}/payslips/${payslipId}/details/${detailId}/formula`,
    payload,
  )
  return response.data.data
}

export const recalculatePayroll = async (
  payrollId: string,
  payload: { employeeIds?: string[]; resetOverrides?: boolean; reason: string },
) => {
  const response = await apiClient.post<{ data: IPayrollWithPayslips }>(
    `${API_ENDPOINTS.PAYROLL.BASE}/${payrollId}/recalculate`,
    payload,
  )
  return response.data.data
}

export const getPayrollAuditLogs = async (payrollId: string) => {
  const response = await apiClient.get<{ data: IPayrollAuditLog[] }>(
    `${API_ENDPOINTS.PAYROLL.BASE}/${payrollId}/audit-logs`,
  )
  return response.data.data
}

export const submitPayroll = async (id: string) => {
  const response = await apiClient.patch<{ data: IPayroll }>(
    `${API_ENDPOINTS.PAYROLL.BASE}/${id}/submit`,
  )
  return response.data.data
}

export const approvePayroll = async (id: string) => {
  const response = await apiClient.post<{ data: IPayroll }>(
    `${API_ENDPOINTS.PAYROLL.BASE}/${id}/approve`,
  )
  return response.data.data
}

export const rejectPayroll = async (id: string, reason: string) => {
  const response = await apiClient.post<{ data: IPayroll }>(
    `${API_ENDPOINTS.PAYROLL.BASE}/${id}/reject`,
    {
      reason,
    },
  )
  return response.data.data
}

export const reopenPayroll = async (id: string) => {
  const response = await apiClient.patch<{ data: IPayroll }>(
    `${API_ENDPOINTS.PAYROLL.BASE}/${id}/reopen`,
  )
  return response.data.data
}

export const markPayrollPaid = async (id: string) => {
  const response = await apiClient.patch<{ data: IPayroll }>(
    `${API_ENDPOINTS.PAYROLL.BASE}/${id}/pay`,
  )
  return response.data.data
}

export const deletePayroll = async (id: string) => {
  await apiClient.delete(`${API_ENDPOINTS.PAYROLL.BASE}/${id}`)
}

// ── Payroll Adjustments (Apply — Bonus / Penalty) ────────────────────────────

export interface ICreatePayrollAdjustmentPayload extends IPayrollScopePayload {
  code?: string
  name: string
  periodMonth: number
  periodYear: number
  type: "ADDITION" | "DEDUCTION"
  isTaxable?: boolean
  formula: string
  reason: string
}

export const getPayrollAdjustments = async (params?: {
  month?: number
  year?: number
  type?: string
  search?: string
}) => {
  const response = await apiClient.get<{ data: IPayrollAdjustment[] }>(
    API_ENDPOINTS.PAYROLL.ADJUSTMENTS,
    { params },
  )
  return response.data.data
}

export const previewPayrollAdjustment = async (payload: ICreatePayrollAdjustmentPayload) => {
  const response = await apiClient.post<{ data: IPreviewPayrollAdjustmentResult }>(
    `${API_ENDPOINTS.PAYROLL.ADJUSTMENTS}/preview`,
    payload,
  )
  return response.data.data
}

export const createPayrollAdjustment = async (payload: ICreatePayrollAdjustmentPayload) => {
  const response = await apiClient.post<{
    data: { adjustment: IPayrollAdjustment; syncedPayrollIds: string[] }
  }>(API_ENDPOINTS.PAYROLL.ADJUSTMENTS, payload)
  return response.data.data
}

export const updatePayrollAdjustment = async (
  id: string,
  payload: Partial<ICreatePayrollAdjustmentPayload> & { isActive?: boolean },
) => {
  const response = await apiClient.patch<{
    data: { adjustment: IPayrollAdjustment; syncedPayrollIds: string[] }
  }>(`${API_ENDPOINTS.PAYROLL.ADJUSTMENTS}/${id}`, payload)
  return response.data.data
}

export const deletePayrollAdjustment = async (id: string) => {
  const response = await apiClient.delete<{ data: { syncedPayrollIds: string[] } }>(
    `${API_ENDPOINTS.PAYROLL.ADJUSTMENTS}/${id}`,
  )
  return response.data.data
}

// ── Salary Advances ──────────────────────────────────────────────────────────

export interface ICreatePersonalAdvancePayload {
  amount: number
  deductStartMonth: number
  deductStartYear: number
  reason: string
}

export interface ICreateAdvanceBatchPayload extends IPayrollScopePayload {
  name: string
  deductStartMonth: number
  deductStartYear: number
  formula: string
  reason: string
  autoApproveAndDisburse?: boolean
}

export const getMySalaryAdvances = async () => {
  const response = await apiClient.get<{ data: ISalaryAdvance[] }>(
    `${API_ENDPOINTS.PAYROLL.ADVANCES}/my`,
  )
  return response.data.data
}

export const requestPersonalAdvance = async (payload: ICreatePersonalAdvancePayload) => {
  const response = await apiClient.post<{ data: ISalaryAdvance }>(
    `${API_ENDPOINTS.PAYROLL.ADVANCES}/request`,
    payload,
  )
  return response.data.data
}

export const cancelPersonalAdvance = async (id: string) => {
  const response = await apiClient.patch<{ data: ISalaryAdvance }>(
    `${API_ENDPOINTS.PAYROLL.ADVANCES}/${id}/cancel`,
  )
  return response.data.data
}

export const getSalaryAdvances = async (params?: {
  status?: string
  source?: string
  employeeId?: string
  month?: number
  year?: number
  hasRemainingDebt?: boolean
}) => {
  const response = await apiClient.get<{ data: ISalaryAdvance[] }>(API_ENDPOINTS.PAYROLL.ADVANCES, {
    params,
  })
  return response.data.data
}

export const getSalaryAdvanceBatches = async () => {
  const response = await apiClient.get<{ data: ISalaryAdvanceBatch[] }>(
    `${API_ENDPOINTS.PAYROLL.ADVANCES}/batches`,
  )
  return response.data.data
}

export const previewAdvanceBatch = async (payload: ICreateAdvanceBatchPayload) => {
  const response = await apiClient.post<{ data: IPreviewAdvanceBatchResult }>(
    `${API_ENDPOINTS.PAYROLL.ADVANCES}/batches/preview`,
    payload,
  )
  return response.data.data
}

export const createAdvanceBatch = async (payload: ICreateAdvanceBatchPayload) => {
  const response = await apiClient.post<{
    data: { batch: ISalaryAdvanceBatch; syncedPayrollIds: string[] }
  }>(`${API_ENDPOINTS.PAYROLL.ADVANCES}/batches`, payload)
  return response.data.data
}

export const approveSalaryAdvance = async (id: string) => {
  const response = await apiClient.patch<{ data: ISalaryAdvance }>(
    `${API_ENDPOINTS.PAYROLL.ADVANCES}/${id}/approve`,
  )
  return response.data.data
}

export const rejectSalaryAdvance = async (id: string, reason: string) => {
  const response = await apiClient.patch<{ data: ISalaryAdvance }>(
    `${API_ENDPOINTS.PAYROLL.ADVANCES}/${id}/reject`,
    { reason },
  )
  return response.data.data
}

export const disburseSalaryAdvance = async (id: string) => {
  const response = await apiClient.patch<{
    data: { advance: ISalaryAdvance; syncedPayrollIds: string[] }
  }>(`${API_ENDPOINTS.PAYROLL.ADVANCES}/${id}/disburse`)
  return response.data.data
}

export const disburseAdvanceBatch = async (batchId: string) => {
  const response = await apiClient.patch<{
    data: { disbursedCount: number; syncedPayrollIds: string[] }
  }>(`${API_ENDPOINTS.PAYROLL.ADVANCES}/batches/${batchId}/disburse`)
  return response.data.data
}

export const settleAdvanceOutsidePayroll = async (id: string, reason: string) => {
  const response = await apiClient.patch<{ data: ISalaryAdvance }>(
    `${API_ENDPOINTS.PAYROLL.ADVANCES}/${id}/settle-outside`,
    { reason },
  )
  return response.data.data
}

export const getTerminatedAdvanceDebt = async () => {
  const response = await apiClient.get<{ data: ISalaryAdvance[] }>(
    `${API_ENDPOINTS.PAYROLL.ADVANCES}/terminated-debt`,
  )
  return response.data.data
}
