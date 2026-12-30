import { DEVCORE_API_CONSTANTS } from "../constants/devcore-api.constants.js"
import type {
  IChangePasswordInput,
  ILinkEmployeeInput,
  IUpdateProfileInput,
} from "../schemas/profile.schema.js"
import type { ISessionData } from "../types/session.types.js"
import { BaseApiService } from "./base-api.service.js"

/**
 * Proxies self-service employee profile reads, edits, password changes, and account linking.
 *
 * @layer Service
 */
export class ProfileService extends BaseApiService {
  /**
   * Fetches the authenticated user's own employee profile.
   *
   * @param session - Active MCP session.
   * @returns Current user's profile payload.
   * @throws {Error} When the session is invalid or the backend request fails.
   */
  public async getMe(session: ISessionData) {
    return this.execute(async () => {
      const res = await this.client(session).get(DEVCORE_API_CONSTANTS.ENDPOINTS.PROFILE.ME)
      return res.data
    }, "Failed to fetch profile")
  }

  /**
   * Updates editable contact, banking, tax, and emergency fields on the caller's profile.
   *
   * @param session - Active MCP session.
   * @param data - Partial self-service profile fields to update.
   * @returns Updated profile payload.
   * @throws {Error} When field validation or persistence fails.
   */
  public async updateMe(session: ISessionData, data: IUpdateProfileInput) {
    return this.execute(async () => {
      const res = await this.client(session).patch(DEVCORE_API_CONSTANTS.ENDPOINTS.PROFILE.ME, data)
      return res.data
    }, "Failed to update profile")
  }

  /**
   * Placeholder for avatar uploads, which are currently unsupported over direct MCP filesystem paths.
   *
   * @param _session - Active MCP session.
   * @param _avatarPath - Local file path (unsupported over MCP transport).
   * @throws {Error} Always throws indicating file upload is not yet supported via MCP.
   */
  public async uploadAvatar(_session: ISessionData, _avatarPath: string): Promise<never> {
    return this.execute(async () => {
      throw new Error("File upload not fully supported in MCP via direct paths currently")
    }, "Failed to upload avatar")
  }

  /**
   * Rotates the authenticated user's password via `POST /api/profile/me/change-password`.
   *
   * @param session - Active MCP session.
   * @param data - Current password (when already set) and new password.
   * @returns Password change confirmation payload.
   * @throws {Error} When the current password is wrong or policy checks fail.
   */
  public async changePassword(session: ISessionData, data: IChangePasswordInput) {
    return this.execute(async () => {
      const res = await this.client(session).post(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROFILE.CHANGE_PASSWORD,
        data,
      )
      return res.data
    }, "Failed to change password")
  }

  /**
   * Links the authenticated account to a personal employee record using an HR access code.
   *
   * @param session - Active MCP session.
   * @param data - Target employee ID and verification access code.
   * @returns Link confirmation payload.
   * @throws {Error} When the access code is invalid or already claimed.
   */
  public async linkEmployee(session: ISessionData, data: ILinkEmployeeInput) {
    return this.execute(async () => {
      const res = await this.client(session).patch(
        DEVCORE_API_CONSTANTS.ENDPOINTS.PROFILE.LINK_EMPLOYEE,
        data,
      )
      return res.data
    }, "Failed to link employee profile")
  }
}

/** Shared profile service instance for MCP profile tools. */
export const profileService = new ProfileService()
