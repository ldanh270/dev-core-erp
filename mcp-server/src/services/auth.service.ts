import type { AxiosInstance } from "axios"

import { DEVCORE_API_CONSTANTS } from "../constants/devcore-api.constants.js"
import { LoginInput } from "../schemas/auth.schema.js"
import { GenericResponse, LoginResponse } from "../types/devcore-api.types.js"
import {
  createAuthedClient,
  devcoreClient,
  type AuthedClientFactory,
} from "../utils/devcore-client.js"
import { BaseApiService } from "./base-api.service.js"

/**
 * Handles DevCore ERP authentication API calls for MCP sessions.
 *
 * @layer Service
 */
export class AuthService extends BaseApiService {
  constructor(
    private readonly publicClient: AxiosInstance = devcoreClient,
    clientFactory: AuthedClientFactory = createAuthedClient,
  ) {
    super(clientFactory)
  }

  /**
   * Authenticates with DevCore ERP to obtain a JWT token and session cookies.
   *
   * @param input - Login credentials payload.
   * @returns Login response payload and any `Set-Cookie` headers returned by the API.
   */
  public async login(input: LoginInput): Promise<{ data: LoginResponse; cookies?: string[] }> {
    return this.execute(async () => {
      const response = await this.publicClient.post<LoginResponse>(
        DEVCORE_API_CONSTANTS.ENDPOINTS.AUTH.LOGIN,
        input,
      )
      return {
        data: response.data,
        cookies: response.headers["set-cookie"],
      }
    }, "Login failed from DevCore API")
  }

  /**
   * Invalidates the active session token on the DevCore ERP backend.
   *
   * @param session - Active session JWT and optional cookies.
   * @returns Generic logout confirmation payload.
   */
  public async logout(session: { jwt: string; cookies?: string[] }): Promise<GenericResponse> {
    return this.execute(async () => {
      const authedClient = this.client(session)
      const response = await authedClient.post<GenericResponse>(
        DEVCORE_API_CONSTANTS.ENDPOINTS.AUTH.LOGOUT,
      )
      return response.data
    }, "Logout failed from DevCore API")
  }
}

export const authService = new AuthService()
