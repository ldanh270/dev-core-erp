import apiClient from "@/lib/api-client"
import type {
  ICreateEmployeeDto,
  IEmployee,
  IEmployeeListQuery,
  IPaginatedEmployees,
  IUpdateEmployeeDto,
  IUpdateStatusDto,
} from "@/types/employee.types"

interface IApiResponse<T> {
  data: T
  error: { message: string; code?: string } | null
  status?: string
}

/**
 * HTTP API client for employee master data operations.
 */
export const employeeApi = {
  /**
   * Fetches paginated employee records based on optional query filters.
   *
   * @param query - Filter, search, and pagination parameters
   * @returns Paginated list of employees
   */
  list: async (query?: IEmployeeListQuery): Promise<IPaginatedEmployees> => {
    const response = await apiClient.get<IApiResponse<IPaginatedEmployees>>("/employees", {
      params: query,
    })
    return response.data.data
  },

  /**
   * Fetches a single employee by unique ID.
   *
   * @param id - Employee ID
   * @returns Employee details
   */
  getOne: async (id: string): Promise<IEmployee> => {
    const response = await apiClient.get<IApiResponse<IEmployee>>(`/employees/${id}`)
    return response.data.data
  },

  /**
   * Creates a new employee record.
   *
   * @param data - Employee creation data payload
   * @returns Created employee record
   */
  create: async (data: ICreateEmployeeDto): Promise<IEmployee> => {
    const response = await apiClient.post<IApiResponse<IEmployee>>("/employees", data)
    return response.data.data
  },

  /**
   * Updates fields of an existing employee record.
   *
   * @param id - Employee ID to update
   * @param data - Updated employee fields
   * @returns Updated employee record
   */
  update: async (id: string, data: IUpdateEmployeeDto): Promise<IEmployee> => {
    const response = await apiClient.patch<IApiResponse<IEmployee>>(`/employees/${id}`, data)
    return response.data.data
  },

  /**
   * Updates employment status (e.g. active, probation, terminated).
   *
   * @param id - Employee ID
   * @param data - Status update payload
   * @returns Updated employee record
   */
  updateStatus: async (id: string, data: IUpdateStatusDto): Promise<IEmployee> => {
    const response = await apiClient.patch<IApiResponse<IEmployee>>(`/employees/${id}/status`, data)
    return response.data.data
  },

  /**
   * Fetches list of employees eligible to act as workflow approvers.
   *
   * @returns Array of approver employee summaries
   */
  getApprovers: async (): Promise<IApprover[]> => {
    const response = await apiClient.get<IApiResponse<IApprover[]>>("/employees/approvers")
    return response.data.data
  },

  /**
   * Fetches the next sequential employee identifier (`Emp0001`, `Emp0002`, ...).
   */
  getNextCode: async (): Promise<string> => {
    const response =
      await apiClient.get<IApiResponse<{ employeeCode: string }>>("/employees/next-code")
    return response.data.data.employeeCode
  },
}

/**
 * Summary representation of an approver employee.
 */
export interface IApprover {
  id: string
  fullName: string
  role: string
  position: string | null
}
