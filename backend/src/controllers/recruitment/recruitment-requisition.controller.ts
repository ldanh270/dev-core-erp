import { HttpStatusCode } from "@/configs/system/http.config.ts"
import type { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  approveRequisitionSchema,
  createJobRequisitionSchema,
  listRequisitionsQuerySchema,
  updateJobRequisitionSchema,
} from "@/schemas/recruitment.schema.ts"
import type { JobRequisitionService } from "@/services/job-requisition.service.ts"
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
 * HTTP controller handling recruitment job requisitions, approval transitions,
 * requisition workspaces, activity feeds, and requisition-level pipeline stages.
 *
 * @layer Controller
 */
export class RecruitmentRequisitionController {
  constructor(private readonly jobRequisitionService: JobRequisitionService) {}

  /** Creates a new job requisition draft authored by the authenticated employee. */
  createRequisition = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(createJobRequisitionSchema, req.body)
    const result = await this.jobRequisitionService.create(
      body,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentCreated(res, result)
  }

  /** Retrieves a single job requisition by ID. */
  getRequisition = async (req: IAuthRequest, res: Response) => {
    const result = await this.jobRequisitionService.findById(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Loads the aggregated requisition workspace payload (postings, stages, metrics). */
  getRequisitionWorkspace = async (req: IAuthRequest, res: Response) => {
    const result = await this.jobRequisitionService.getWorkspace(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Lists paginated activity log entries associated with a job requisition. */
  getRequisitionActivities = async (req: IAuthRequest, res: Response) => {
    const page = Math.max(1, Number(req.query.page) || 1)
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 50))
    const result = await this.jobRequisitionService.listActivities(
      req.params.id as string,
      page,
      pageSize,
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Lists ordered pipeline stages configured for a job requisition. */
  listRequisitionStages = async (req: IAuthRequest, res: Response) => {
    const result = await this.jobRequisitionService.listPipelineStages(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Creates a custom pipeline stage inside a job requisition. */
  createRequisitionStage = async (req: IAuthRequest, res: Response) => {
    const body = createPipelineStageSchema.parse(req.body)
    const result = await this.jobRequisitionService.createPipelineStage(
      req.params.id as string,
      body,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentCreated(res, result)
  }

  /** Updates metadata or terminal flags on an existing requisition pipeline stage. */
  updateRequisitionStage = async (req: IAuthRequest, res: Response) => {
    const body = updatePipelineStageSchema.parse(req.body)
    const result = await this.jobRequisitionService.updatePipelineStage(
      req.params.id as string,
      req.params.stageId as string,
      body,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Deletes a requisition pipeline stage and migrates existing applications to `fallbackStageId`. */
  deleteRequisitionStage = async (req: IAuthRequest, res: Response) => {
    const fallbackStageId = fallbackStageIdSchema.parse(req.query.fallbackStageId)
    await this.jobRequisitionService.deletePipelineStage(
      req.params.id as string,
      req.params.stageId as string,
      fallbackStageId,
      requireAuthenticatedEmployeeId(req),
    )
    res.status(HttpStatusCode.NO_CONTENT).send()
  }

  /** Reorders requisition pipeline stages according to the provided `stageIds` sequence. */
  reorderRequisitionStages = async (req: IAuthRequest, res: Response) => {
    const body = reorderPipelineStagesSchema.parse(req.body)
    const result = await this.jobRequisitionService.reorderPipelineStages(
      req.params.id as string,
      body.stageIds,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Moves a candidate application to another pipeline stage within the requisition. */
  moveRequisitionApplication = async (req: IAuthRequest, res: Response) => {
    const body = movePipelineApplicationSchema.parse(req.body)
    const result = await this.jobRequisitionService.moveApplicationToPipelineStage(
      req.params.id as string,
      body.applicationId,
      body.pipelineStageId,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Lists active employees eligible to approve job requisitions. */
  listRequisitionApprovers = async (_req: IAuthRequest, res: Response) => {
    const result = await this.jobRequisitionService.listApprovers()
    sendRecruitmentSuccess(res, result)
  }

  /** Lists paginated job requisitions filtered by status, department, priority, or search query. */
  listRequisitions = async (req: IAuthRequest, res: Response) => {
    const query = parseRecruitmentPayload(listRequisitionsQuerySchema, req.query)
    const result = await this.jobRequisitionService.list(query)
    sendRecruitmentSuccess(res, result)
  }

  /** Updates mutable fields on an existing job requisition. */
  updateRequisition = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(updateJobRequisitionSchema, req.body)
    const result = await this.jobRequisitionService.update(req.params.id as string, body)
    sendRecruitmentSuccess(res, result)
  }

  /** Transitions a draft job requisition into pending approval state. */
  submitRequisitionForApproval = async (req: IAuthRequest, res: Response) => {
    const result = await this.jobRequisitionService.submitForApproval(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Approves or rejects a pending job requisition on behalf of the authenticated approver. */
  approveRequisition = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(approveRequisitionSchema, req.body)
    const result = await this.jobRequisitionService.approve(
      req.params.id as string,
      body,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Closes an open job requisition to prevent new postings or intake. */
  closeRequisition = async (req: IAuthRequest, res: Response) => {
    const result = await this.jobRequisitionService.close(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Soft-deletes a job requisition by ID. */
  deleteRequisition = async (req: IAuthRequest, res: Response) => {
    await this.jobRequisitionService.delete(req.params.id as string)
    res.status(HttpStatusCode.NO_CONTENT).send()
  }

  /** Returns aggregate requisition counts grouped by lifecycle status. */
  getRequisitionStats = async (_req: IAuthRequest, res: Response) => {
    const result = await this.jobRequisitionService.getStats()
    sendRecruitmentSuccess(res, result)
  }
}
