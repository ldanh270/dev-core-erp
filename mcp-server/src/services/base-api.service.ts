import axios, { AxiosInstance } from "axios"

import type { ISessionData } from "../types/session.types.js"
import { type AuthedClientFactory, createAuthedClient } from "../utils/devcore-client.js"

/** Expected error response body shape returned by the DevCore ERP backend. */
interface IErrorResponseBody {
  message?: string
  error?: { message?: string }
}

/**
 * Abstract base class for DevCore API service adapters in the MCP server.
 * Centralizes authenticated HTTP client creation (DIP) and Axios error normalization (DRY/AOP).
 *
 * @pattern Template Method
 * @layer Service
 */
export abstract class BaseApiService {
  /**
   * Initializes the base API service with an optional authenticated HTTP client factory.
   *
   * @param clientFactory - Factory producing session-scoped Axios clients; defaults to `createAuthedClient`.
   */
  constructor(private readonly clientFactory: AuthedClientFactory = createAuthedClient) {}

  /**
   * Creates an authenticated Axios client scoped to the caller's session.
   *
   * @param session - Active MCP session containing JWT and optional cookies.
   * @returns Configured Axios client.
   */
  protected client(session: Pick<ISessionData, "jwt" | "cookies">): AxiosInstance {
    return this.clientFactory(session)
  }

  /**
   * Executes an API request and normalizes Axios/network failures into clean `Error` instances.
   *
   * @param operation - Async request callback returning the response payload.
   * @param fallbackMessage - Message used when the API returns an error without a detail message.
   * @returns Resolved response payload.
   * @throws {Error} Normalized API or connection error.
   */
  protected async execute<T>(operation: () => Promise<T>, fallbackMessage: string): Promise<T> {
    try {
      return await operation()
    } catch (error: unknown) {
      this.handleError(error, fallbackMessage)
    }
  }

  /**
   * Translates an unknown Axios or network error into a standardized `Error` and throws it.
   *
   * @param error - Caught error value.
   * @param fallback - Default error message if response body provides none.
   * @throws {Error} Always throws with a normalized message.
   */
  protected handleError(error: unknown, fallback: string): never {
    if (axios.isAxiosError<IErrorResponseBody>(error)) {
      if (error.response) {
        const message =
          error.response.data?.message || error.response.data?.error?.message || fallback
        throw new Error(message)
      }
      throw new Error(`Connection error: ${error.message}`)
    }

    if (error instanceof Error) {
      throw new Error(`Connection error: ${error.message}`)
    }

    throw new Error(fallback)
  }
}
