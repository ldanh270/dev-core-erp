import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import {
  buildGoogleAuthUrl,
  exchangeGoogleCode,
  getGoogleOAuthConfig,
  getGoogleOAuthRedirectUri,
} from "@/configs/system/oauth-google.config.ts"
import { recruitmentOAuthAccountRepository } from "@/repositories/recruitment-oauth-account.repository.ts"
import { AppError } from "@/utils/error.util.ts"
import { consumeOAuthState, createOAuthState } from "@/utils/oauth-state.util.ts"

import { RecruitmentOAuthAccount } from "@prisma/client"

/** Safe public projection of a recruitment OAuth account with secret/token values stripped. */
export type RecruitmentOAuthAccountPublic = Pick<
  RecruitmentOAuthAccount,
  "id" | "userId" | "channel" | "name" | "clientId" | "createdAt" | "updatedAt"
> & {
  hasRefreshToken: boolean
}

/**
 * Maps a persisted `RecruitmentOAuthAccount` entity to a secret-free public DTO.
 * Never exposes encrypted `clientSecret` or `refreshToken` strings across API boundaries.
 *
 * @param account - Raw Prisma OAuth account entity.
 * @returns Sanitized public OAuth account projection.
 */
export const toPublicOAuthAccount = (
  account: RecruitmentOAuthAccount,
): RecruitmentOAuthAccountPublic => ({
  id: account.id,
  userId: account.userId,
  channel: account.channel,
  name: account.name,
  clientId: account.clientId,
  createdAt: account.createdAt,
  updatedAt: account.updatedAt,
  hasRefreshToken: account.refreshToken.length > 0,
})

/**
 * Business service managing encrypted OAuth connector accounts for external recruitment channels
 * (e.g. Google Forms). Separates public metadata listing from internal decrypted credential reads.
 *
 * @layer Service
 */
export class RecruitmentOAuthAccountService {
  constructor(private readonly repo = recruitmentOAuthAccountRepository) {}

  /**
   * Creates or updates an OAuth connector account for a user and returns its sanitized public projection.
   *
   * @param userId - CUID of the owning employee.
   * @param input - Channel identifier, label, client credentials, and refresh token.
   * @param accountId - Optional existing account CUID when updating in place.
   * @returns Sanitized public OAuth account DTO.
   */
  async upsert(
    userId: string,
    input: {
      channel: string
      name: string
      clientId: string
      clientSecret: string
      refreshToken: string
    },
    accountId?: string,
  ) {
    const account = await this.repo.upsert(userId, input, accountId)
    return toPublicOAuthAccount(account)
  }

  /**
   * Lists configured OAuth accounts as sanitized DTOs, optionally scoped to one owner.
   *
   * @param userId - Optional owner CUID; omits filter to return all organization accounts.
   * @returns Sanitized public OAuth account DTOs.
   */
  async list(userId?: string) {
    if (userId) {
      const accounts = await this.repo.listByUser(userId)
      return accounts.map(toPublicOAuthAccount)
    }
    const accounts = await this.repo.list()
    return accounts.map(toPublicOAuthAccount)
  }

