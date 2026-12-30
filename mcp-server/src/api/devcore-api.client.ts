import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios'

import {
  errorResponse,
  normalizeApiError,
  successResponse,
  type ApiResponse,
} from '../contracts/api.contract.js'
import { DevcoreApiError } from '../errors/devcore-api.error.js'
import { createAuthedClient, devcoreClient } from '../utils/devcore-client.js'

/** Minimal session credentials required to construct an authenticated DevCore API client. */
export type DevcoreApiSession = {
  jwt: string
  cookies?: string[]
}

/** Legacy alias for `DevcoreApiSession`. */
export type HrpApiSession = DevcoreApiSession

/**
 * Envelope-normalizing HTTP adapter over Axios for DevCore ERP backend requests.
 *
 * @pattern Adapter
 * @layer Infrastructure
 */
export class DevcoreApiClient {
  /**
   * Creates a client adapter bound to the supplied Axios instance.
   *
   * @param client - Pre-configured public or session-authenticated Axios instance.
   */
  constructor(private readonly client: AxiosInstance) {}

  /**
   * Executes an HTTP request and wraps both payloads and Axios failures in `ApiResponse<T>`.
   *
   * @param config - Axios request configuration (method, URL, params, payload).
   * @returns Normalized `{ data, error, meta }` response envelope.
   * @throws {unknown} Re-throws non-Axios runtime failures unchanged.
   */
  public async request<T>(config: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.request<T>(config)
      const body = response.data

      if (body && typeof body === 'object' && 'data' in body && 'error' in body) {
        return body as unknown as ApiResponse<T>
      }

      return successResponse(body)
    } catch (error: unknown) {
      if (!axios.isAxiosError(error)) {
        throw error
      }

      const apiError = normalizeApiError(
        error.response?.data,
        error.message || 'DevCore ERP API request failed',
        `HTTP_${error.response?.status ?? 'ERROR'}`,
      )
      return errorResponse(apiError, { status: error.response?.status ?? null })
    }
  }

  /**
   * Executes an HTTP request and unwraps `data`, throwing `DevcoreApiError` on API error envelopes.
   *
   * @param config - Axios request configuration.
   * @returns Unwrapped response payload of type `T`.
   * @throws {DevcoreApiError} When the API returns an error envelope or an HTTP failure status.
   */
  public async requestOrThrow<T>(config: AxiosRequestConfig): Promise<T> {
    const response = await this.request<T>(config)
    if (response.error) {
      throw new DevcoreApiError(response.error, this.statusFromMeta(response.meta))
    }
    return response.data as T
  }

  /**
   * Extracts a numeric HTTP status code from response metadata when present.
   *
   * @param meta - Arbitrary metadata attached to a normalized `ApiResponse`.
   * @returns Numeric HTTP status code, or `undefined` if unavailable.
   */
  private statusFromMeta(meta: unknown): number | undefined {
    if (!meta || typeof meta !== 'object') return undefined
    const status = (meta as Record<string, unknown>).status
    return typeof status === 'number' ? status : undefined
  }
}

/** Shared unauthenticated DevCore ERP API client instance. */
export const publicDevcoreApi = new DevcoreApiClient(devcoreClient)

/** Legacy alias for `publicDevcoreApi`. */
export const publicHrpApi = publicDevcoreApi

/**
 * Instantiates a session-scoped `DevcoreApiClient` carrying the caller's JWT and cookies.
 *
 * @param session - Active user session credentials.
 * @returns Authenticated `DevcoreApiClient` instance.
 */
export const createDevcoreApiClient = (session: DevcoreApiSession): DevcoreApiClient =>
  new DevcoreApiClient(createAuthedClient(session))

/** Legacy alias for `createDevcoreApiClient`. */
export const createHrpApiClient = createDevcoreApiClient

/** Legacy alias for `DevcoreApiClient`. */
export const HrpApiClient = DevcoreApiClient
