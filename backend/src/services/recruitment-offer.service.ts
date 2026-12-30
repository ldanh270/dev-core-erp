import {
  RECRUITMENT_APPLICATION_STATUS,
  RECRUITMENT_OFFER_STATUS,
} from "@/configs/entities/recruitment.config.ts"
import { getBgcGroupForLevel } from "@/configs/rules/recruitment.config.ts"
import { recruitmentApplicationRepository } from "@/repositories/recruitment-application.repository.ts"
import { recruitmentOfferRepository } from "@/repositories/recruitment-offer.repository.ts"
import type {
  ICreateOfferInput,
  ICreateOfferVersionInput,
  IListOffersQuery,
} from "@/types/recruitment.types.ts"
import { ConflictError, NotFoundError, ValidationError } from "@/utils/error.util.ts"

import { recruitmentApplicationService } from "./recruitment-application.service"

/** Allowed candidate response actions on a sent recruitment offer. */
export type OfferCandidateResponse = "accept" | "decline" | "negotiate"

const INACTIVE_OFFER_STATUSES: readonly string[] = [
  RECRUITMENT_OFFER_STATUS.DECLINED,
  RECRUITMENT_OFFER_STATUS.RESCINDED,
  RECRUITMENT_OFFER_STATUS.EXPIRED,
]

const VERSIONABLE_OR_RESCINDABLE_OFFER_STATUSES: readonly string[] = [
  RECRUITMENT_OFFER_STATUS.SENT,
  RECRUITMENT_OFFER_STATUS.ACCEPTED,
]

/**
 * Business service governing job offer drafting, sending, candidate responses, versioning,
 * rescinding, and expiration within the recruitment pipeline.
 * Dispatches candidate response actions via an Open/Closed strategy map.
 *
 * @pattern Strategy
 * @layer Service
 */
export class RecruitmentOfferService {
  private readonly responseHandlers: ReadonlyMap<
    OfferCandidateResponse,
    (id: string, responseNote?: string) => Promise<unknown>
  >

  constructor(
    private readonly offerRepo = recruitmentOfferRepository,
    private readonly applicationRepo = recruitmentApplicationRepository,
    private readonly applicationService = recruitmentApplicationService,
  ) {
    this.responseHandlers = new Map<
      OfferCandidateResponse,
      (id: string, responseNote?: string) => Promise<unknown>
    >([
      ["accept", (id, note) => this.acceptOffer(id, note)],
      ["decline", (id, note) => this.declineOffer(id, note)],
      ["negotiate", (id, note) => this.negotiateOffer(id, note)],
    ])
  }

  /**
   * Creates a draft job offer for an application currently in `FINAL_REVIEW` with no active offer.
   *
   * @param input - Application ID, compensation terms, and target start date.
   * @param createdById - CUID of the HR/recruiter authoring the draft offer.
   * @returns Newly created draft offer record.
   * @throws {ValidationError} When the application is not in `FINAL_REVIEW`.
   * @throws {ConflictError} When another active offer already exists for the application.
   */
  async create(input: ICreateOfferInput, createdById: string) {
    const application = await this.applicationService.findById(input.applicationId)
    if (application.status !== RECRUITMENT_APPLICATION_STATUS.FINAL_REVIEW) {
      throw new ValidationError("Application must be in final review status to create an offer")
    }

    const existingOffers = await this.offerRepo.findByApplication(input.applicationId)
    const hasActive = existingOffers.some((o) => !INACTIVE_OFFER_STATUSES.includes(o.status))
    if (hasActive) {
      throw new ConflictError("An active offer already exists for this application")
    }

    return this.offerRepo.create(input, createdById)
  }

  /**
   * Fetches an offer record by primary ID.
   *
   * @param id - CUID of the recruitment offer.
   * @returns Matching offer record.
   * @throws {NotFoundError} When no offer exists for `id`.
   */
  async findById(id: string) {
    const offer = await this.offerRepo.findById(id)
    if (!offer) {
      throw new NotFoundError("Offer not found")
    }
    return offer
  }

  /**
   * Lists all offers associated with a recruitment application.
   *
   * @param applicationId - CUID of the recruitment application.
   * @returns Matching offer records.
   */
  async findByApplication(applicationId: string) {
    return this.offerRepo.findByApplication(applicationId)
  }

  /**
   * Lists offers matching optional status, requisition, or search filters.
   *
   * @param query - Optional offer filter criteria.
   * @returns Matching offer records.
   */
  async list(query?: IListOffersQuery) {
    return this.offerRepo.list(query)
  }

  /**
   * Updates mutable terms on a `DRAFT` offer before it is sent to the candidate.
   *
   * @param id - CUID of the draft offer.
   * @param input - Partial offer fields to update.
   * @returns Updated offer record.
   * @throws {ConflictError} When the offer is no longer in `DRAFT` status.
   */
  async update(id: string, input: Partial<ICreateOfferInput>) {
    const existing = await this.findById(id)

    if (existing.status !== RECRUITMENT_OFFER_STATUS.DRAFT) {
      throw new ConflictError("Only draft offers can be updated")
    }

    return this.offerRepo.update(id, input)
  }

  /**
   * Sends a `DRAFT` offer to the candidate and transitions the parent application atomically.
   *
   * @param id - CUID of the draft offer to send.
   * @returns Sent offer record.
   * @throws {ConflictError} When the offer is not in `DRAFT` status.
   */
  async send(id: string) {
    const existing = await this.findById(id)

    if (existing.status !== RECRUITMENT_OFFER_STATUS.DRAFT) {
      throw new ConflictError("Only draft offers can be sent")
    }

    return this.offerRepo.sendAndTransition(id)
  }