  /**
   * Fetches the sanitized OAuth account for a user and recruitment channel.
   *
   * @param userId - CUID of the owning employee.
   * @param channel - External recruitment channel identifier.
   * @returns Sanitized public OAuth account DTO.
   * @throws {AppError} With `404 Not Found` when no account is configured for the channel.
   */
  async getByChannel(userId: string, channel: string) {
    const account = await this.repo.findByUserAndChannel(userId, channel)
    if (!account) {
      throw new AppError(
        `Tài khoản OAuth cho kênh ${channel} chưa được cấu hình`,
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    return toPublicOAuthAccount(account)
  }

  /**
   * Deletes an OAuth connector account owned by `userId`.
   *
   * @param userId - CUID of the owning employee.
   * @param id - CUID of the OAuth account to remove.
   * @returns Prisma batch delete result.
   * @throws {AppError} With `404 Not Found` when no matching account belongs to `userId`.
   */
  async delete(userId: string, id: string) {
    const result = await this.repo.delete(userId, id)
    if (result.count === 0) {
      throw new AppError(
        "Không tìm thấy tài khoản OAuth để xóa",
        HttpStatusCode.NOT_FOUND,
        ErrorLayer.SERVICE,
      )
    }
    return result
  }

  /**
   * Retrieves an OAuth account by ID with decrypted credentials for internal connector/OAuth-flow use only.
   *
   * @param id - CUID of the OAuth account.
   * @returns Decrypted account credentials, or `null` if not found.
   */
  async getByIdWithCredentials(id: string) {
    const account = await this.repo.findById(id)
    if (!account) return null
    return this.repo.decryptCredentials(account)
  }

  /**
   * Retrieves decrypted OAuth credentials for a user and channel for server-side API connectors.
   *
   * @param userId - CUID of the owning employee.
   * @param channel - External recruitment channel identifier.
   * @returns Decrypted `{ clientId, clientSecret, refreshToken }` tuple, or `null` when unconfigured.
   */
  async getCredentials(userId: string, channel: string) {
    const account = await this.repo.findByUserAndChannel(userId, channel)
    if (!account) return null
    const credentials = this.repo.decryptCredentials(account)
    return {
      clientId: credentials.clientId,
      clientSecret: credentials.clientSecret,
      refreshToken: credentials.refreshToken,
    }
  }

  /**
   * Persists OAuth credentials received from the Google OAuth callback flow and returns the sanitized DTO.
   *
   * @param userId - CUID of the user who initiated the OAuth flow.
   * @param channel - External recruitment channel identifier.
   * @param name - Display label for the connected account.
   * @param tokens - OAuth client credentials and refresh token.
   * @param accountId - Optional existing account CUID when reconnecting.
   * @returns Sanitized public OAuth account DTO.
   */
  async saveFromOAuthFlow(
    userId: string,
    channel: string,
    name: string,
    tokens: {
      clientId: string
      clientSecret: string
      refreshToken: string
    },
    accountId?: string,
  ) {
    const account = await this.repo.upsert(
      userId,
      {
        channel,
        name,
        ...tokens,
      },
      accountId,
    )
    return toPublicOAuthAccount(account)
  }

  /**
   * Builds the Google OAuth authorization redirect URL and persists a single-use signed state nonce.
   *
   * @param userId - CUID of the employee initiating the OAuth handshake.
   * @param input - Recruitment channel, display label, and optional existing account CUID for reconnects.
   * @returns Redirect URL to launch the Google OAuth consent screen.
   */
  async initiateGoogleOAuthFlow(
    userId: string,
    input: { channel: string; name: string; accountId?: string },
  ): Promise<{ authUrl: string }> {
    const config = await this.resolveGoogleOAuthConfig(userId, input.accountId)
    const state = await createOAuthState({
      userId,
      channel: input.channel,
      name: input.name,
      accountId: input.accountId,
    })
    return { authUrl: buildGoogleAuthUrl(state, config) }
  }

  /**
   * Completes the Google OAuth redirect callback by verifying single-use state, exchanging the
   * authorization code for tokens, and saving the encrypted connector account.
   *
   * @param query - Query parameters returned by Google OAuth (`code`, `state`, `error`).
   * @returns Redirect status and reason token for the frontend OAuth accounts page.
   */
  async completeGoogleOAuthCallback(query: {
    code?: string
    state?: string
    error?: string
  }): Promise<{ status: "success" | "error"; reason: string }> {
    const { code, state, error } = query
    if (!state || (!code && !error)) {
      return { status: "error", reason: "missing_params" }
    }

    try {
      const { userId, channel, name, accountId } = await consumeOAuthState(state)
      if (error) {
        return { status: "error", reason: error }
      }
      if (!code) {
        return { status: "error", reason: "missing_code" }
      }

      const config = await this.resolveGoogleOAuthConfig(userId, accountId)
      if (!config) {
        return { status: "error", reason: "missing_google_oauth_config" }
      }

      const tokens = await exchangeGoogleCode(code, config)
      await this.saveFromOAuthFlow(
        userId,
        channel,
        name,
        {
          clientId: config.clientId,
          clientSecret: config.clientSecret,
          refreshToken: tokens.refreshToken,
        },
        accountId,
      )

      return { status: "success", reason: "connected" }
    } catch {
      return { status: "error", reason: "token_exchange_failed" }
    }
  }

  private async resolveGoogleOAuthConfig(userId: string, accountId?: string) {
    let config = getGoogleOAuthConfig()
    if (accountId) {
      const existingAccount = await this.getByIdWithCredentials(accountId)
      if (
        existingAccount &&
        existingAccount.userId === userId &&
        existingAccount.clientId &&
        existingAccount.clientSecret
      ) {
        config = {
          clientId: existingAccount.clientId,
          clientSecret: existingAccount.clientSecret,
          redirectUri: config?.redirectUri ?? getGoogleOAuthRedirectUri(),
        }
      }
    }
    return config
  }
}

export const recruitmentOAuthAccountService = new RecruitmentOAuthAccountService()
