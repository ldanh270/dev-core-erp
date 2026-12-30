import apiClient from "@/lib/api-client"

/** Session scope for a leave request. */
export type LeaveSession = "FULL_DAY" | "MORNING" | "AFTERNOON" | "CUSTOM"

/** Audit ledger classification for leave balance adjustments. */
export type LeaveAdjustmentType =
  "OPENING_BALANCE" | "BONUS" | "COMP_OFF" | "CORRECTION" | "ENCASHMENT"

export type LeaveEmployeeType = "FULL_TIME" | "PART_TIME" | "CONTRACTOR" | "INTERN"

export interface ILeavePolicySettings {
  id: string
  annualQuotaDays: number
  quotaFormula: string
  carryOverEnabled: boolean
  maxCarryOverDays: number | null
  carryOverFormula: string
  carryOverExpiryMonth: number | null
  eligibleEmployeeTypes: LeaveEmployeeType[]
  allowBackdatedLeave: boolean
  maxBackdateDays: number
  cutoffMinutesBeforeShift: number
  updatedById: string | null
  updatedAt: string | null
}

export interface IUpdateLeavePolicyPayload {
  annualQuotaDays: number
  quotaFormula: string
  carryOverEnabled: boolean
  maxCarryOverDays?: number | null
  carryOverFormula: string
  carryOverExpiryMonth?: number | null
  eligibleEmployeeTypes: LeaveEmployeeType[]
  allowBackdatedLeave: boolean
  maxBackdateDays: number
  cutoffMinutesBeforeShift: number
}

export interface IPreviewLeaveFormulaPayload {
  kind: "QUOTA" | "CARRY_OVER"
  formula: string
  annualQuotaDays?: number
  maxCarryOverDays?: number | null
  hireDate?: string
  year?: number
  prevRemaining?: number
  employeeType?: LeaveEmployeeType
  eligibleEmployeeTypes?: LeaveEmployeeType[]
}

export interface IPreviewLeaveFormulaResult {
  valid: boolean
  previewValue?: number
  context: Record<string, number>
  error?: string
}

export interface ILeaveBalanceAdjustment {
  id: string
  employeeId: string
  year: number
  days: number
  type: LeaveAdjustmentType
  reason: string
  payrollYear: number | null
  payrollMonth: number | null
  createdById: string
  createdByName: string
  createdAt: string
}

export interface ICreateLeaveAdjustmentPayload {
  year: number
  days: number
  type: LeaveAdjustmentType
  reason: string
  payrollYear?: number | null
  payrollMonth?: number | null
}

export interface ILeaveBalanceSummary {
  employeeId: string
  year: number
  baseQuotaDays: number
  carryOverDays: number
  adjustmentDays: number
  totalDays: number
  usedDays: number
  pendingDays: number
  remainingDays: number
  isEligible: boolean
  adjustments: ILeaveBalanceAdjustment[]
}

export interface IEmployeeLeaveBalanceRow {
  employeeId: string
  employeeCode?: string | null
  fullName: string
  email: string
  employeeType: LeaveEmployeeType
  startDate: string | null
  year: number
  baseQuotaDays: number
  carryOverDays: number
  adjustmentDays: number
  totalDays: number
  usedDays: number
  pendingDays: number
  remainingDays: number
  isEligible: boolean
}

export interface IListCompanyLeaveBalancesParams {
  year?: number
  page?: number
  pageSize?: number
  search?: string
}

export interface IPaginatedCompanyLeaveBalances {
  data: IEmployeeLeaveBalanceRow[]
  meta: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

interface IApiResponse<T> {
  data: T
  meta?: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

/** HTTP client for unified leave policy, balances, and adjustment ledger APIs. */
export const leaveApi = {
  getMyBalance: async (year?: number): Promise<ILeaveBalanceSummary> => {
    const res = await apiClient.get<IApiResponse<ILeaveBalanceSummary>>("/leaves/balance", {
      params: year ? { year } : undefined,
    })
    return res.data.data
  },

  getPolicy: async (): Promise<ILeavePolicySettings> => {
    const res = await apiClient.get<IApiResponse<ILeavePolicySettings>>("/leaves/policy")
    return res.data.data
  },

  updatePolicy: async (payload: IUpdateLeavePolicyPayload): Promise<ILeavePolicySettings> => {
    const res = await apiClient.put<IApiResponse<ILeavePolicySettings>>("/leaves/policy", payload)
    return res.data.data
  },

  previewFormula: async (
    payload: IPreviewLeaveFormulaPayload,
  ): Promise<IPreviewLeaveFormulaResult> => {
    const res = await apiClient.post<IApiResponse<IPreviewLeaveFormulaResult>>(
      "/leaves/policy/preview",
      payload,
    )
    return res.data.data
  },

  listCompanyBalances: async (year?: number): Promise<IEmployeeLeaveBalanceRow[]> => {
    const res = await apiClient.get<IApiResponse<IEmployeeLeaveBalanceRow[]>>("/leaves/balances", {
      params: year ? { year, pageSize: 200 } : { pageSize: 200 },
    })
    return res.data.data
  },

  listCompanyBalancesPaginated: async (
    params: IListCompanyLeaveBalancesParams,
  ): Promise<IPaginatedCompanyLeaveBalances> => {
    const res = await apiClient.get<IApiResponse<IEmployeeLeaveBalanceRow[]>>("/leaves/balances", {
      params,
    })
    const rows = res.data.data
    return {
      data: rows,
      meta: res.data.meta ?? {
        page: params.page ?? 1,
        pageSize: params.pageSize ?? 50,
        total: rows.length,
        totalPages: rows.length > 0 ? 1 : 0,
      },
    }
  },

  getEmployeeBalance: async (employeeId: string, year?: number): Promise<ILeaveBalanceSummary> => {
    const res = await apiClient.get<IApiResponse<ILeaveBalanceSummary>>(
      `/leaves/balances/${employeeId}`,
      {
        params: year ? { year } : undefined,
      },
    )
    return res.data.data
  },

  createAdjustment: async (
    employeeId: string,
    payload: ICreateLeaveAdjustmentPayload,
  ): Promise<ILeaveBalanceAdjustment> => {
    const res = await apiClient.post<IApiResponse<ILeaveBalanceAdjustment>>(
      `/leaves/balances/${employeeId}/adjustments`,
      payload,
    )
    return res.data.data
  },
}
