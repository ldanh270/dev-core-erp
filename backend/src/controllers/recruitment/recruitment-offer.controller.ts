import { HttpStatusCode } from "@/configs/system/http.config.ts"
import type { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  completeBackgroundCheckSchema,
  createBackgroundCheckSchema,
  createOfferSchema,
  listBackgroundChecksQuerySchema,
  listOffersQuerySchema,
  offerActionReasonSchema,
  respondToOfferSchema,
  updateBackgroundCheckSchema,
} from "@/schemas/recruitment.schema.ts"
import type { BackgroundCheckService } from "@/services/background-check.service.ts"
import type { RecruitmentOfferService } from "@/services/recruitment-offer.service.ts"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"

import type { Response } from "express"

import {
  parseRecruitmentPayload,
  sendRecruitmentCreated,
  sendRecruitmentSuccess,
} from "./recruitment-controller.util.ts"

/**
 * HTTP controller handling candidate compensation offers (lifecycle, responses, versions)
 * and post-offer background check verification workflows.
 *
 * @layer Controller
 */
export class RecruitmentOfferController {
  constructor(
    private readonly recruitmentOfferService: RecruitmentOfferService,
    private readonly backgroundCheckService: BackgroundCheckService,
  ) {}

  /** Creates a new draft recruitment offer for a candidate application. */
  createOffer = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(createOfferSchema, req.body)
    const result = await this.recruitmentOfferService.create(
      body,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentCreated(res, result)
  }

  /** Retrieves a single recruitment offer by ID. */
  getOffer = async (req: IAuthRequest, res: Response) => {
    const result = await this.recruitmentOfferService.findById(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Lists paginated recruitment offers matching status or search filters. */
  listOffers = async (req: IAuthRequest, res: Response) => {
    const query = parseRecruitmentPayload(listOffersQuerySchema, req.query)
    const result = await this.recruitmentOfferService.list(query)
    sendRecruitmentSuccess(res, result)
  }

  /** Updates mutable compensation or date fields on a draft offer. */
  updateOffer = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(createOfferSchema.partial(), req.body)
    const result = await this.recruitmentOfferService.update(req.params.id as string, body)
    sendRecruitmentSuccess(res, result)
  }

  /** Transitions a draft offer to sent status. */
  sendOffer = async (req: IAuthRequest, res: Response) => {
    const result = await this.recruitmentOfferService.send(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Records a candidate's response (accept, decline, or negotiate) to a sent offer. */
  respondToOffer = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(respondToOfferSchema, req.body)
    const result = await this.recruitmentOfferService.respond(
      body.offerId,
      body.response,
      body.responseNote,
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Rescinds an active offer with a documented audit reason. */
  rescindOffer = async (req: IAuthRequest, res: Response) => {
    const { reason } = parseRecruitmentPayload(offerActionReasonSchema, req.body)
    const result = await this.recruitmentOfferService.rescind(req.params.id as string, reason)
    sendRecruitmentSuccess(res, result)
  }

  /** Marks an overdue sent offer as expired. */
  expireOffer = async (req: IAuthRequest, res: Response) => {
    const result = await this.recruitmentOfferService.expire(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Lists immutable historical revision snapshots for an offer. */
  getOfferVersions = async (req: IAuthRequest, res: Response) => {
    const result = await this.recruitmentOfferService.getVersions(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Returns aggregate offer counts grouped by status. */
  getOfferStats = async (_req: IAuthRequest, res: Response) => {
    const result = await this.recruitmentOfferService.getStats()
    sendRecruitmentSuccess(res, result)
  }

  /** Initiates a background check record linked to an accepted offer. */
  createBackgroundCheck = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(createBackgroundCheckSchema, req.body)
    const result = await this.backgroundCheckService.create(body)
    sendRecruitmentCreated(res, result)
  }

  /** Retrieves a background check record by ID. */
  getBackgroundCheck = async (req: IAuthRequest, res: Response) => {
    const result = await this.backgroundCheckService.findById(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Retrieves the background check record linked to a specific offer ID. */
  getBackgroundCheckByOffer = async (req: IAuthRequest, res: Response) => {
    const result = await this.backgroundCheckService.findByOffer(req.params.offerId as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Lists paginated background checks matching status or group filters. */
  listBackgroundChecks = async (req: IAuthRequest, res: Response) => {
    const query = parseRecruitmentPayload(listBackgroundChecksQuerySchema, req.query)
    const result = await this.backgroundCheckService.list(query)
    sendRecruitmentSuccess(res, result)
  }

  /** Updates mutable verification details on a background check record. */
  updateBackgroundCheck = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(updateBackgroundCheckSchema, req.body)
    const result = await this.backgroundCheckService.update(
      req.params.id as string,
      body,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Transitions a pending background check into `IN_PROGRESS`. */
  startBackgroundCheck = async (req: IAuthRequest, res: Response) => {
    const result = await this.backgroundCheckService.start(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Completes an in-progress background check with a pass/fail verdict and optional reason. */
  completeBackgroundCheck = async (req: IAuthRequest, res: Response) => {
    const { passed, failReason } = parseRecruitmentPayload(completeBackgroundCheckSchema, req.body)
    const result = await this.backgroundCheckService.complete(
      req.params.id as string,
      passed,
      requireAuthenticatedEmployeeId(req),
      failReason,
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Deletes a background check record by ID. */
  deleteBackgroundCheck = async (req: IAuthRequest, res: Response) => {
    await this.backgroundCheckService.delete(req.params.id as string)
    res.status(HttpStatusCode.NO_CONTENT).send()
  }

  /** Returns aggregate background check counts grouped by status. */
  getBackgroundCheckStats = async (_req: IAuthRequest, res: Response) => {
    const result = await this.backgroundCheckService.getStats()
    sendRecruitmentSuccess(res, result)
  }
}
