import type { AxiosInstance } from "axios"

import { DEVCORE_API_CONSTANTS } from "../constants/devcore-api.constants.js"
import type { LoginInput } from "../schemas/auth.schema.js"
import type { IGenericResponse, ILoginResponse } from "../types/devcore-api.types.js"
import {
  type AuthedClientFactory,
  createAuthedClient,
  devcoreClient,
} from "../utils/devcore-client.js"
import { BaseApiService } from "./base-api.service.js"

/**
 * Handles DevCore ERP authentication API calls for MCP sessions.
 *
 * @layer Service
 */
export class AuthService extends BaseApiService {
  /**
   * Wires public and authenticated HTTP clients for DevCore authentication requests.
   *
   * @param publicClient - Unauthenticated Axios instance used for login calls.
   * @param clientFactory - Factory creating authenticated Axios instances for logout calls.
   */
  constructor(
    private readonly publicClient: AxiosInstance = devcoreClient,
    clientFactory: AuthedClientFactory = createAuthedClient,
  ) {
    super(clientFactory)
  }

  /**
   * Authenticates with DevCore ERP to obtain a JWT token and session cookies.
   *
   * @param input - Username and password credentials submitted via the browser login flow.
   * @returns Login response payload and any `Set-Cookie` headers returned by the API.
   * @throws {Error} When credentials are rejected or the backend is unreachable.
   */
  public async login(input: LoginInput): Promise<{ data: ILoginResponse; cookies?: string[] }> {
    return this.execute(async () => {
      const response = await this.publicClient.post<ILoginResponse>(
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
   * @throws {Error} When the logout request fails or times out.
   */
  public async logout(session: { jwt: string; cookies?: string[] }): Promise<IGenericResponse> {
    return this.execute(async () => {
      const authedClient = this.client(session)
      const response = await authedClient.post<IGenericResponse>(
        DEVCORE_API_CONSTANTS.ENDPOINTS.AUTH.LOGOUT,
      )
      return response.data
    }, "Logout failed from DevCore API")
  }
}

/** Default authentication service instance used by MCP auth routes and tools. */
export const authService = new AuthService()
