import {
  INTERVIEW_ROUND_STATUS,
  RECRUITMENT_APPLICATION_STATUS,
  TERMINAL_APPLICATION_STATUSES,
} from "@/configs/entities/recruitment.config.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { interviewRoundRepository } from "@/repositories/interview-round.repository.ts"
import { scorecardRepository } from "@/repositories/scorecard.repository.ts"
import type {
  ICreateInterviewRoundInput,
  IUpdateInterviewRoundInput,
} from "@/types/recruitment.types.ts"
import { AppError, ConflictError, NotFoundError } from "@/utils/error.util.ts"

import { recruitmentApplicationService } from "./recruitment-application.service"

/**
 * Business service orchestrating candidate interview scheduling, completion transitions,
 * cancellations, and no-show auto-rejections.
 *
 * @layer Service
 */
export class InterviewRoundService {
  constructor(
    private readonly interviewRepo = interviewRoundRepository,
    private readonly scorecardRepo = scorecardRepository,
    private readonly applicationService = recruitmentApplicationService,
  ) {}

  /**
   * Schedules a new interview round for an active (non-terminal) candidate application
   * and atomically advances the application workflow into `INTERVIEWING`.
   *
   * @param input - Application ID, round details, schedule timestamp, and interviewer IDs.
   * @returns Newly created interview round record.
   * @throws {AppError} With `400 Bad Request` when the application is terminal or `scheduledAt` is invalid.
   */
  async create(input: ICreateInterviewRoundInput) {
    const application = await this.applicationService.findById(input.applicationId)
    if ((TERMINAL_APPLICATION_STATUSES as readonly string[]).includes(application.status)) {
      throw new AppError(
        "Không thể lên lịch phỏng vấn cho hồ sơ đã từ chối hoặc đã tuyển dụng",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    const scheduledAt = new Date(input.scheduledAt)
    if (isNaN(scheduledAt.getTime())) {
      throw new AppError(
        "Thời gian phỏng vấn không hợp lệ",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
      )
    }

    return this.interviewRepo.createAndStart(input)
  }

  /**
   * Fetches an interview round by primary ID.
   *
   * @param id - CUID of the interview round.
   * @returns Matching interview round record.
   * @throws {NotFoundError} When no interview round exists for `id`.
   */
  async findById(id: string) {
    const interview = await this.interviewRepo.findById(id)
    if (!interview) {
      throw new NotFoundError("Interview round not found")
    }
    return interview
  }

  /**
   * Lists all interview rounds scheduled for a recruitment application.
   *
   * @param applicationId - CUID of the recruitment application.
   * @returns Chronological interview round list.
   */
  async listByApplication(applicationId: string) {
    return this.interviewRepo.listByApplication(applicationId)
  }

  /**
   * Updates mutable scheduling or interviewer metadata on an existing interview round.
   *
   * @param id - CUID of the interview round to update.
   * @param input - Partial update payload.
   * @returns Updated interview round record.
   * @throws {AppError} With `400 Bad Request` when `input.scheduledAt` is not a valid date.
   */
  async update(id: string, input: IUpdateInterviewRoundInput) {
    await this.findById(id)

    if (input.scheduledAt) {
      const scheduledAt = new Date(input.scheduledAt)
      if (isNaN(scheduledAt.getTime())) {
        throw new AppError(
          "Thời gian phỏng vấn không hợp lệ",
          HttpStatusCode.BAD_REQUEST,
          ErrorLayer.SERVICE,
        )
      }
    }

    return this.interviewRepo.update(id, input)
  }

  /**
   * Marks an interview round completed, advances the parent application state atomically,
   * and attaches the aggregated scorecard average rating.
   *
   * @param id - CUID of the interview round.
   * @param result - Optional interview outcome (`PASS`/`FAIL`/`PENDING`).
   * @param feedback - Optional summary feedback.
   * @returns Completed interview record enriched with `averageRating`.
   * @throws {ConflictError} When the interview was previously cancelled.
   */
  async markCompleted(id: string, result?: string, feedback?: string) {
    const existing = await this.findById(id)

    if (existing.status === INTERVIEW_ROUND_STATUS.CANCELLED) {
      throw new ConflictError("Cannot complete a cancelled interview")
    }

    const interview = await this.interviewRepo.markCompletedAndTransition(id, result, feedback)
    const avgRating = await this.scorecardRepo.getAverageRating(id)

    return { ...interview, averageRating: avgRating }
  }

  /**
   * Cancels a scheduled interview round before completion.
   *
   * @param id - CUID of the interview round to cancel.
   * @returns Cancelled interview round record.
   * @throws {ConflictError} When the interview is already completed.
   */
  async cancel(id: string) {
    const existing = await this.findById(id)

    if (existing.status === INTERVIEW_ROUND_STATUS.COMPLETED) {
      throw new ConflictError("Cannot cancel a completed interview")
    }

    return this.interviewRepo.cancel(id)
  }

  /**
   * Marks an interview round as `NO_SHOW` and automatically rejects the parent application.
   *
   * @param id - CUID of the interview round.
   * @returns Updated interview round record.
   * @throws {ConflictError} When the interview is already completed or cancelled.
   */
  async markNoShow(id: string) {
    const existing = await this.findById(id)

    if (
      existing.status === INTERVIEW_ROUND_STATUS.COMPLETED ||
      existing.status === INTERVIEW_ROUND_STATUS.CANCELLED
    ) {
      throw new ConflictError("Cannot mark as no-show for completed or cancelled interviews")
    }

    const interview = await this.interviewRepo.markNoShow(id)

    await this.applicationService.updateStatus(existing.applicationId, {
      status: RECRUITMENT_APPLICATION_STATUS.REJECTED,
      rejectReason: "Candidate no-show for interview",
    })

    return interview
  }

  /**
   * Deletes a non-completed interview round record.
   *
   * @param id - CUID of the interview round to delete.
   * @throws {ConflictError} When the interview round has already been completed.
   */
  async delete(id: string) {
    const existing = await this.findById(id)

    if (existing.status === INTERVIEW_ROUND_STATUS.COMPLETED) {
      throw new ConflictError("Cannot delete completed interviews")
    }

    return this.interviewRepo.delete(id)
  }

  /**
   * Lists upcoming scheduled interviews, optionally scoped to one interviewer and lookahead window.
   *
   * @param interviewerId - Optional CUID of an assigned interviewer.
   * @param days - Optional lookahead window in days.
   * @returns Upcoming scheduled interview rounds.
   */
  async getUpcoming(interviewerId?: string, days?: number) {
    return this.interviewRepo.getUpcoming(interviewerId, days)
  }
}

export const interviewRoundService = new InterviewRoundService()
