import { API_ENDPOINTS } from "@/config/api.config"
import { ATTENDANCE_QUERY_PARAMS } from "@/constants/attendance.constants"
import apiClient from "@/lib/api-client"
import type {
  IApplyWeeklyScheduleTemplatePayload,
  IApproval,
  IAssignSchedulePayload,
  IAttendanceMatrixQuery,
  IAttendanceMatrixResult,
  IAttendanceQuery,
  IAttendanceRecord,
  ICheckInOutRequest,
  ICreateShiftPayload,
  ICreateWeeklyScheduleTemplatePayload,
  IEmployeeShiftSummary,
  IHoliday,
  IHolidayPayload,
  IHolidayQuery,
  IOverrideShiftPayload,
  IPlannedWeek,
  IProcessApprovalPayload,
  ISchedule,
  IShiftChangeRequest,
  ISubmitShiftChangeRequestPayload,
  IUpdateShiftPayload,
  IUpdateWeeklyScheduleTemplatePayload,
  IWeeklyScheduleTemplate,
  IWorkingShift,
} from "@/types/attendance.types"

/**
 * ApiResponse envelope — standard format for all Backend responses.
 */
interface IApiResponse<T> {
  data: T
  error: { message: string; code?: string } | null
}

/**
 * shiftsApi — Data access layer for Working Shifts.
 */
export const shiftsApi = {
  /** Fetches all active and inactive shifts. */
  getAll: async (): Promise<IWorkingShift[]> => {
    const res = await apiClient.get<IApiResponse<IWorkingShift[]>>(API_ENDPOINTS.SHIFTS.BASE)
    return res.data.data
  },

  /** Fetches a single shift by its unique ID. */
  getById: async (id: string): Promise<IWorkingShift> => {
    const res = await apiClient.get<IApiResponse<IWorkingShift>>(
      `${API_ENDPOINTS.SHIFTS.BASE}/${id}`,
    )
    return res.data.data
  },

  /** Creates a new working shift definition. */
  create: async (data: ICreateShiftPayload): Promise<IWorkingShift> => {
    const res = await apiClient.post<IApiResponse<IWorkingShift>>(API_ENDPOINTS.SHIFTS.BASE, data)
    return res.data.data
  },

  /** Updates an existing shift definition using PATCH. */
  update: async (id: string, data: IUpdateShiftPayload): Promise<IWorkingShift> => {
    const res = await apiClient.patch<IApiResponse<IWorkingShift>>(
      `${API_ENDPOINTS.SHIFTS.BASE}/${id}`,
      data,
    )
    return res.data.data
  },

  /** Removes a shift definition from the system. */
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`${API_ENDPOINTS.SHIFTS.BASE}/${id}`)
  },
}

/**
 * schedulesApi — Data access layer for Shift Assignment Schedules.
 */
