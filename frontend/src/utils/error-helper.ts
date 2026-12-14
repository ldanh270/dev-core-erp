import { API_ERROR_CODES, HTTP_STATUS } from "@/config/system.config"

import axios from "axios"

/** Normalized error contract produced by the HTTP interceptor and error utilities. */
export interface IApiError {
  code: string
  message: string
  status: number | null
  meta: unknown
  requestId: string | null
  isServerError: boolean
  isNetworkError: boolean
  isCanceled: boolean
}

interface IValidationMetaItem {
  field?: string
  message: string
}

interface IErrorResponseBody {
  message?: string
  error?: {
    message?: string
    code?: string
    meta?: unknown
    requestId?: string
  }
}

const GENERIC_SERVER_ERROR_MESSAGE = "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau."
const GENERIC_FALLBACK_ERROR_MESSAGE = "Đã xảy ra lỗi"

const formatServerErrorMessage = (requestId: string | null): string =>
  requestId
    ? `${GENERIC_SERVER_ERROR_MESSAGE} (Mã lỗi: ${requestId})`
    : GENERIC_SERVER_ERROR_MESSAGE

const formatValidationMeta = (meta: unknown): string | null => {
  if (!Array.isArray(meta)) return null
  const items = meta.filter(
    (item): item is IValidationMetaItem =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof (item as IValidationMetaItem).message === "string",
  )
  if (items.length === 0) return null
  return items.map((m) => (m.field ? `${m.field}: ${m.message}` : m.message)).join(", ")
}

/**
 * Normalizes any thrown Axios, network, or runtime error into a single `IApiError` contract.
 * Masks raw 5xx server messages so internal technical details are never shown to end users.
 *
 * @param err - Unknown error caught in an interceptor, try/catch block, or query `onError` handler.
 * @returns Normalized `IApiError` object with stable `code` and user-safe `message`.
 */
export const normalizeApiError = (err: unknown): IApiError => {
  if (axios.isCancel(err)) {
    return {
      code: API_ERROR_CODES.REQUEST_CANCELED,
      message: "",
      status: null,
      meta: null,
      requestId: null,
      isServerError: false,
      isNetworkError: false,
      isCanceled: true,
    }
  }

  if (err && typeof err === "object" && "apiError" in err) {
    const existing = (err as { apiError?: IApiError }).apiError
    if (existing) return existing
  }

  if (err && typeof err === "object" && "response" in err) {
    const axiosLike = err as {
      code?: string
      response?: { status?: number; data?: IErrorResponseBody }
    }
    const status = axiosLike.response?.status ?? null
    const responseData = axiosLike.response?.data
    const errorObj = responseData?.error
    const requestId = errorObj?.requestId ?? null
    const isServerError = status !== null && status >= HTTP_STATUS.INTERNAL_SERVER_ERROR

    if (axiosLike.code === API_ERROR_CODES.REQUEST_CANCELED) {
      return {
        code: API_ERROR_CODES.REQUEST_CANCELED,
        message: "",
        status,
        meta: null,
        requestId,
        isServerError: false,
        isNetworkError: false,
        isCanceled: true,
      }
    }

    if (axiosLike.code === API_ERROR_CODES.NETWORK_ERROR && !axiosLike.response) {
      return {
        code: API_ERROR_CODES.NETWORK_ERROR,
        message: "Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng và thử lại.",
        status: null,
        meta: null,
        requestId: null,
        isServerError: false,
        isNetworkError: true,
        isCanceled: false,
      }
    }

    if (isServerError) {
      return {
        code: errorObj?.code ?? API_ERROR_CODES.INTERNAL_SERVER_ERROR,
        message: formatServerErrorMessage(requestId),
        status,
        meta: null,
        requestId,
        isServerError: true,
        isNetworkError: false,
        isCanceled: false,
      }
    }

    if (errorObj) {
      const code = errorObj.code ?? API_ERROR_CODES.UNKNOWN_ERROR
      const validationMessage =
        code === API_ERROR_CODES.VALIDATION_ERROR ? formatValidationMeta(errorObj.meta) : null
      return {
        code,
        message: validationMessage ?? errorObj.message ?? GENERIC_FALLBACK_ERROR_MESSAGE,
        status,
        meta: errorObj.meta ?? null,
        requestId,
        isServerError: false,
        isNetworkError: false,
        isCanceled: false,
      }
    }

    if (responseData?.message) {
      return {
        code: API_ERROR_CODES.UNKNOWN_ERROR,
        message: responseData.message,
        status,
        meta: null,
        requestId: null,
        isServerError: false,
        isNetworkError: false,
        isCanceled: false,
      }
    }
  }

  if (axios.isAxiosError(err)) {
    const isNetworkError =
      err.code === API_ERROR_CODES.NETWORK_ERROR || err.code === API_ERROR_CODES.REQUEST_TIMEOUT
    return {
      code: err.code ?? API_ERROR_CODES.UNKNOWN_ERROR,
      message: isNetworkError
        ? "Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng và thử lại."
        : GENERIC_FALLBACK_ERROR_MESSAGE,
      status: err.response?.status ?? null,
      meta: null,
      requestId: null,
      isServerError: false,
      isNetworkError,
      isCanceled: err.code === API_ERROR_CODES.REQUEST_CANCELED,
    }
  }

  if (err instanceof Error) {
    return {
      code: API_ERROR_CODES.UNKNOWN_ERROR,
      message: err.message || GENERIC_FALLBACK_ERROR_MESSAGE,
      status: null,
      meta: null,
      requestId: null,
      isServerError: false,
      isNetworkError: false,
      isCanceled: false,
    }
  }

  return {
    code: API_ERROR_CODES.UNKNOWN_ERROR,
    message: GENERIC_FALLBACK_ERROR_MESSAGE,
    status: null,
    meta: null,
    requestId: null,
    isServerError: false,
    isNetworkError: false,
    isCanceled: false,
  }
}

/**
 * Extracts a user-safe error message from an unknown error object.
 * Masks raw 5xx server messages and formats validation error details when present.
 *
 * @param err - Unknown error caught in try/catch or React Query `onError` handler.
 * @returns Human-readable, user-safe error message string.
 */
export const extractErrorMessage = (err: unknown): string => normalizeApiError(err).message
