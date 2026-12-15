import { API_BASE_URL, API_ENDPOINTS } from "@/config/api.config"
import { AUTH_MESSAGES } from "@/config/messages/auth.message"
import { ROUTES } from "@/config/routes.config"
import { HTTP_STATUS, SYSTEM_CONFIG } from "@/config/system.config"
import { routerNavigate } from "@/lib/router-navigator"
import { toast } from "@/lib/toast"
import { useAuthStore } from "@/store/auth-store"
import { type IApiError, normalizeApiError } from "@/utils/error-helper"

import axios from "axios"

/**
 * Shared Axios HTTP client configured with base URL, credential cookies,
 * explicit timeout, bearer token injection, 401 refresh queueing, and error normalization.
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: SYSTEM_CONFIG.HTTP.TIMEOUT_MS,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
})

let isRefreshing = false
let failedQueue: Array<{ resolve: (value?: unknown) => void; reject: (reason?: unknown) => void }> =
  []

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

const attachNormalizedError = (err: unknown): unknown => {
  if (err && typeof err === "object") {
    ;(err as { apiError?: IApiError }).apiError = normalizeApiError(err)
  }
  return err
}

/**
 * Public auth endpoints that must propagate their own 401 to the caller.
 * Auto-refresh on these would swallow the real error (e.g. invalid credentials).
 */
const PUBLIC_AUTH_PATHS: readonly string[] = [
  API_ENDPOINTS.AUTH.REFRESH,
  API_ENDPOINTS.AUTH.LOGIN,
  API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
  API_ENDPOINTS.AUTH.VALIDATE_RESET_TOKEN,
  API_ENDPOINTS.AUTH.RESET_PASSWORD,
]

const isPublicAuthPath = (url?: string): boolean => {
  if (!url) return false
  return PUBLIC_AUTH_PATHS.some((path) => url === path || url.startsWith(`${path}?`))
}

/** Injects the current bearer access token into outgoing API requests when available. */
apiClient.interceptors.request.use(
  (config) => {
    const accessToken = useAuthStore.getState().accessToken
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config
  },
  (error) => {
    return Promise.reject(attachNormalizedError(error))
  },
)

/**
 * Handles silent token refresh on 401 responses with concurrent request queueing
 * and attaches a normalized `IApiError` payload to all rejected responses.
 */
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // Skip refresh when status is not 401, endpoint is a public auth path, or request was already retried.
    if (
      error.response?.status !== HTTP_STATUS.UNAUTHORIZED ||
      isPublicAuthPath(originalRequest?.url) ||
      originalRequest?._retry
    ) {
      return Promise.reject(attachNormalizedError(error))
    }

    // Queue concurrent 401 requests while a refresh call is already in flight.
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject })
      })
        .then(() => {
          originalRequest._retry = true
          return apiClient(originalRequest)
        })
        .catch((err) => Promise.reject(attachNormalizedError(err)))
    }

    // Mark as retried to prevent infinite refresh loops.
    originalRequest._retry = true
    isRefreshing = true

    try {
      const refreshResponse = await apiClient.post(API_ENDPOINTS.AUTH.REFRESH)
      const refreshedToken = refreshResponse.data?.data?.accessToken
      const refreshedEmployee = refreshResponse.data?.data?.employee
      if (refreshedToken && refreshedEmployee) {
        useAuthStore.getState().setAuth(refreshedEmployee, refreshedToken)
      }
      processQueue(null)
      return apiClient(originalRequest)
    } catch (refreshError) {
      processQueue(refreshError, null)

      const refreshStatus = axios.isAxiosError(refreshError) ? refreshError.response?.status : null
      const sessionExpired =
        refreshStatus === HTTP_STATUS.UNAUTHORIZED || refreshStatus === HTTP_STATUS.FORBIDDEN

      // Preserve identity for transient network/5xx failures; protected routes fail closed and offer retry.
      const isAuthenticated = useAuthStore.getState().isAuthenticated
      if (sessionExpired && isAuthenticated) {
        useAuthStore.getState().clearAuth()
        localStorage.removeItem(SYSTEM_CONFIG.STORAGE_KEYS.AUTH_STORAGE)
        toast.error(AUTH_MESSAGES.SESSION_EXPIRED)
        routerNavigate(ROUTES.AUTH.LOGIN, { replace: true })
      }
      return Promise.reject(attachNormalizedError(refreshError))
    } finally {
      isRefreshing = false
    }
  },
)

export default apiClient
