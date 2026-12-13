/** Standardized HTTP response envelope shared across backend controllers. */
export interface ApiResponse<T, TMeta = PaginationMeta> {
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
export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}
