import { HttpStatusCode } from "@/configs/system/http.config.ts"
import type { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  createJobPostingSchema,
  createPostingCandidateSchema,
  importRecruitmentIntakeSchema,
  listJobPostingsQuerySchema,
  publishJobPostingSchema,
  updateJobPostingSchema,
} from "@/schemas/recruitment.schema.ts"
import type { JobPostingService } from "@/services/job-posting.service.ts"
import type { RecruitmentIntakeService } from "@/services/recruitment-intake.service.ts"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"

import type { Response } from "express"

import {
  createPipelineStageSchema,
  fallbackStageIdSchema,
  movePipelineApplicationSchema,
  parseRecruitmentPayload,
  reorderPipelineStagesSchema,
  sendRecruitmentCreated,
  sendRecruitmentSuccess,
  updatePipelineStageSchema,
} from "./recruitment-controller.util.ts"

/**
 * HTTP controller handling recruitment job postings, connector publishing/syncing,
 * posting-level pipeline stages, and bulk candidate intake imports.
 *
 * @layer Controller
 */
export class RecruitmentPostingController {
  constructor(
    private readonly jobPostingService: JobPostingService,
    private readonly recruitmentIntakeService: RecruitmentIntakeService,
  ) {}

  /** Creates a new job posting linked to an approved requisition. */
  createJobPosting = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(createJobPostingSchema, req.body)
    const result = await this.jobPostingService.create(body, requireAuthenticatedEmployeeId(req))
    sendRecruitmentCreated(res, result)
  }

  /** Lists paginated job postings filtered by requisition, channel, or status. */
  listJobPostings = async (req: IAuthRequest, res: Response) => {
    const query = parseRecruitmentPayload(listJobPostingsQuerySchema, req.query)
    sendRecruitmentSuccess(res, await this.jobPostingService.list(query))
  }

  /** Retrieves a single job posting by ID. */
  getJobPosting = async (req: IAuthRequest, res: Response) => {
    sendRecruitmentSuccess(res, await this.jobPostingService.findById(req.params.id as string))
  }

  /** Retrieves overview metrics and stage distribution for a job posting. */
  getJobPostingOverview = async (req: IAuthRequest, res: Response) => {
    sendRecruitmentSuccess(res, await this.jobPostingService.getOverview(req.params.id as string))
  }

  /** Lists paginated activity entries recorded against a job posting. */
  getJobPostingActivities = async (req: IAuthRequest, res: Response) => {
    const page = Math.max(1, Number(req.query.page) || 1)
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 30))
    await this.jobPostingService.findById(req.params.id as string)
    const result = await this.jobPostingService.listActivities(
      req.params.id as string,
      page,
      pageSize,
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Lists raw connector intake responses synchronized for a job posting. */
  getJobPostingResponses = async (req: IAuthRequest, res: Response) => {
    const result = await this.jobPostingService.listConnectorResponses(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Lists ordered pipeline stages available for a job posting. */
  listPostingStages = async (req: IAuthRequest, res: Response) => {
    const result = await this.jobPostingService.listPipelineStages(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Creates a custom pipeline stage on a job posting. */
  createPostingStage = async (req: IAuthRequest, res: Response) => {
    const body = createPipelineStageSchema.parse(req.body)
    const result = await this.jobPostingService.createPipelineStage(
      req.params.id as string,
      body,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentCreated(res, result)
  }

  /** Updates metadata or flags on an existing job posting pipeline stage. */
  updatePostingStage = async (req: IAuthRequest, res: Response) => {
    const body = updatePipelineStageSchema.parse(req.body)
    const result = await this.jobPostingService.updatePipelineStage(
      req.params.id as string,
      req.params.stageId as string,
      body,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Deletes a job posting pipeline stage and reassigns applications to `fallbackStageId`. */
  deletePostingStage = async (req: IAuthRequest, res: Response) => {
    const fallbackStageId = fallbackStageIdSchema.parse(req.query.fallbackStageId)
    await this.jobPostingService.deletePipelineStage(
      req.params.id as string,
      req.params.stageId as string,
      fallbackStageId,
      requireAuthenticatedEmployeeId(req),
    )
    res.status(HttpStatusCode.NO_CONTENT).send()
  }

  /** Reorders job posting pipeline stages using the provided ordered CUID list. */
  reorderPostingStages = async (req: IAuthRequest, res: Response) => {
    const body = reorderPipelineStagesSchema.parse(req.body)
    const result = await this.jobPostingService.reorderPipelineStages(
      req.params.id as string,
      body.stageIds,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Moves an application to a target pipeline stage inside a job posting. */
  movePostingApplication = async (req: IAuthRequest, res: Response) => {
    const body = movePipelineApplicationSchema.parse(req.body)
    const result = await this.jobPostingService.moveApplicationToPipelineStage(
      req.params.id as string,
      body.applicationId,
      body.pipelineStageId,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Creates a candidate and linked application directly inside a job posting. */
  createPostingCandidate = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(createPostingCandidateSchema, req.body)
    const result = await this.jobPostingService.createCandidateApplication(
      req.params.id as string,
      body,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentCreated(res, result)
  }

  /** Updates mutable configuration fields of an existing job posting. */
  updateJobPosting = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(updateJobPostingSchema, req.body)
    const result = await this.jobPostingService.update(
      req.params.id as string,
      body,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Publishes a draft job posting and provisions its external connector form if applicable. */
  publishJobPosting = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(publishJobPostingSchema, req.body)
    const result = await this.jobPostingService.publish(
      req.params.id as string,
      body,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Triggers a manual synchronization of responses from the posting's external connector. */
  syncJobPosting = async (req: IAuthRequest, res: Response) => {
    const result = await this.jobPostingService.sync(
      req.params.id as string,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Archives a job posting to stop further candidate intake. */
  archiveJobPosting = async (req: IAuthRequest, res: Response) => {
    const result = await this.jobPostingService.archive(
      req.params.id as string,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Imports structured candidate intake rows into the target job posting pipeline. */
  importRecruitmentIntake = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(importRecruitmentIntakeSchema, req.body)
    sendRecruitmentSuccess(res, await this.recruitmentIntakeService.import(body))
  }
}
