import { RECRUITMENT_POSTING_ACTIVITY_TYPE } from "@/configs/entities/recruitment.config.ts"
import { candidateRepository } from "@/repositories/candidate.repository.ts"
import { recruitmentPostingActivityService } from "@/services/recruitment-posting-activity.service.ts"
import type {
  ICreateCandidateInput,
  IListCandidatesQuery,
  IUpdateCandidateInput,
} from "@/types/recruitment.types.ts"
import { ConflictError, NotFoundError } from "@/utils/error.util.ts"

/**
 * Service managing recruitment candidates, lifecycle, queries, and constraints.
 */
export class CandidateService {
  /**
   * Creates a new recruitment candidate record.
   *
   * @param input - Candidate profile creation data
   * @returns Newly created candidate record
   */
  async create(input: ICreateCandidateInput) {
    return candidateRepository.create(input)
  }

  /**
   * Finds a candidate by primary ID.
   *
   * @param id - Candidate unique identifier
   * @returns Candidate record
   * @throws {Error} If candidate does not exist
   */
  async findById(id: string) {
    const candidate = await candidateRepository.findById(id)
    if (!candidate) {
      throw new NotFoundError("Candidate not found")
    }
    return candidate
  }

  /**
   * Finds a candidate by unique email address.
   *
   * @param email - Candidate email
   * @returns Candidate record
   * @throws {NotFoundError} If candidate does not exist
   */
  async findByEmail(email: string) {
    const candidate = await candidateRepository.findByEmail(email)
    if (!candidate) {
      throw new NotFoundError("Candidate not found")
    }
    return candidate
  }

  /**
   * Retrieves a paginated and filtered list of candidates.
   *
   * @param query - Filter parameters, search string, and pagination options
   * @returns Paginated candidates list and metadata
   */
  async list(query: IListCandidatesQuery) {
    return candidateRepository.list(query)
  }

  /**
   * Updates an existing candidate's profile and records posting activity entries
   * for any linked job postings when `actorEmployeeId` is supplied.
   *
   * @param id - Candidate identifier to update.
   * @param input - Validated partial candidate profile fields.
   * @param actorEmployeeId - Optional actor employee ID for posting activity auditing.
   * @returns Updated candidate record with linked applications.
   * @throws {NotFoundError} When the candidate does not exist.
   */
  async update(id: string, input: IUpdateCandidateInput, actorEmployeeId?: string) {
    await this.findById(id)

    const updated = await candidateRepository.update(id, { ...input, id })

    if (actorEmployeeId) {
      const changedFields = Object.keys(input).filter((field) => field !== "id")
      const linkedApplications = updated.applications.filter(
        (
          application,
        ): application is (typeof updated.applications)[number] & { postingId: string } =>
          Boolean(application.postingId),
      )
      await Promise.all(
        linkedApplications.map((application) =>
          recruitmentPostingActivityService.record(
            application.postingId,
            RECRUITMENT_POSTING_ACTIVITY_TYPE.CANDIDATE_PROFILE_UPDATED,
            actorEmployeeId,
            {
              candidateId: updated.id,
              fields: changedFields,
            },
            application.id,
          ),
        ),
      )
    }

    return updated
  }

  /**
   * Deletes a candidate record if there are no active recruitment applications.
   *
   * @param id - Candidate identifier to delete
   * @returns Deleted candidate or repository result
   * @throws {Error} If candidate not found or has active recruitment applications
   */
  async delete(id: string) {
    const existing = await this.findById(id)

    // Prevent deletion if candidate has active applications
    if (existing.applications && existing.applications.length > 0) {
      const activeStatuses = [
        "new",
        "reviewing",
        "shortlisted",
        "interviewing",
        "final_review",
        "offer_sent",
        "offer_accepted",
      ]
      const hasActive = existing.applications.some((app) => activeStatuses.includes(app.status))
      if (hasActive) {
        throw new ConflictError("Cannot delete candidate with active applications")
      }
    }

    return candidateRepository.delete(id)
  }

  /**
   * Retrieves recruitment candidate aggregate statistics.
   *
   * @returns Candidate status counts and recruitment metrics
   */
  async getStats() {
    return candidateRepository.getStats()
  }
}

export const candidateService = new CandidateService()
