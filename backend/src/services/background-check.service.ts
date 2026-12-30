import { BGC_STATUS, RECRUITMENT_OFFER_STATUS } from "@/configs/entities/recruitment.config.ts"
import { BGC_CHECKS } from "@/configs/rules/recruitment.config.ts"
import { backgroundCheckRepository } from "@/repositories/background-check.repository.ts"
import { recruitmentOfferRepository } from "@/repositories/recruitment-offer.repository.ts"
import type {
  ICreateBackgroundCheckInput,
  IListBackgroundChecksQuery,
  IUpdateBackgroundCheckInput,
} from "@/types/recruitment.types.ts"
import { ConflictError, NotFoundError, ValidationError } from "@/utils/error.util.ts"

/**
 * Business service governing pre-onboarding candidate background checks (`PENDING -> IN_PROGRESS -> PASSED/FAILED`).
 * Enforces offer acceptance preconditions and required checklist completion per BGC tier group.
 *
 * @layer Service
 */
export class BackgroundCheckService {
  constructor(
    private readonly bgcRepo = backgroundCheckRepository,
    private readonly offerRepo = recruitmentOfferRepository,
  ) {}

  /**
   * Creates a background check record for an accepted recruitment offer.
   *
   * @param input - Offer ID and verification tier group (`A`–`D`).
   * @returns Newly created background check record.
   * @throws {NotFoundError} When the referenced offer does not exist.
   * @throws {ValidationError} When the offer has not yet been accepted by the candidate.
   */
  async create(input: ICreateBackgroundCheckInput) {
    const offer = await this.offerRepo.findById(input.offerId)
    if (!offer) {
      throw new NotFoundError("Offer not found")
    }

    if (offer.status !== RECRUITMENT_OFFER_STATUS.ACCEPTED) {
      throw new ValidationError("Background check can only be created for accepted offers")
    }

    return this.bgcRepo.createForOffer(input.offerId, input.group)
  }

  /**
   * Retrieves a background check record by primary ID.
   *
   * @param id - CUID of the background check.
   * @returns Matching background check record.
   * @throws {NotFoundError} When no record exists for `id`.
   */
  async findById(id: string) {
    const bgc = await this.bgcRepo.findById(id)
    if (!bgc) {
      throw new NotFoundError("Background check not found")
    }
    return bgc
  }

  /**
   * Looks up the background check linked to a recruitment offer.
   *
   * @param offerId - CUID of the recruitment offer.
   * @returns Associated background check, or `null` if none exists.
   */
  async findByOffer(offerId: string) {
    return this.bgcRepo.findByOffer(offerId)
  }

  /**
   * Lists all background checks associated with a candidate across offers.
   *
   * @param candidateId - CUID of the candidate.
   * @returns Matching background check records.
   */
  async findByCandidate(candidateId: string) {
    return this.bgcRepo.findByCandidate(candidateId)
  }

  /**
   * Lists background checks matching optional status, group, or search query parameters.
   *
   * @param query - Optional filter criteria.
   * @returns Matching background check records.
   */
  async list(query?: IListBackgroundChecksQuery) {
    return this.bgcRepo.list(query)
  }

  /**
   * Updates verification checklist fields on an `IN_PROGRESS` background check.
   * Direct status mutations are rejected; callers must use `start` or `complete`.
   *
   * @param id - CUID of the background check.
   * @param input - Checklist flags and verifier notes.
   * @param checkedById - Optional CUID of the employee recording the update.
   * @returns Updated background check record.
   * @throws {ConflictError} When the check is not `IN_PROGRESS`.
   * @throws {ValidationError} When `input.status` is supplied directly.
   */
  async update(id: string, input: IUpdateBackgroundCheckInput, checkedById?: string) {
    const existing = await this.findById(id)

    if (existing.status !== BGC_STATUS.IN_PROGRESS) {
      throw new ConflictError("Cannot update completed background checks")
    }
    if (input.status !== undefined) {
      throw new ValidationError("Background check status is changed only by commands")
    }
    return this.bgcRepo.update(id, input, checkedById)
  }

  /**
   * Transitions a `PENDING` background check to `IN_PROGRESS`.
   *
   * @param id - CUID of the background check to start.
   * @returns Updated background check record.
   * @throws {ConflictError} When the check is no longer in `PENDING` state.
   */
  async start(id: string) {
    const existing = await this.findById(id)

    if (existing.status !== BGC_STATUS.PENDING) {
      throw new ConflictError("Background check has already been started")
    }

    return this.bgcRepo.updateStatus(id, BGC_STATUS.IN_PROGRESS)
  }

  /**
   * Finalizes an `IN_PROGRESS` background check as passed or failed after verifying required group checks.
   *
   * @param id - CUID of the background check.
   * @param passed - `true` to mark passed, `false` to mark failed.
   * @param completedById - CUID of the actor completing verification.
   * @param failReason - Optional failure rationale when `passed` is `false`.
   * @returns Completed background check record.
   * @throws {ConflictError} When the check is not `IN_PROGRESS`.
   * @throws {ValidationError} When `passed` is `true` while required group items remain unchecked.
   */
  async complete(id: string, passed: boolean, completedById: string, failReason?: string) {
    const existing = await this.findById(id)

    if (existing.status !== BGC_STATUS.IN_PROGRESS) {
      throw new ConflictError("Background check must be in progress to complete")
    }

    // Field names come from the static BGC_CHECKS configuration, never user input.
    const requiredChecks = BGC_CHECKS[existing.group]
    const existingMap = new Map(Object.entries(existing))
    const allChecksDone = requiredChecks.every(({ field }) => existingMap.get(field) === true)

    if (!allChecksDone && passed) {
      throw new ValidationError("Not all required checks have been completed")
    }

    return this.bgcRepo.complete(id, passed, completedById, failReason)
  }

  /**
   * Deletes a `PENDING` background check record that has not started yet.
   *
   * @param id - CUID of the background check to delete.
   * @throws {ConflictError} When the check is already in progress or finalized.
   */
  async delete(id: string) {
    const existing = await this.findById(id)

    if (existing.status !== BGC_STATUS.PENDING) {
      throw new ConflictError("Only pending background checks can be deleted")
    }

    return this.bgcRepo.delete(id)
  }

  /**
   * Aggregates background check counts grouped by status for recruitment dashboards.
   *
   * @returns Status count statistics.
   */
  async getStats() {
    return this.bgcRepo.getStats()
  }
}

export const backgroundCheckService = new BackgroundCheckService()
