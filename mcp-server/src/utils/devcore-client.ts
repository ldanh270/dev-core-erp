import axios, { AxiosInstance, InternalAxiosRequestConfig } from "axios"

import { DEVCORE_API_CONSTANTS } from "../constants/devcore-api.constants.js"
import { logger } from "./logger.js"

/** Axios request config augmented with a request start timestamp for latency logging. */
interface ITimedAxiosRequestConfig extends InternalAxiosRequestConfig {
  _startTime?: number
}

/** Narrowed Axios error shape used to format failed HTTP calls safely without `any`. */
interface IAxiosErrorShape {
  config?: ITimedAxiosRequestConfig
  response?: {
    status?: number
    data?: { message?: string; error?: { message?: string } }
  }
  message?: string
}

/**
 * Attaches request and response interceptors to log HTTP method, URL, status, and duration.
 *
 * @param client - Axios instance to instrument.
 * @param label - Short tag distinguishing public vs authenticated traffic in logs.
 */
function attachLoggingInterceptors(client: AxiosInstance, label: string): void {
  client.interceptors.request.use((config) => {
    const timedConfig = config as ITimedAxiosRequestConfig
    const method = config.method?.toUpperCase() ?? "?"
    const url = config.url ?? ""
    logger.http(`→ [${label}] ${method} ${url}`)
    if (process.env.DEBUG === "true" && config.data) {
      logger.debug("  Body:", config.data)
    }
    const authHeader = config.headers?.["Authorization"] || config.headers?.authorization
    if (label === "authed") {
      logger.debug("Authenticated request headers prepared", {
        hasAuthorization: Boolean(authHeader),
      })
    }
    timedConfig._startTime = Date.now()
    return timedConfig
  })

  client.interceptors.response.use(
    (response) => {
      const timedConfig = response.config as ITimedAxiosRequestConfig
      const elapsed = Date.now() - (timedConfig._startTime ?? Date.now())
      const method = response.config.method?.toUpperCase() ?? "?"
      const url = response.config.url ?? ""
      logger.success(`← [${label}] ${method} ${url} ${response.status} (${elapsed}ms)`)
      return response
    },
    (error: unknown) => {
      const err = (error ?? {}) as IAxiosErrorShape
      const config = err.config ?? ({} as ITimedAxiosRequestConfig)
      const elapsed = Date.now() - (config._startTime ?? Date.now())
      const method = config.method?.toUpperCase() ?? "?"
      const url = config.url ?? ""
      const status = err.response?.status ?? "ERR"
      const message =
        err.response?.data?.message ??
        err.response?.data?.error?.message ??
        err.message ??
        "Unknown error"
      logger.error(`← [${label}] ${method} ${url} ${status} (${elapsed}ms) — ${message}`)
      if (process.env.DEBUG === "true" && err.response?.data) {
        logger.debug("  Response body:", err.response.data)
      }
      return Promise.reject(error)
    },
  )
}

/** Default HTTP client for unauthenticated DevCore API requests (login, password reset). */
export const devcoreClient = axios.create({
  baseURL: DEVCORE_API_CONSTANTS.BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
})
attachLoggingInterceptors(devcoreClient, "public")

/** Legacy alias for `devcoreClient`. */
export const hrpClient = devcoreClient

/** Factory signature for creating session-scoped authenticated HTTP clients. */
export type AuthedClientFactory = (session: { jwt: string; cookies?: string[] }) => AxiosInstance

/**
 * Creates an authenticated Axios client carrying the session's Bearer token and optional cookies.
 *
 * @param session - Active user session credentials.
 * @returns Configured `AxiosInstance` with logging interceptors attached.
 */
export const createAuthedClient: AuthedClientFactory = (session) => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  }

  if (session.jwt) {
    headers["Authorization"] = `Bearer ${session.jwt}`
  }

  if (session.cookies && session.cookies.length > 0) {
    headers["Cookie"] = session.cookies.join("; ")
  }

  const client = axios.create({
    baseURL: DEVCORE_API_CONSTANTS.BASE_URL,
    headers,
    withCredentials: true,
  })
  attachLoggingInterceptors(client, "authed")
  return client
}
