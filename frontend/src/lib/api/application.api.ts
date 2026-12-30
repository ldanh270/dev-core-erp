import type { IApplicationStatus } from "@/config/entities/attendance.config"
import apiClient from "@/lib/api-client"

// Response Envelope

interface IApiResponse<T> {
  data: T
  error: { message: string; code?: string } | null
  meta?: {
    total: number
    page: number
    pageSize: number
    totalPages: number
    stats: IApplicationStatusStats
  }
}

// Application Detail Shapes

export interface ILeaveDetail {
  regimeType?: string
  session?: string
  startMinute?: number | null
  endMinute?: number | null
  documentUrl?: string
}

export interface IOvertimeDetail {
  employeeShiftId: string
}

export interface ILateEarlyDetail {
  employeeShiftId: string
  lateMinutes?: number
  earlyMinutes?: number
}

export interface IShiftSwapDetail {
  employeeShiftId: string
  swapWithEmployeeId?: string
  swapWithShiftId?: string
}

export interface IWfhDetail {
  workLocation?: string
}

export interface IBusinessTripDetail {
  destination?: string
}

export interface IRegimeDetail {
  regimeCategoryId: string
  lateMinutes?: number
  earlyMinutes?: number
  documentUrl?: string | null
  regimeCategory?: {
    id: string
    name: string
    maxLateMinutes: number
    maxEarlyMinutes: number
  }
}

export interface IForgotCardDetail {
  employeeShiftId: string
  checkInAt?: string | null
  checkOutAt?: string | null
  documentUrl?: string | null
  employeeShift?: {
    id: string
    shift?: {
      name: string
      startTime: number
      endTime: number
    } | null
  } | null
}

export type IApplicationDetail =
  | ILeaveDetail
  | IOvertimeDetail
  | ILateEarlyDetail
  | IShiftSwapDetail
  | IWfhDetail
  | IBusinessTripDetail
  | IRegimeDetail
  | IForgotCardDetail
  | IRecruitmentDetail

export interface IRecruitmentDetail {
  positionId?: string | null
  positionName: string
  quantity: number
  requirements?: string | null
}

// Core Application Interface

export interface IApplication {
  id: string
  employeeId: string
  type: string
  status: IApplicationStatus
  startDate: string
  endDate: string
  reason?: string
  note?: string
  rejectReason?: string
  revokeStatus?: "PENDING" | "APPROVED" | "REJECTED" | null
  revokeReason?: string | null
  revokeRejectReason?: string | null
  detail: IApplicationDetail & Record<string, unknown>
  createdAt: string
  updatedAt: string
  forgotCardDetail?: IForgotCardDetail | null
  regimeDetail?: IRegimeDetail | null
  leaveDetail?: ILeaveDetail | null
  recruitmentDetail?: IRecruitmentDetail | null
  employee?: {
    id: string
    fullName: string
    email: string
    department?: string
  }
  assignedTo?: {
    id: string
    fullName: string
  }
  approvedBy?: {
    id: string
    fullName: string
  }
}

export interface IApplicationStatusStats {
  pending: number
  approved: number
  rejected: number
  cancelled: number
  total: number
}

export type IApplicationListItem = Pick<
  IApplication,
  | "id"
  | "employeeId"
  | "type"
  | "status"
  | "revokeStatus"
  | "revokeReason"
  | "createdAt"
  | "employee"
  | "assignedTo"
  | "approvedBy"
>

// Submit DTO

export interface ISubmitApplicationDTO {
  type: string
  startDate: string
  endDate: string
  reason?: string
  note?: string
  assignedToId?: string
  detail: IApplicationDetail & Record<string, unknown>
}

// Query DTO

export interface IListApplicationsQuery {
  page?: number
  /** Backend query schema uses "pageSize" (strict — do NOT send "limit") */
  pageSize?: number
  status?: IApplicationStatus | "all"
  type?: string
  keyword?: string
  startDate?: string
  endDate?: string
}

// API Client

