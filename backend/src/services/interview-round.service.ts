import { interviewRoundRepository } from "@/repositories/interview-round.repository"
import { scorecardRepository } from "@/repositories/scorecard.repository"
import type {
  ICreateInterviewRoundInput,
  IUpdateInterviewRoundInput,
} from "@/types/recruitment.types"
import { AppError, ConflictError, NotFoundError } from "@/utils/error.util.ts"

import { recruitmentApplicationService } from "./recruitment-application.service"

export class InterviewRoundService {
  async create(input: ICreateInterviewRoundInput) {
    // Validate application exists and is not closed/terminal
    const application = await recruitmentApplicationService.findById(input.applicationId)
    if (["rejected", "hired", "withdrawn"].includes(application.status)) {
      throw new AppError(
        "Không thể lên lịch phỏng vấn cho hồ sơ đã từ chối hoặc đã tuyển dụng",
        400,
        "Service",
      )
    }

    // Validate scheduled date validity
    const scheduledAt = new Date(input.scheduledAt)
    if (isNaN(scheduledAt.getTime())) {
      throw new AppError("Thời gian phỏng vấn không hợp lệ", 400, "Service")
    }

    return interviewRoundRepository.createAndStart(input)
  }

  async findById(id: string) {
    const interview = await interviewRoundRepository.findById(id)
    if (!interview) {
      throw new NotFoundError("Interview round not found")
    }
    return interview
  }

  async listByApplication(applicationId: string) {
    return interviewRoundRepository.listByApplication(applicationId)
  }

  async update(id: string, input: IUpdateInterviewRoundInput) {
    const existing = await this.findById(id)

    // Validate scheduled time if being updated
    if (input.scheduledAt) {
      const scheduledAt = new Date(input.scheduledAt)
      if (isNaN(scheduledAt.getTime())) {
        throw new AppError("Thời gian phỏng vấn không hợp lệ", 400, "Service")
      }
    }

    return interviewRoundRepository.update(id, input)
  }

  async markCompleted(id: string, result?: string, feedback?: string) {
    const existing = await this.findById(id)

    if (existing.status === "CANCELLED") {
      throw new ConflictError("Cannot complete a cancelled interview")
    }

    const interview = await interviewRoundRepository.markCompletedAndTransition(
      id,
      result,
      feedback,
    )

    // Calculate average rating from scorecards
    const avgRating = await scorecardRepository.getAverageRating(id)

    return { ...interview, averageRating: avgRating }
  }

  async cancel(id: string) {
    const existing = await this.findById(id)

    if (existing.status === "COMPLETED") {
      throw new ConflictError("Cannot cancel a completed interview")
    }

    return interviewRoundRepository.cancel(id)
  }

  async markNoShow(id: string) {
    const existing = await this.findById(id)

    if (existing.status === "COMPLETED" || existing.status === "CANCELLED") {
      throw new ConflictError("Cannot mark as no-show for completed or cancelled interviews")
    }

    const interview = await interviewRoundRepository.markNoShow(id)

    // Auto-reject on no-show
    await recruitmentApplicationService.updateStatus(existing.applicationId, {
      status: "REJECTED",
      rejectReason: "Candidate no-show for interview",
    })

    return interview
  }

  async delete(id: string) {
    const existing = await this.findById(id)

    if (existing.status === "COMPLETED") {
      throw new ConflictError("Cannot delete completed interviews")
    }

    return interviewRoundRepository.delete(id)
  }

  async getUpcoming(interviewerId?: string, days?: number) {
    return interviewRoundRepository.getUpcoming(interviewerId, days)
  }
}

export const interviewRoundService = new InterviewRoundService()
