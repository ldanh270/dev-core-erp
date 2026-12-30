import { interviewRoundRepository } from "@/repositories/interview-round.repository.ts"
import { scorecardRepository } from "@/repositories/scorecard.repository.ts"
import type { ICreateScorecardInput, IUpdateScorecardInput } from "@/types/recruitment.types.ts"
import { ConflictError, ForbiddenError, NotFoundError } from "@/utils/error.util.ts"

/** Draft scorecard payload omitting the server-derived `evaluatorId`. */
type ScorecardDraftInput = Omit<ICreateScorecardInput, "evaluatorId">

/**
 * Business service managing interviewer evaluation scorecards, evaluator ownership guards,
 * and aggregated rating/recommendation summaries per interview round.
 *
 * @layer Service
 */
export class ScorecardService {
  constructor(
    private readonly repo = scorecardRepository,
    private readonly interviewRepo = interviewRoundRepository,
  ) {}

  /**
   * Creates or updates the evaluator's scorecard for an interview round (idempotent per evaluator).
   *
   * @param input - Interview ID, criterion scores, notes, and recommendation.
   * @param evaluatorId - CUID of the authenticated interviewer submitting the scorecard.
   * @returns Created or updated scorecard record.
   * @throws {NotFoundError} When the referenced interview round does not exist.
   */
  async create(input: ScorecardDraftInput, evaluatorId: string) {
    const interview = await this.interviewRepo.findById(input.interviewId)
    if (!interview) {
      throw new NotFoundError("Interview round not found")
    }

    const existing = await this.repo.findByInterview(input.interviewId)
    const existingScorecard = existing.find((s) => s.evaluator?.id === evaluatorId)
    if (existingScorecard) {
      return this.repo.update(existingScorecard.id, input)
    }

    return this.repo.create({ ...input, evaluatorId })
  }

  /**
   * Fetches a scorecard by primary ID.
   *
   * @param id - CUID of the scorecard.
   * @returns Matching scorecard record.
   * @throws {NotFoundError} When no scorecard exists for `id`.
   */
  async findById(id: string) {
    const scorecard = await this.repo.findById(id)
    if (!scorecard) {
      throw new NotFoundError("Scorecard not found")
    }
    return scorecard
  }

  /**
   * Lists all scorecards recorded for a specific interview round.
   *
   * @param interviewId - CUID of the interview round.
   * @returns Scorecard records with evaluator profiles.
   */
  async findByInterview(interviewId: string) {
    return this.repo.findByInterview(interviewId)
  }

  /**
   * Lists all scorecards authored by a specific evaluator across interview rounds.
   *
   * @param evaluatorId - CUID of the evaluator employee.
   * @returns Matching scorecard records.
   */
  async findByEvaluator(evaluatorId: string) {
    return this.repo.findByEvaluator(evaluatorId)
  }

  /**
   * Updates an existing scorecard's ratings, notes, or submission state.
   *
   * @param id - CUID of the scorecard to update.
   * @param input - Partial scorecard update fields.
   * @param _evaluatorId - CUID of the caller performing the update.
   * @returns Updated scorecard record.
   * @throws {NotFoundError} When the scorecard does not exist.
   */
  async update(id: string, input: IUpdateScorecardInput, _evaluatorId: string) {
    await this.findById(id)
    return this.repo.update(id, input)
  }

  /**
   * Deletes an unsubmitted draft scorecard owned by the calling evaluator.
   *
   * @param id - CUID of the scorecard to delete.
   * @param evaluatorId - CUID of the caller; must match the scorecard owner.
   * @throws {ForbiddenError} When another employee attempts to delete the scorecard.
   * @throws {ConflictError} When the scorecard has already been submitted and locked.
   */
  async delete(id: string, evaluatorId: string) {
    const existing = await this.findById(id)
    if (existing.evaluatorId !== evaluatorId) {
      throw new ForbiddenError("Only the assigned evaluator can delete this scorecard")
    }
    if (existing.submittedAt) {
      throw new ConflictError("Submitted scorecards are locked")
    }
    return this.repo.delete(id)
  }

  /**
   * Computes the mean numeric rating across all submitted scorecards for an interview round.
   *
   * @param interviewId - CUID of the interview round.
   * @returns Average rating value or `null` when no scores exist.
   */
  async getAverageRating(interviewId: string) {
    return this.repo.getAverageRating(interviewId)
  }

  /**
   * Tallies hiring recommendation counts across evaluators for an interview round.
   *
   * @param interviewId - CUID of the interview round.
   * @returns Recommendation distribution summary.
   */
  async getRecommendationSummary(interviewId: string) {
    return this.repo.getRecommendationSummary(interviewId)
  }
}

export const scorecardService = new ScorecardService()
