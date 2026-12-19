/** Standardized HTTP response envelope shared across backend controllers. */
export interface IApiResponse<T, TMeta = IPaginationMeta> {
  data: T | null
  error:
    | {
        message: string
        code: string
        meta?: unknown
        requestId?: string
      }
    | string
    | null
  meta?: TMeta
}

/** Pagination metadata returned alongside paginated collection responses. */
export interface IPaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}
