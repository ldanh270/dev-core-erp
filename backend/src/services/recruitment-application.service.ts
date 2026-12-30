import {
  REQUISITION_STATUS,
  TERMINAL_APPLICATION_STATUSES,
} from "@/configs/entities/recruitment.config.ts"
import { canTransitionApplicationStatus } from "@/configs/rules/recruitment.config.ts"
import { ErrorLayer } from "@/configs/system/error-code.config.ts"
import { HttpStatusCode } from "@/configs/system/http.config.ts"
import { jobPostingRepository } from "@/repositories/job-posting.repository.ts"
import { jobRequisitionRepository } from "@/repositories/job-requisition.repository.ts"
import { recruitmentApplicationRepository } from "@/repositories/recruitment-application.repository.ts"
import type {
  ICreateApplicationInput,
  IListApplicationsQuery,
  IUpdateApplicationStatusInput,
} from "@/types/recruitment.types.ts"
import { AppError, ConflictError, NotFoundError, ValidationError } from "@/utils/error.util.ts"

/**
 * Business service managing candidate applications across recruitment pipelines:
 * creation guards, state-machine transitions, optimistic-lock Kanban moves, notes, and recruiter assignment.
 *
 * @layer Service
 */
export class RecruitmentApplicationService {
  constructor(
    private readonly applicationRepo = recruitmentApplicationRepository,
    private readonly requisitionRepo = jobRequisitionRepository,
    private readonly postingRepo = jobPostingRepository,
  ) {}

  /**
   * Creates a candidate application against an approved requisition and matching job posting.
   * Translates Prisma unique constraint (`P2002`) into `ACTIVE_APPLICATION_EXISTS` (`409`).
   *
   * @param input - Candidate, requisition, posting, and source metadata.
   * @returns Newly persisted recruitment application.
   * @throws {NotFoundError} When the target requisition does not exist.
   * @throws {ValidationError} When the requisition is not `APPROVED`.
   * @throws {AppError} When posting/source mismatches or an active application already exists (`409`).
   */
  async create(input: ICreateApplicationInput) {
    const requisition = await this.requisitionRepo.findById(input.requisitionId)
    if (!requisition) {
      throw new NotFoundError("Job requisition not found")
    }
    if (requisition.status !== REQUISITION_STATUS.APPROVED) {
      throw new ValidationError("Cannot apply to unapproved requisitions")
    }

    const posting = await this.postingRepo.findById(input.postingId)
    if (!posting || posting.requisitionId !== input.requisitionId) {
      throw new AppError(
        "Bài đăng không thuộc Yêu cầu tuyển dụng đã chọn",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "POSTING_REQUISITION_MISMATCH",
      )
    }
    if (posting.source !== input.source) {
      throw new AppError(
        "Nguồn ứng viên không khớp bài đăng",
        HttpStatusCode.BAD_REQUEST,
        ErrorLayer.SERVICE,
        "POSTING_SOURCE_MISMATCH",
      )
    }
    const normalizedInput: ICreateApplicationInput = { ...input, sourceRef: posting.sourceCode }

    try {
      return await this.applicationRepo.create(normalizedInput)
    } catch (error) {
      if (this.isUniqueConstraintError(error)) {
        throw new AppError(
          "Ứng viên đã có hồ sơ đang xử lý cho yêu cầu tuyển dụng này",
          HttpStatusCode.CONFLICT,
          ErrorLayer.SERVICE,
          "ACTIVE_APPLICATION_EXISTS",
        )
      }
      throw error
    }
  }

  /**
   * Fetches a recruitment application by primary ID.
   *
   * @param id - CUID of the recruitment application.
   * @returns Matching application record.
   * @throws {NotFoundError} When no application exists for `id`.
   */
  async findById(id: string) {
    const application = await this.applicationRepo.findById(id)
    if (!application) {
      throw new NotFoundError("Application not found")
    }
    return application
  }

  /**
   * Lists recruitment applications matching pagination, requisition, stage, and status filters.
   *
   * @param query - Application list query parameters.
   * @returns Paginated recruitment application records.
   */
  async list(query: IListApplicationsQuery) {
    return this.applicationRepo.list(query)
  }

  /**
   * Lists applications structured for the recruitment Kanban board view.
   *
   * @param query - Requisition and filter parameters.
   * @returns Kanban-grouped application payload.
   */
  async listKanban(query: IListApplicationsQuery) {
    return this.applicationRepo.listKanban(query)
  }

