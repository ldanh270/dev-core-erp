import {
  RECRUITMENT_POSTING_ACTIVITY_TYPE,
  RECRUITMENT_POSTING_ACTIVITY_TYPES,
} from "@/configs/entities/recruitment.config.ts"
import { recruitmentPostingActivityRepository } from "@/repositories/recruitment-posting-activity.repository.ts"

import type { Prisma } from "@prisma/client"

/** Valid recruitment posting activity audit event type. */
type ActivityType = (typeof RECRUITMENT_POSTING_ACTIVITY_TYPES)[number]

/**
 * Audit-trail service recording and paginating lifecycle activities on job postings
 * (publish, sync, stage updates, candidate intake).
 *
 * @layer Service
 */
export class RecruitmentPostingActivityService {
  constructor(private readonly repo = recruitmentPostingActivityRepository) {}

  /**
   * Persists an immutable activity event against a job posting.
   *
   * @param postingId - CUID of the job posting.
   * @param type - Activity event taxonomy key.
   * @param actorId - Optional CUID of the employee triggering the event.
   * @param metadata - Optional structured JSON context attached to the activity entry.
   * @param applicationId - Optional linked recruitment application CUID.
   * @returns Newly created activity record.
   */
  record(
    postingId: string,
    type: ActivityType,
    actorId?: string,
    metadata?: Record<string, unknown>,
    applicationId?: string,
  ) {
    return this.repo.create({
      postingId,
      type,
      actorId,
      applicationId,
      metadata: metadata as Prisma.InputJsonValue | undefined,
    })
  }

  /**
   * Lists paginated activity timeline entries for a specific job posting.
   *
   * @param postingId - CUID of the job posting.
   * @param page - 1-based page number.
   * @param pageSize - Maximum entries per page.
   * @returns Paginated posting activity records.
   */
  list(postingId: string, page: number, pageSize: number) {
    return this.repo.list(postingId, page, pageSize)
  }
}

export const recruitmentPostingActivityService = new RecruitmentPostingActivityService()
export { RECRUITMENT_POSTING_ACTIVITY_TYPE }