  /**
   * Records a candidate's response (`accept`, `decline`, or `negotiate`) on a `SENT` offer.
   *
   * @param id - CUID of the sent offer.
   * @param response - Candidate action key dispatched through the response strategy map.
   * @param responseNote - Optional candidate commentary or negotiation terms.
   * @returns Updated offer record reflecting the candidate response.
   * @throws {ConflictError} When the offer is not currently `SENT`.
   * @throws {ValidationError} When `response` is not a registered action.
   */
  async respond(id: string, response: OfferCandidateResponse, responseNote?: string) {
    const existing = await this.findById(id)

    if (existing.status !== RECRUITMENT_OFFER_STATUS.SENT) {
      throw new ConflictError("Only sent offers can be responded to")
    }

    const handler = this.responseHandlers.get(response)
    if (!handler) {
      throw new ValidationError(`Unsupported offer response: ${response}`)
    }
    return handler(id, responseNote)
  }

  /** Accepts the offer and atomically provisions the tier-matched background check. */
  private async acceptOffer(id: string, responseNote?: string) {
    const existing = await this.findById(id)
    const application = await this.applicationRepo.findById(existing.applicationId)
    if (!application) throw new NotFoundError("Application not found")
    const positionLevel = application.requisition?.positionLevel ?? "junior"
    const bgcGroup = getBgcGroupForLevel(positionLevel)

    return this.offerRepo.acceptAndCreateBackgroundCheck(id, responseNote, bgcGroup)
  }

  /** Marks the offer declined and transitions the parent application to `OFFER_DECLINED`. */
  private async declineOffer(id: string, responseNote?: string) {
    const existing = await this.findById(id)
    const offer = await this.offerRepo.decline(id, responseNote)

    await this.applicationService.updateStatus(existing.applicationId, {
      status: RECRUITMENT_APPLICATION_STATUS.OFFER_DECLINED,
    })

    return offer
  }

  /** Appends candidate negotiation notes while keeping the offer in `SENT` status. */
  private async negotiateOffer(id: string, responseNote?: string) {
    const existing = await this.findById(id)

    await this.offerRepo.update(id, {
      notes: `${existing.notes ?? ""}\n[Negotiation Request]: ${responseNote ?? ""}`,
    })

    return this.findById(id)
  }

  /**
   * Appends a revised compensation version to an active `SENT` or `ACCEPTED` offer.
   *
   * @param input - Offer ID, revised terms, and mandatory `changeReason`.
   * @returns Newly created offer version record.
   * @throws {ConflictError} When the offer is neither `SENT` nor `ACCEPTED`.
   * @throws {ValidationError} When `changeReason` is omitted.
   */
  async createVersion(input: ICreateOfferVersionInput) {
    const existing = await this.findById(input.offerId)

    if (!VERSIONABLE_OR_RESCINDABLE_OFFER_STATUSES.includes(existing.status)) {
      throw new ConflictError("Can only create new versions for sent or accepted offers")
    }

    if (!input.changeReason) {
      throw new ValidationError("Change reason is required when creating a new version")
    }

    return this.offerRepo.createVersion(input)
  }

  /**
   * Rescinds a `SENT` or `ACCEPTED` offer and transitions the parent application to `OFFER_RESCINDED`.
   *
   * @param id - CUID of the offer to rescind.
   * @param reason - Optional audit rationale for rescinding the offer.
   * @returns Updated offer record.
   * @throws {ConflictError} When the offer is neither `SENT` nor `ACCEPTED`.
   */
  async rescind(id: string, reason?: string) {
    const existing = await this.findById(id)

    if (!VERSIONABLE_OR_RESCINDABLE_OFFER_STATUSES.includes(existing.status)) {
      throw new ConflictError("Only sent or accepted offers can be rescinded")
    }

    const offer = await this.offerRepo.rescind(id, reason)

    await this.applicationService.updateStatus(existing.applicationId, {
      status: RECRUITMENT_APPLICATION_STATUS.OFFER_RESCINDED,
    })

    return offer
  }

  /**
   * Marks an unanswered `SENT` offer as expired and closes the parent application as `OFFER_DECLINED`.
   *
   * @param id - CUID of the offer to expire.
   * @returns Expired offer record.
   * @throws {ConflictError} When the offer is not currently `SENT`.
   */
  async expire(id: string) {
    const existing = await this.findById(id)

    if (existing.status !== RECRUITMENT_OFFER_STATUS.SENT) {
      throw new ConflictError("Only sent offers can be expired")
    }

    const offer = await this.offerRepo.expire(id)

    await this.applicationService.updateStatus(existing.applicationId, {
      status: RECRUITMENT_APPLICATION_STATUS.OFFER_DECLINED,
    })

    return offer
  }

  /**
   * Lists revision history versions for a given recruitment offer.
   *
   * @param offerId - CUID of the parent offer.
   * @returns Chronological list of offer versions.
   */
  async getVersions(offerId: string) {
    return this.offerRepo.getVersions(offerId)
  }

  /**
   * Deletes an unsent `DRAFT` offer record.
   *
   * @param id - CUID of the draft offer to delete.
   * @throws {ConflictError} When the offer is no longer in `DRAFT` status.
   */
  async delete(id: string) {
    const existing = await this.findById(id)

    if (existing.status !== RECRUITMENT_OFFER_STATUS.DRAFT) {
      throw new ConflictError("Only draft offers can be deleted")
    }

    return this.offerRepo.delete(id)
  }

  /**
   * Aggregates recruitment offer counts grouped by status for analytics dashboards.
   *
   * @returns Offer status breakdown statistics.
   */
  async getStats() {
    return this.offerRepo.getStats()
  }
}

export const recruitmentOfferService = new RecruitmentOfferService()