  /**
   * Transitions an application's workflow status with state-machine and optimistic-locking checks.
   *
   * @param id - CUID of the recruitment application.
   * @param input - Target status, optional rejection reason, and optional optimistic-lock version.
   * @returns Updated application record.
   * @throws {ConflictError} When the transition violates recruitment state-machine rules.
   * @throws {AppError} With `409 Conflict` on concurrent version mismatch or filled headcount.
   */
  async updateStatus(id: string, input: IUpdateApplicationStatusInput) {
    const application = await this.findById(id)

    if (!canTransitionApplicationStatus(application.status, input.status)) {
      throw new ConflictError(
        `Invalid status transition from '${application.status}' to '${input.status}'`,
      )
    }

    try {
      return await this.applicationRepo.updateStatus(
        id,
        input,
        input.version ?? application.version,
      )
    } catch (error) {
      if (error instanceof Error && error.message === "APPLICATION_VERSION_CONFLICT") {
        throw new AppError(
          "Hồ sơ đã được cập nhật bởi người khác",
          HttpStatusCode.CONFLICT,
          ErrorLayer.SERVICE,
          "APPLICATION_VERSION_CONFLICT",
        )
      }
      if (error instanceof Error && error.message === "HEADCOUNT_FILLED") {
        throw new AppError(
          "Đã đủ chỉ tiêu tuyển dụng",
          HttpStatusCode.CONFLICT,
          ErrorLayer.SERVICE,
          "HEADCOUNT_FILLED",
        )
      }
      throw error
    }
  }

  /**
   * Moves an application card to a different Kanban pipeline stage with optimistic locking.
   *
   * @param applicationId - CUID of the recruitment application.
   * @param pipelineStageId - CUID of the destination pipeline stage.
   * @param version - Optional expected optimistic-lock version.
   * @returns Updated application record.
   * @throws {AppError} On concurrent version conflict (`409`) or cross-requisition stage mismatch (`400`).
   */
  async moveKanban(applicationId: string, pipelineStageId: string, version?: number) {
    const application = await this.findById(applicationId)
    try {
      return await this.applicationRepo.moveToPipelineStage(
        applicationId,
        pipelineStageId,
        version ?? application.version,
      )
    } catch (error) {
      if (error instanceof Error && error.message === "APPLICATION_VERSION_CONFLICT") {
        throw new AppError(
          "Hồ sơ đã được cập nhật bởi người khác",
          HttpStatusCode.CONFLICT,
          ErrorLayer.SERVICE,
          "APPLICATION_VERSION_CONFLICT",
        )
      }
      if (error instanceof Error && error.message === "PIPELINE_STAGE_REQUISITION_MISMATCH") {
        throw new AppError(
          "Giai đoạn không thuộc yêu cầu tuyển dụng của hồ sơ",
          HttpStatusCode.BAD_REQUEST,
          ErrorLayer.SERVICE,
          "PIPELINE_STAGE_REQUISITION_MISMATCH",
        )
      }
      throw error
    }
  }

  /** Detects Prisma `P2002` unique constraint errors without importing concrete error classes. */
  private isUniqueConstraintError(error: unknown): boolean {
    return typeof error === "object" && error !== null && "code" in error && error.code === "P2002"
  }

  /**
   * Assigns an application to a responsible recruiter after verifying the application exists.
   *
   * @param id - CUID of the recruitment application.
   * @param assignedToId - CUID of the assigned recruiter employee.
   * @returns Updated application record.
   */
  async assignRecruiter(id: string, assignedToId: string) {
    await this.findById(id)
    return this.applicationRepo.assignRecruiter(id, assignedToId)
  }

  /**
   * Appends an internal review note to an application.
   *
   * @param id - CUID of the recruitment application.
   * @param note - Plain-text note body.
   * @param addedById - CUID of the authoring employee.
   * @returns Created note record.
   */
  async addNote(id: string, note: string, addedById: string) {
    await this.findById(id)
    return this.applicationRepo.addNote(id, note, addedById)
  }

  /**
   * Lists internal review notes recorded for a recruitment application.
   *
   * @param id - CUID of the recruitment application.
   * @returns Chronological notes list.
   */
  async getNotes(id: string) {
    await this.findById(id)
    return this.applicationRepo.getNotes(id)
  }

  /**
   * Deletes an application only when it has reached a terminal lifecycle status.
   *
   * @param id - CUID of the recruitment application to delete.
   * @throws {ConflictError} When the application is still active in the hiring pipeline.
   */
  async delete(id: string) {
    const application = await this.findById(id)

    if (!(TERMINAL_APPLICATION_STATUSES as readonly string[]).includes(application.status)) {
      throw new ConflictError("Only terminal applications can be deleted")
    }

    return this.applicationRepo.delete(id)
  }

  /**
   * Aggregates recruitment application counts by status and stage for dashboards.
   *
   * @returns Application pipeline metrics.
   */
  async getStats() {
    return this.applicationRepo.getStats()
  }
}

export const recruitmentApplicationService = new RecruitmentApplicationService()