export const applicationApi = {
  /** List the authenticated employee's own applications */
  listMine: async (
    query?: IListApplicationsQuery,
  ): Promise<{
    data: IApplicationListItem[]
    meta: IApiResponse<IApplicationListItem[]>["meta"]
  }> => {
    const response = await apiClient.get<IApiResponse<IApplicationListItem[]>>("/applications/me", {
      params: query,
    })
    return { data: response.data.data, meta: response.data.meta }
  },

  /** Get a single application by ID */
  getById: async (id: string): Promise<IApplication> => {
    const response = await apiClient.get<IApiResponse<IApplication>>(`/applications/${id}`)
    return response.data.data
  },

  /** Submit a new application */
  submit: async (dto: ISubmitApplicationDTO): Promise<IApplication> => {
    const response = await apiClient.post<IApiResponse<IApplication>>("/applications", dto)
    return response.data.data
  },

  /** Submit multiple applications in bulk */
  submitBulk: async (forms: ISubmitApplicationDTO[]): Promise<IApplication[]> => {
    const response = await apiClient.post<IApiResponse<IApplication[]>>("/applications/bulk", {
      forms,
    })
    return response.data.data
  },

  /** Cancel a pending application (own) */
  cancel: async (id: string): Promise<IApplication> => {
    const response = await apiClient.patch<IApiResponse<IApplication>>(`/applications/${id}/cancel`)
    return response.data.data
  },

  /** Upload an attachment for an application */
  uploadAttachment: async (file: File): Promise<{ url: string; id: string }> => {
    const formData = new FormData()
    formData.append("attachment", file)

    const response = await apiClient.post<IApiResponse<{ url: string; id: string }>>(
      "/applications/upload-attachment",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    )

    if (response.data.error || !response.data.data) {
      throw new Error(response.data.error?.message || "Failed to upload attachment")
    }
    return response.data.data
  },

  /** List all applications (manager role) */
  listAll: async (
    query?: IListApplicationsQuery,
  ): Promise<{
    data: IApplicationListItem[]
    meta: IApiResponse<IApplicationListItem[]>["meta"]
  }> => {
    const response = await apiClient.get<IApiResponse<IApplicationListItem[]>>("/applications", {
      params: query,
    })
    return { data: response.data.data, meta: response.data.meta }
  },

  /** List applications the user can approve */
  listApprovals: async (
    query?: IListApplicationsQuery,
  ): Promise<{
    data: IApplicationListItem[]
    meta: IApiResponse<IApplicationListItem[]>["meta"]
  }> => {
    const response = await apiClient.get<IApiResponse<IApplicationListItem[]>>(
      "/applications/approvals",
      {
        params: query,
      },
    )
    return { data: response.data.data, meta: response.data.meta }
  },

  /** Approve an application (manager role) — backend requires {status:"APPROVED"} body */
  approve: async (id: string): Promise<IApplication> => {
    const response = await apiClient.patch<IApiResponse<IApplication>>(
      `/applications/${id}/approve`,
      { status: "APPROVED" },
    )
    return response.data.data
  },

  /** Reject an application with reason (manager role) */
  reject: async (id: string, rejectReason: string): Promise<IApplication> => {
    const response = await apiClient.patch<IApiResponse<IApplication>>(
      `/applications/${id}/reject`,
      { rejectReason },
    )
    return response.data.data
  },

  /** Swap partner confirms the shift swap (partner_pending → pending) */
  swapConfirm: async (id: string): Promise<IApplication> => {
    const response = await apiClient.patch<IApiResponse<IApplication>>(
      `/applications/${id}/swap-confirm`,
      {},
    )
    return response.data.data
  },

  /** Swap partner rejects the shift swap (partner_pending → rejected) */
  swapReject: async (id: string, rejectReason: string): Promise<IApplication> => {
    const response = await apiClient.patch<IApiResponse<IApplication>>(
      `/applications/${id}/swap-reject`,
      { rejectReason },
    )
    return response.data.data
  },

  /** Submits a revocation request for an approved leave application */
  requestRevoke: async (id: string, reason: string): Promise<IApplication> => {
    const response = await apiClient.post<IApiResponse<IApplication>>(
      `/applications/${id}/revoke-request`,
      { reason },
    )
    return response.data.data
  },

  /** Approves a pending leave revocation request */
  approveRevoke: async (id: string): Promise<IApplication> => {
    const response = await apiClient.patch<IApiResponse<IApplication>>(
      `/applications/${id}/revoke-approve`,
      {},
    )
    return response.data.data
  },

  /** Rejects a pending leave revocation request */
  rejectRevoke: async (id: string, rejectReason: string): Promise<IApplication> => {
    const response = await apiClient.patch<IApiResponse<IApplication>>(
      `/applications/${id}/revoke-reject`,
      { rejectReason },
    )
    return response.data.data
  },
}