export const schedulesApi = {
  /** Fetches the planned schedule for the authenticated user on a specific date or current week. */
  getMy: async (date?: string): Promise<ISchedule | null> => {
    const res = await apiClient.get<IApiResponse<ISchedule | null>>(API_ENDPOINTS.SCHEDULES.MY, {
      params: date ? { [ATTENDANCE_QUERY_PARAMS.DATE]: date } : undefined,
    })
    return res.data.data
  },

  /** Fetches merged planned shifts (overrides + template) for the current user week. */
  getMyPlannedWeek: async (weekStart: string): Promise<IPlannedWeek> => {
    const res = await apiClient.get<IApiResponse<IPlannedWeek>>(API_ENDPOINTS.SCHEDULES.MY_WEEK, {
      params: { [ATTENDANCE_QUERY_PARAMS.WEEK_START]: weekStart },
    })
    return res.data.data
  },

  /** Fetches the entire history of shift assignments for the current user. */
  getMyAll: async (): Promise<ISchedule[]> => {
    const res = await apiClient.get<IApiResponse<ISchedule[]>>(API_ENDPOINTS.SCHEDULES.MY_ALL)
    return res.data.data
  },

  /** Fetches specific employee shifts for the authenticated user within a date range. */
  getMyShifts: async (startDate: string, endDate: string): Promise<IEmployeeShiftSummary[]> => {
    const res = await apiClient.get<IApiResponse<IEmployeeShiftSummary[]>>(
      API_ENDPOINTS.SCHEDULES.MY_SHIFTS,
      {
        params: { startDate, endDate },
      },
    )
    return res.data.data
  },

  /** Fetches EmployeeShifts for a specific employee (used for shift-swap partner shift selection). */
  getShiftsByEmployee: async (
    employeeId: string,
    startDate: string,
    endDate: string,
  ): Promise<IEmployeeShiftSummary[]> => {
    const res = await apiClient.get<IApiResponse<IEmployeeShiftSummary[]>>(
      API_ENDPOINTS.SCHEDULES.EMPLOYEE_SHIFTS(employeeId),
      { params: { startDate, endDate } },
    )
    return res.data.data
  },

  /** Fetches the planned schedule for a specific employee. */
  getByEmployee: async (employeeId: string, date?: string): Promise<ISchedule | null> => {
    const res = await apiClient.get<IApiResponse<ISchedule | null>>(
      API_ENDPOINTS.SCHEDULES.EMPLOYEE(employeeId),
      { params: date ? { [ATTENDANCE_QUERY_PARAMS.DATE]: date } : undefined },
    )
    return res.data.data
  },

  /** Fetches merged planned shifts for a specific employee week (admin PT assign). */
  getEmployeePlannedWeek: async (employeeId: string, weekStart: string): Promise<IPlannedWeek> => {
    const res = await apiClient.get<IApiResponse<IPlannedWeek>>(
      API_ENDPOINTS.SCHEDULES.EMPLOYEE_WEEK(employeeId),
      { params: { [ATTENDANCE_QUERY_PARAMS.WEEK_START]: weekStart } },
    )
    return res.data.data
  },

  /** Batch-fetches merged planned shifts for multiple employees in one request. */
  getEmployeesPlannedWeeks: async (
    employeeIds: string[],
    weekStart: string,
  ): Promise<Record<string, IPlannedWeek>> => {
    if (employeeIds.length === 0) return {}
    const res = await apiClient.get<IApiResponse<Record<string, IPlannedWeek>>>(
      API_ENDPOINTS.SCHEDULES.EMPLOYEES_WEEK,
      {
        params: {
          employeeIds: employeeIds.join(","),
          [ATTENDANCE_QUERY_PARAMS.WEEK_START]: weekStart,
        },
      },
    )
    return res.data.data
  },

  /** Fetches all schedule assignments for a specific employee. */
  getAllByEmployee: async (employeeId: string): Promise<ISchedule[]> => {
    const res = await apiClient.get<IApiResponse<ISchedule[]>>(
      API_ENDPOINTS.SCHEDULES.EMPLOYEE_ALL(employeeId),
    )
    return res.data.data
  },

  /** Assigns a shift schedule to an employee for a specific date range. */
  assign: async (data: IAssignSchedulePayload): Promise<ISchedule> => {
    const res = await apiClient.post<IApiResponse<ISchedule>>(API_ENDPOINTS.SCHEDULES.ASSIGN, data)
    return res.data.data
  },

  /** Overrides a single day's shift for an employee. */
  override: async (data: IOverrideShiftPayload): Promise<ISchedule> => {
    const res = await apiClient.post<IApiResponse<ISchedule>>(
      API_ENDPOINTS.SCHEDULES.OVERRIDE,
      data,
    )
    return res.data.data
  },
}

/**
 * attendanceApi — Data access layer for actual Check-In/Check-Out records.
 */
export const attendanceApi = {
  /** Workforce attendance grouped into week/month matrix cells. */
  getMatrix: async (query: IAttendanceMatrixQuery): Promise<IAttendanceMatrixResult> => {
    const res = await apiClient.get<IApiResponse<IAttendanceMatrixResult>>(
      API_ENDPOINTS.ATTENDANCE.MATRIX,
      { params: query },
    )
    return res.data.data
  },

  /** Fetches attendance logs filtered by date range, employee, or status. */
  getRecords: async (query?: IAttendanceQuery): Promise<IAttendanceRecord[]> => {
    const res = await apiClient.get<IApiResponse<IAttendanceRecord[]>>(
      API_ENDPOINTS.ATTENDANCE.BASE,
      {
        params: {
          ...query,
          personalOnly: query?.personalOnly ? "true" : undefined,
        },
      },
    )
    return res.data.data
  },

  /** Single-button fingerprint/scanner punch endpoint used by VirtualScanner. */
  scan: async (
    data: ICheckInOutRequest,
  ): Promise<{
    punch: { id: string; punchedAt: string }
    resolvedAction: "IN" | "OUT" | null
    record: IAttendanceRecord | null
    records: IAttendanceRecord[]
  }> => {
    const res = await apiClient.post<
      IApiResponse<{
        punch: { id: string; punchedAt: string }
        resolvedAction: "IN" | "OUT" | null
        record: IAttendanceRecord | null
        records: IAttendanceRecord[]
      }>
    >(API_ENDPOINTS.ATTENDANCE.SCAN, {
      location: {
        lat: Number(data.location.lat),
        lng: Number(data.location.lng),
      },
    })
    return res.data.data
  },

  /** Downloads the attendance CSV export via cookie-authenticated `apiClient`. */
  downloadExportCsv: async (query?: IAttendanceQuery): Promise<Blob> => {
    const params: Record<string, string> = {}
    if (query?.startDate) params[ATTENDANCE_QUERY_PARAMS.START_DATE] = query.startDate
    if (query?.endDate) params[ATTENDANCE_QUERY_PARAMS.END_DATE] = query.endDate
    if (query?.employeeId) params[ATTENDANCE_QUERY_PARAMS.EMPLOYEE_ID] = query.employeeId
    if (query?.status) params[ATTENDANCE_QUERY_PARAMS.STATUS] = query.status
    const res = await apiClient.get<Blob>(API_ENDPOINTS.ATTENDANCE.EXPORT, {
      params,
      responseType: "blob",
    })
    return res.data
  },
}

