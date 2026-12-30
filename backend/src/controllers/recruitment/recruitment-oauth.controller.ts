import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { FRONTEND_URL } from "@/configs/system/oauth-google.config.ts"
import type { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import type { RecruitmentOAuthAccountService } from "@/services/recruitment-oauth-account.service.ts"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"
import { AppError } from "@/utils/error.util.ts"

import type { Response } from "express"

import { sendRecruitmentSuccess } from "./recruitment-controller.util.ts"

/**
 * HTTP controller handling recruitment connector OAuth account management
 * and the Google OAuth initiation/callback redirect flow.
 *
 * @layer Controller
 */
export class RecruitmentOAuthController {
  constructor(private readonly recruitmentOAuthAccountService: RecruitmentOAuthAccountService) {}

  private redirectToOAuthAccounts(res: Response, paramKey: "success" | "error", paramVal: string) {
    const safeVal = paramVal.replace(/[^a-zA-Z0-9_.-]/g, "_").slice(0, 64)
    const targetUrl = new URL("/recruitment/oauth-accounts", FRONTEND_URL)
    targetUrl.searchParams.set(paramKey, safeVal)
    res.setHeader("Location", targetUrl.toString())
    res.status(HttpStatusCode.FOUND).end()
  }

  /** Lists connected recruitment OAuth accounts owned by the authenticated employee. */
  listOAuthAccounts = async (req: IAuthRequest, res: Response) => {
    const userId = requireAuthenticatedEmployeeId(req)
    const result = await this.recruitmentOAuthAccountService.list(userId)
    sendRecruitmentSuccess(res, result)
  }

  /** Creates or updates OAuth credentials for an external recruitment channel. */
  upsertOAuthAccount = async (req: IAuthRequest, res: Response) => {
    const userId = requireAuthenticatedEmployeeId(req)
    const { channel, name, clientId, clientSecret, refreshToken } = req.body
    const result = await this.recruitmentOAuthAccountService.upsert(userId, {
      channel,
      name,
      clientId,
      clientSecret,
      refreshToken,
    })
    sendRecruitmentSuccess(res, result)
  }

  /** Deletes a connected recruitment OAuth account owned by the authenticated employee. */
  deleteOAuthAccount = async (req: IAuthRequest, res: Response) => {
    const userId = requireAuthenticatedEmployeeId(req)
    await this.recruitmentOAuthAccountService.delete(
      userId,
      (req.params.id || req.params.channel) as string,
    )
    res.status(HttpStatusCode.NO_CONTENT).send()
  }

  /**
   * Initiates the Google OAuth flow and returns the provider authorization URL.
   *
   * @param req - Authenticated request carrying `channel`, `name`, and optional `accountId` query params.
   * @param res - Express response returning `{ authUrl }`.
   */
  initiateGoogleOAuth = async (req: IAuthRequest, res: Response) => {
    const userId = requireAuthenticatedEmployeeId(req)
    const { channel, name, accountId } = req.query as {
      channel?: string
      name?: string
      accountId?: string
    }
    if (!channel || !name) {
      throw new AppError(
        "Thiếu channel hoặc name",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.CONTROLLER,
      )
    }

    const result = await this.recruitmentOAuthAccountService.initiateGoogleOAuthFlow(userId, {
      channel,
      name,
      accountId,
    })
    sendRecruitmentSuccess(res, result)
  }

  /**
   * Handles the Google OAuth callback redirect by delegating token exchange and persistence
   * to `RecruitmentOAuthAccountService`, then redirecting back to the frontend accounts page.
   *
   * @param req - Express request carrying Google OAuth callback query parameters.
   * @param res - Express response issuing a browser redirect to the frontend status URL.
   */
  handleGoogleOAuthCallback = async (req: IAuthRequest, res: Response) => {
    const query = req.query as {
      code?: string
      state?: string
      error?: string
    }
    const outcome = await this.recruitmentOAuthAccountService.completeGoogleOAuthCallback(query)
    this.redirectToOAuthAccounts(res, outcome.status, outcome.reason)
  }
}
