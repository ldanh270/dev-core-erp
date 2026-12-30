/** Authenticated employee identity returned by DevCore ERP login endpoints. */
export interface IEmployeeDetails {
  id: string
  username: string
  email: string
  fullName: string
  role: string
}

/** Envelope returned by `POST /api/auth/login`, supporting both `token` and `accessToken` keys. */
export interface ILoginResponse {
  status: string
  token?: string
  accessToken?: string
  data: {
    token?: string
    accessToken?: string
    employee: IEmployeeDetails
  }
}

/** Generic DevCore ERP API response wrapper when no domain-specific DTO is declared. */
export interface IGenericResponse<T = unknown> {
  status: string
  message?: string
  data?: T
}