/**
 * shiftChangeRequestsApi — Data access layer for swapping shifts between colleagues.
 */
export const shiftChangeRequestsApi = {
  /** Submits a new swap request. */
  submit: async (data: ISubmitShiftChangeRequestPayload): Promise<IShiftChangeRequest> => {
    const res = await apiClient.post<IApiResponse<IShiftChangeRequest>>(
      API_ENDPOINTS.SHIFT_CHANGE_REQUESTS.BASE,
      data,
    )
    return res.data.data
  },

  /** Fetches all swap requests sent by the current user. */
  getMine: async (): Promise<IShiftChangeRequest[]> => {
    const res = await apiClient.get<IApiResponse<IShiftChangeRequest[]>>(
      API_ENDPOINTS.SHIFT_CHANGE_REQUESTS.MINE,
    )
    return res.data.data
  },
}

/**
 * approvalsApi — Data access layer for administrative approval workflows.
 */
export const approvalsApi = {
  /** Fetches all pending requests that require the current user's approval action. */
  getPending: async (): Promise<IApproval[]> => {
    const res = await apiClient.get<IApiResponse<IApproval[]>>(API_ENDPOINTS.APPROVALS.BASE)
    return res.data.data
  },

  /** Processes a request (Approve or Reject) with an optional reason. */
  process: async (id: string, data: IProcessApprovalPayload): Promise<IApproval> => {
    const res = await apiClient.patch<IApiResponse<IApproval>>(
      API_ENDPOINTS.APPROVALS.APPLICATION(id),
      data,
    )
    return res.data.data
  },
}

/**
 * holidaysApi — Data access layer for holiday calendar management.
 */
export const holidaysApi = {
  getAll: async (query?: IHolidayQuery): Promise<IHoliday[]> => {
    const res = await apiClient.get<IApiResponse<IHoliday[]>>(API_ENDPOINTS.HOLIDAYS.BASE, {
      params: query,
    })
    return res.data.data
  },

  create: async (data: IHolidayPayload): Promise<IHoliday[]> => {
    const res = await apiClient.post<IApiResponse<IHoliday[]>>(API_ENDPOINTS.HOLIDAYS.BASE, data)
    return res.data.data
  },

  update: async (id: string, data: Partial<IHolidayPayload>): Promise<IHoliday> => {
    const res = await apiClient.patch<IApiResponse<IHoliday>>(
      `${API_ENDPOINTS.HOLIDAYS.BASE}/${id}`,
      data,
    )
    return res.data.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`${API_ENDPOINTS.HOLIDAYS.BASE}/${id}`)
  },
}

/**
 * weeklyScheduleTemplatesApi — Reusable rotating weekly shift pattern templates.
 */
export const weeklyScheduleTemplatesApi = {
  getAll: async (): Promise<IWeeklyScheduleTemplate[]> => {
    const res = await apiClient.get<IApiResponse<IWeeklyScheduleTemplate[]>>(
      API_ENDPOINTS.WEEKLY_SCHEDULE_TEMPLATES.BASE,
    )
    return res.data.data
  },

  getById: async (id: string): Promise<IWeeklyScheduleTemplate> => {
    const res = await apiClient.get<IApiResponse<IWeeklyScheduleTemplate>>(
      `${API_ENDPOINTS.WEEKLY_SCHEDULE_TEMPLATES.BASE}/${id}`,
    )
    return res.data.data
  },

  create: async (data: ICreateWeeklyScheduleTemplatePayload): Promise<IWeeklyScheduleTemplate> => {
    const res = await apiClient.post<IApiResponse<IWeeklyScheduleTemplate>>(
      API_ENDPOINTS.WEEKLY_SCHEDULE_TEMPLATES.BASE,
      data,
    )
    return res.data.data
  },

  update: async (
    id: string,
    data: IUpdateWeeklyScheduleTemplatePayload,
  ): Promise<IWeeklyScheduleTemplate> => {
    const res = await apiClient.patch<IApiResponse<IWeeklyScheduleTemplate>>(
      `${API_ENDPOINTS.WEEKLY_SCHEDULE_TEMPLATES.BASE}/${id}`,
      data,
    )
    return res.data.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`${API_ENDPOINTS.WEEKLY_SCHEDULE_TEMPLATES.BASE}/${id}`)
  },

  apply: async (
    templateId: string,
    data: IApplyWeeklyScheduleTemplatePayload,
  ): Promise<unknown[]> => {
    const res = await apiClient.post<IApiResponse<unknown[]>>(
      API_ENDPOINTS.WEEKLY_SCHEDULE_TEMPLATES.APPLY(templateId),
      data,
    )
    return res.data.data
  },
}
