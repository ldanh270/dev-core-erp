import { RECRUITMENT_POSTING_ACTIVITY_TYPE } from "@/configs/entities/recruitment.config"
import { HttpStatusCode } from "@/configs/system/http.config"
import {
  FRONTEND_URL,
  buildGoogleAuthUrl,
  exchangeGoogleCode,
  getGoogleOAuthConfig,
  getGoogleOAuthRedirectUri,
} from "@/configs/system/oauth-google.config"
import type { IAuthRequest } from "@/middlewares/auth.middleware"
import {
  approveRequisitionSchema,
  completeBackgroundCheckSchema,
  createApplicationSchema,
  createBackgroundCheckSchema,
  createCandidateSchema,
  createInterviewRoundSchema,
  createJobPostingSchema,
  createJobRequisitionSchema,
  createOfferSchema,
  createPostingCandidateSchema,
  createScorecardSchema,
  importRecruitmentIntakeSchema,
  listApplicationsQuerySchema,
  listCandidatesQuerySchema,
  listJobPostingsQuerySchema,
  listRequisitionsQuerySchema,
  moveKanbanSchema,
  offerActionReasonSchema,
  publishJobPostingSchema,
  respondToOfferSchema,
  updateBackgroundCheckSchema,
  updateCandidateSchema,
  updateInterviewRoundSchema,
  updateJobPostingSchema,
  updateJobRequisitionSchema,
  updateScorecardSchema,
} from "@/schemas/recruitment.schema"
import { backgroundCheckService } from "@/services/background-check.service"
import { candidateService } from "@/services/candidate.service"
import { interviewRoundService } from "@/services/interview-round.service"
import { jobPostingService } from "@/services/job-posting.service"
import { jobRequisitionService } from "@/services/job-requisition.service"
import { recruitmentApplicationService } from "@/services/recruitment-application.service"
import { recruitmentIntakeService } from "@/services/recruitment-intake.service"
import { recruitmentOAuthAccountService } from "@/services/recruitment-oauth-account.service"
import { recruitmentOfferService } from "@/services/recruitment-offer.service"
import { recruitmentPostingActivityService } from "@/services/recruitment-posting-activity.service"
import { scorecardService } from "@/services/scorecard.service"
import type { IApiResponse } from "@/types"
import { AppError } from "@/utils/error.util"
import { consumeOAuthState, createOAuthState } from "@/utils/oauth-state.util"

import { NextFunction, Response } from "express"
import { z } from "zod"

export class RecruitmentController {
  private parseQuery = <T>(schema: z.ZodSchema<T>, query: Record<string, unknown>) => {
    const result = schema.safeParse(query)
    if (!result.success) {
      throw result.error
    }
    return result.data
  }

  private parseBody = <T>(schema: z.ZodSchema<T>, body: unknown) => {
    const result = schema.safeParse(body)
    if (!result.success) {
      throw result.error
    }
    return result.data
  }

  private getActorEmployeeId(req: IAuthRequest): string {
    const employeeId = req.user?.empId
    if (!employeeId) {
      throw new AppError("Unauthorized", HttpStatusCode.UNAUTHORIZED, "RecruitmentController")
    }
    return employeeId
  }

  private sendSuccess<T>(res: Response, data: T, status = 200) {
    const response: IApiResponse<T> = { data, error: null }
    res.status(status).json(response)
  }

  private sendCreated<T>(res: Response, data: T) {
    this.sendSuccess(res, data, 201)
  }

  private redirectToFrontend(res: Response, location: string) {
    res.status(HttpStatusCode.FOUND).location(location).end()
  }

  // ── Job Requisition ─────────────────────────────────────────────────────────

  createRequisition = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(createJobRequisitionSchema, req.body)
    const result = await jobRequisitionService.create(body, this.getActorEmployeeId(req))
    this.sendCreated(res, result)
  }

  getRequisition = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await jobRequisitionService.findById(req.params.id as string)
    this.sendSuccess(res, result)
  }

  getRequisitionWorkspace = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    this.sendSuccess(res, await jobRequisitionService.getWorkspace(req.params.id as string))
  }

  getRequisitionActivities = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const page = Math.max(1, Number(req.query.page) || 1)
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 50))
    this.sendSuccess(
      res,
      await jobRequisitionService.listActivities(req.params.id as string, page, pageSize),
    )
  }

  listRequisitionStages = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    this.sendSuccess(res, await jobRequisitionService.listPipelineStages(req.params.id as string))
  }

  createRequisitionStage = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = z
      .object({
        name: z.string().trim().min(1).max(100),
        color: z.string().max(32).optional(),
        isDefault: z.boolean().optional(),
        isCompleted: z.boolean().optional(),
      })
      .parse(req.body)
    this.sendCreated(
      res,
      await jobRequisitionService.createPipelineStage(
        req.params.id as string,
        body,
        this.getActorEmployeeId(req),
      ),
    )
  }

  updateRequisitionStage = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = z
      .object({
        name: z.string().trim().min(1).max(100).optional(),
        color: z.string().max(32).optional(),
        isDefault: z.boolean().optional(),
        isCompleted: z.boolean().optional(),
      })
      .parse(req.body)
    this.sendSuccess(
      res,
      await jobRequisitionService.updatePipelineStage(
        req.params.id as string,
        req.params.stageId as string,
        body,
        this.getActorEmployeeId(req),
      ),
    )
  }

  deleteRequisitionStage = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const fallbackStageId = z.string().cuid().parse(req.query.fallbackStageId)
    await jobRequisitionService.deletePipelineStage(
      req.params.id as string,
      req.params.stageId as string,
      fallbackStageId,
      this.getActorEmployeeId(req),
    )
    res.status(204).send()
  }

  reorderRequisitionStages = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = z.object({ stageIds: z.array(z.string().cuid()).min(1) }).parse(req.body)
    this.sendSuccess(
      res,
      await jobRequisitionService.reorderPipelineStages(
        req.params.id as string,
        body.stageIds,
        this.getActorEmployeeId(req),
      ),
    )
  }

  moveRequisitionApplication = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = z
      .object({ applicationId: z.string().cuid(), pipelineStageId: z.string().cuid() })
      .parse(req.body)
    this.sendSuccess(
      res,
      await jobRequisitionService.moveApplicationToPipelineStage(
        req.params.id as string,
        body.applicationId,
        body.pipelineStageId,
        this.getActorEmployeeId(req),
      ),
    )
  }

  listRequisitionApprovers = async (_req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await jobRequisitionService.listApprovers()
    this.sendSuccess(res, result)
  }

  listRequisitions = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const query = this.parseQuery(listRequisitionsQuerySchema, req.query)
    const result = await jobRequisitionService.list(query)
    this.sendSuccess(res, result)
  }

  updateRequisition = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(updateJobRequisitionSchema, req.body)
    const result = await jobRequisitionService.update(req.params.id as string, body)
    this.sendSuccess(res, result)
  }

  submitRequisitionForApproval = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await jobRequisitionService.submitForApproval(req.params.id as string)
    this.sendSuccess(res, result)
  }

  approveRequisition = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(approveRequisitionSchema, req.body)
    const result = await jobRequisitionService.approve(
      req.params.id as string,
      body,
      this.getActorEmployeeId(req),
    )
    this.sendSuccess(res, result)
  }

  closeRequisition = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await jobRequisitionService.close(req.params.id as string)
    this.sendSuccess(res, result)
  }

  deleteRequisition = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    await jobRequisitionService.delete(req.params.id as string)
    res.status(204).send()
  }

  getRequisitionStats = async (_req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await jobRequisitionService.getStats()
    this.sendSuccess(res, result)
  }

  // ── Job postings and intake ────────────────────────────────

  createJobPosting = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(createJobPostingSchema, req.body)
    this.sendCreated(res, await jobPostingService.create(body, this.getActorEmployeeId(req)))
  }

  listJobPostings = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const query = this.parseQuery(listJobPostingsQuerySchema, req.query)
    this.sendSuccess(res, await jobPostingService.list(query))
  }

  getJobPosting = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    this.sendSuccess(res, await jobPostingService.findById(req.params.id as string))
  }

  getJobPostingOverview = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    this.sendSuccess(res, await jobPostingService.getOverview(req.params.id as string))
  }

  getJobPostingActivities = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const page = Math.max(1, Number(req.query.page) || 1)
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 30))
    await jobPostingService.findById(req.params.id as string)
    this.sendSuccess(
      res,
      await jobPostingService.listActivities(req.params.id as string, page, pageSize),
    )
  }

  getJobPostingResponses = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    this.sendSuccess(res, await jobPostingService.listConnectorResponses(req.params.id as string))
  }

  listPostingStages = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    this.sendSuccess(res, await jobPostingService.listPipelineStages(req.params.id as string))
  }
  createPostingStage = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = z
      .object({
        name: z.string().trim().min(1).max(100),
        color: z.string().max(32).optional(),
        isDefault: z.boolean().optional(),
        isCompleted: z.boolean().optional(),
      })
      .parse(req.body)
    this.sendCreated(
      res,
      await jobPostingService.createPipelineStage(
        req.params.id as string,
        body,
        this.getActorEmployeeId(req),
      ),
    )
  }
  updatePostingStage = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = z
      .object({
        name: z.string().trim().min(1).max(100).optional(),
        color: z.string().max(32).optional(),
        isDefault: z.boolean().optional(),
        isCompleted: z.boolean().optional(),
      })
      .parse(req.body)
    this.sendSuccess(
      res,
      await jobPostingService.updatePipelineStage(
        req.params.id as string,
        req.params.stageId as string,
        body,
        this.getActorEmployeeId(req),
      ),
    )
  }
  deletePostingStage = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const fallbackStageId = z.string().cuid().parse(req.query.fallbackStageId)
    await jobPostingService.deletePipelineStage(
      req.params.id as string,
      req.params.stageId as string,
      fallbackStageId,
      this.getActorEmployeeId(req),
    )
    res.status(204).send()
  }
  reorderPostingStages = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = z.object({ stageIds: z.array(z.string().cuid()).min(1) }).parse(req.body)
    this.sendSuccess(
      res,
      await jobPostingService.reorderPipelineStages(
        req.params.id as string,
        body.stageIds,
        this.getActorEmployeeId(req),
      ),
    )
  }
  movePostingApplication = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = z
      .object({ applicationId: z.string().cuid(), pipelineStageId: z.string().cuid() })
      .parse(req.body)
    this.sendSuccess(
      res,
      await jobPostingService.moveApplicationToPipelineStage(
        req.params.id as string,
        body.applicationId,
        body.pipelineStageId,
        this.getActorEmployeeId(req),
      ),
    )
  }
  createPostingCandidate = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(createPostingCandidateSchema, req.body)
    this.sendCreated(
      res,
      await jobPostingService.createCandidateApplication(
        req.params.id as string,
        body,
        this.getActorEmployeeId(req),
      ),
    )
  }

  updateJobPosting = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(updateJobPostingSchema, req.body)
    this.sendSuccess(
      res,
      await jobPostingService.update(req.params.id as string, body, this.getActorEmployeeId(req)),
    )
  }

  publishJobPosting = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(publishJobPostingSchema, req.body)
    this.sendSuccess(
      res,
      await jobPostingService.publish(req.params.id as string, body, this.getActorEmployeeId(req)),
    )
  }

  syncJobPosting = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    this.sendSuccess(
      res,
      await jobPostingService.sync(req.params.id as string, this.getActorEmployeeId(req)),
    )
  }

  archiveJobPosting = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    this.sendSuccess(
      res,
      await jobPostingService.archive(req.params.id as string, this.getActorEmployeeId(req)),
    )
  }

  importRecruitmentIntake = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(importRecruitmentIntakeSchema, req.body)
    this.sendSuccess(res, await recruitmentIntakeService.import(body))
  }

  // ── Candidate ──────────────────────────────────────────────────────────────

  createCandidate = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(createCandidateSchema, req.body)
    const result = await candidateService.create(body)
    this.sendCreated(res, result)
  }

  getCandidate = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await candidateService.findById(req.params.id as string)
    this.sendSuccess(res, result)
  }

  listCandidates = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const query = this.parseQuery(listCandidatesQuerySchema, req.query)
    const result = await candidateService.list(query)
    this.sendSuccess(res, result)
  }

  updateCandidate = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(updateCandidateSchema, req.body)
    const result = await candidateService.update(req.params.id as string, body)
    await Promise.all(
      result.applications
        .filter((application) => Boolean(application.postingId))
        .map((application) => {
          // postingId is truthy because of the filter above.
          // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
          const postingId = application.postingId!
          return recruitmentPostingActivityService.record(
            postingId,
            RECRUITMENT_POSTING_ACTIVITY_TYPE.CANDIDATE_PROFILE_UPDATED,
            this.getActorEmployeeId(req),
            {
              candidateId: result.id,
              fields: Object.keys(body).filter((field) => field !== "id"),
            },
            application.id,
          )
        }),
    )
    this.sendSuccess(res, result)
  }

  deleteCandidate = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    await candidateService.delete(req.params.id as string)
    res.status(204).send()
  }

  // ── Application ────────────────────────────────────────────────────────────

  createApplication = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(createApplicationSchema, req.body)
    const result = await recruitmentApplicationService.create(body)
    this.sendCreated(res, result)
  }

  getApplication = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await recruitmentApplicationService.findById(req.params.id as string)
    this.sendSuccess(res, result)
  }

  listApplications = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const query = this.parseQuery(listApplicationsQuerySchema, req.query)
    const result = await recruitmentApplicationService.list(query)
    this.sendSuccess(res, result)
  }

  listKanban = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const query = this.parseQuery(listApplicationsQuerySchema, req.query)
    const result = await recruitmentApplicationService.listKanban(query)
    this.sendSuccess(res, result)
  }

  moveKanban = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(moveKanbanSchema, req.body)
    const result = await recruitmentApplicationService.moveKanban(
      body.applicationId,
      body.pipelineStageId,
      body.version,
    )
    this.sendSuccess(res, result)
  }

  assignRecruiter = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const assignedToId = req.body.assignedToId as string
    const result = await recruitmentApplicationService.assignRecruiter(
      req.params.id as string,
      assignedToId,
    )
    this.sendSuccess(res, result)
  }

  addApplicationNote = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const note = req.body.note as string
    const result = await recruitmentApplicationService.addNote(
      req.params.id as string,
      note,
      this.getActorEmployeeId(req),
    )
    this.sendCreated(res, result)
  }

  getApplicationNotes = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await recruitmentApplicationService.getNotes(req.params.id as string)
    this.sendSuccess(res, result)
  }

  getApplicationStats = async (_req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await recruitmentApplicationService.getStats()
    this.sendSuccess(res, result)
  }

  // ── Interview ──────────────────────────────────────────────────────────────

  createInterviewRound = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(createInterviewRoundSchema, req.body)
    const result = await interviewRoundService.create(body)
    this.sendCreated(res, result)
  }

  getInterviewRound = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await interviewRoundService.findById(req.params.id as string)
    this.sendSuccess(res, result)
  }

  listInterviewsByApplication = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await interviewRoundService.listByApplication(req.params.applicationId as string)
    this.sendSuccess(res, result)
  }

  updateInterviewRound = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(updateInterviewRoundSchema, req.body)
    const result = await interviewRoundService.update(req.params.id as string, body)
    this.sendSuccess(res, result)
  }

  completeInterview = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = req.body.result as string | undefined
    const feedback = req.body.feedback as string | undefined
    const result2 = await interviewRoundService.markCompleted(
      req.params.id as string,
      result,
      feedback,
    )
    this.sendSuccess(res, result2)
  }

  cancelInterview = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await interviewRoundService.cancel(req.params.id as string)
    this.sendSuccess(res, result)
  }

  markNoShow = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await interviewRoundService.markNoShow(req.params.id as string)
    this.sendSuccess(res, result)
  }

  getUpcomingInterviews = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const days = req.query.days ? parseInt(req.query.days as string) : 7
    const result = await interviewRoundService.getUpcoming(this.getActorEmployeeId(req), days)
    this.sendSuccess(res, result)
  }

  // ── Scorecard ─────────────────────────────────────────────────────────

  createScorecard = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(createScorecardSchema, req.body)
    const result = await scorecardService.create(body, this.getActorEmployeeId(req))
    this.sendCreated(res, result)
  }

  getScorecard = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await scorecardService.findById(req.params.id as string)
    this.sendSuccess(res, result)
  }

  listScorecardsByInterview = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await scorecardService.findByInterview(req.params.interviewId as string)
    this.sendSuccess(res, result)
  }

  updateScorecard = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(updateScorecardSchema, req.body)
    const result = await scorecardService.update(
      req.params.id as string,
      body,
      this.getActorEmployeeId(req),
    )
    this.sendSuccess(res, result)
  }

  deleteScorecard = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    await scorecardService.delete(req.params.id as string, this.getActorEmployeeId(req))
    res.status(204).send()
  }

  // ── Offer ─────────────────────────────────────────────────────────────────

  createOffer = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(createOfferSchema, req.body)
    const result = await recruitmentOfferService.create(body, this.getActorEmployeeId(req))
    this.sendCreated(res, result)
  }

  getOffer = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await recruitmentOfferService.findById(req.params.id as string)
    this.sendSuccess(res, result)
  }

  listOffers = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const page = req.query.page ? parseInt(req.query.page as string) : undefined
    const pageSize = req.query.pageSize ? parseInt(req.query.pageSize as string) : undefined
    const result = await recruitmentOfferService.list({ page, pageSize })
    this.sendSuccess(res, result)
  }

  updateOffer = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(createOfferSchema.partial(), req.body)
    const result = await recruitmentOfferService.update(req.params.id as string, body)
    this.sendSuccess(res, result)
  }

  sendOffer = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await recruitmentOfferService.send(req.params.id as string)
    this.sendSuccess(res, result)
  }

  respondToOffer = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(respondToOfferSchema, req.body)
    const result = await recruitmentOfferService.respond(
      body.offerId,
      body.response,
      body.responseNote,
    )
    this.sendSuccess(res, result)
  }

  rescindOffer = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const { reason } = this.parseBody(offerActionReasonSchema, req.body)
    const result = await recruitmentOfferService.rescind(req.params.id as string, reason)
    this.sendSuccess(res, result)
  }

  expireOffer = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await recruitmentOfferService.expire(req.params.id as string)
    this.sendSuccess(res, result)
  }

  getOfferVersions = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await recruitmentOfferService.getVersions(req.params.id as string)
    this.sendSuccess(res, result)
  }

  getOfferStats = async (_req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await recruitmentOfferService.getStats()
    this.sendSuccess(res, result)
  }

  // ── Background Check ───────────────────────────────────────────────────────

  createBackgroundCheck = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(createBackgroundCheckSchema, req.body)
    const result = await backgroundCheckService.create(body)
    this.sendCreated(res, result)
  }

  getBackgroundCheck = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await backgroundCheckService.findById(req.params.id as string)
    this.sendSuccess(res, result)
  }

  getBackgroundCheckByOffer = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await backgroundCheckService.findByOffer(req.params.offerId as string)
    this.sendSuccess(res, result)
  }

  listBackgroundChecks = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const page = req.query.page ? parseInt(req.query.page as string) : undefined
    const pageSize = req.query.pageSize ? parseInt(req.query.pageSize as string) : undefined
    const status = req.query.status as string | undefined
    const result = await backgroundCheckService.list({ page, pageSize, status })
    this.sendSuccess(res, result)
  }

  updateBackgroundCheck = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const body = this.parseBody(updateBackgroundCheckSchema, req.body)
    const result = await backgroundCheckService.update(
      req.params.id as string,
      body,
      this.getActorEmployeeId(req),
    )
    this.sendSuccess(res, result)
  }

  startBackgroundCheck = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await backgroundCheckService.start(req.params.id as string)
    this.sendSuccess(res, result)
  }

  completeBackgroundCheck = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const { passed, failReason } = this.parseBody(completeBackgroundCheckSchema, req.body)
    const result = await backgroundCheckService.complete(
      req.params.id as string,
      passed,
      this.getActorEmployeeId(req),
      failReason,
    )
    this.sendSuccess(res, result)
  }

  deleteBackgroundCheck = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    await backgroundCheckService.delete(req.params.id as string)
    res.status(204).send()
  }

  getBackgroundCheckStats = async (_req: IAuthRequest, res: Response, next: NextFunction) => {
    const result = await backgroundCheckService.getStats()
    this.sendSuccess(res, result)
  }

  // ── OAuth Accounts ─────────────────────────────────────────────────────────

  listOAuthAccounts = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const userId = this.getActorEmployeeId(req)
    const result = await recruitmentOAuthAccountService.list(userId)
    this.sendSuccess(res, result)
  }

  upsertOAuthAccount = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const userId = this.getActorEmployeeId(req)
    const { channel, name, clientId, clientSecret, refreshToken } = req.body
    const result = await recruitmentOAuthAccountService.upsert(userId, {
      channel,
      name,
      clientId,
      clientSecret,
      refreshToken,
    })
    this.sendSuccess(res, result)
  }

  deleteOAuthAccount = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const userId = this.getActorEmployeeId(req)
    await recruitmentOAuthAccountService.delete(
      userId,
      (req.params.id || req.params.channel) as string,
    )
    res.status(204).send()
  }

  // ── Google OAuth Flow ─────────────────────────────────────────────────────

  /**
   * Initiate Google OAuth flow. Returns redirect URL for frontend to navigate to.
   * State param contains userId + channel + name to persist after callback.
   */
  initiateGoogleOAuth = async (req: IAuthRequest, res: Response, next: NextFunction) => {
    const userId = this.getActorEmployeeId(req)
    const { channel, name, accountId } = req.query as {
      channel?: string
      name?: string
      accountId?: string
    }
    if (!channel || !name) {
      throw new AppError("Thiếu channel hoặc name", HttpStatusCode.BAD_REQUEST, "OAuthController")
    }

    let config = getGoogleOAuthConfig()
    if (accountId) {
      const existingAccount = await recruitmentOAuthAccountService.getByIdWithCredentials(accountId)
      if (existingAccount && existingAccount.userId === userId && existingAccount.clientId) {
        config = {
          clientId: existingAccount.clientId,
          clientSecret: existingAccount.clientSecret,
          redirectUri: config?.redirectUri ?? getGoogleOAuthRedirectUri(),
        }
      }
    }

    const state = await createOAuthState({ userId, channel, name, accountId })
    const authUrl = buildGoogleAuthUrl(state, config)

    this.sendSuccess(res, { authUrl })
  }

  /**
   * Handle Google OAuth callback. Exchange code for tokens and save to DB.
   * Redirects to frontend with success/error status.
   */
  handleGoogleOAuthCallback = async (req: IAuthRequest, res: Response, _next: NextFunction) => {
    const { code, state, error } = req.query as {
      code?: string
      state?: string
      error?: string
    }
    const buildRedirectUrl = (path: string, paramKey?: string, paramVal?: string) => {
      const url = new URL(path, FRONTEND_URL)
      if (paramKey && paramVal) {
        url.searchParams.set(paramKey, paramVal)
      }
      return url.toString()
    }

    if (!state || (!code && !error)) {
      this.redirectToFrontend(
        res,
        buildRedirectUrl("/recruitment/oauth-accounts", "error", "missing_params"),
      )
      return
    }

    try {
      const { userId, channel, name, accountId } = await consumeOAuthState(state)
      if (error) {
        this.redirectToFrontend(
          res,
          buildRedirectUrl("/recruitment/oauth-accounts", "error", error),
        )
        return
      }
      if (!code) {
        this.redirectToFrontend(
          res,
          buildRedirectUrl("/recruitment/oauth-accounts", "error", "missing_code"),
        )
        return
      }

      let config = getGoogleOAuthConfig()
      if (accountId) {
        const existingAccount =
          await recruitmentOAuthAccountService.getByIdWithCredentials(accountId)
        if (
          existingAccount &&
          existingAccount.userId === userId &&
          existingAccount.clientId &&
          existingAccount.clientSecret
        ) {
          config = {
            clientId: existingAccount.clientId,
            clientSecret: existingAccount.clientSecret,
            redirectUri: config?.redirectUri ?? getGoogleOAuthRedirectUri(),
          }
        }
      }

      if (!config) {
        // Build the URL through the shared helper to keep it a literal redirect target.
        const missingConfigUrl = buildRedirectUrl(
          "/recruitment/oauth-accounts",
          "error",
          "missing_google_oauth_config",
        )
        // eslint-disable-next-line
        res.redirect(missingConfigUrl)
        return
      }

      // Exchange code for tokens
      const tokens = await exchangeGoogleCode(code, config)

      // Save to database with userId
      await recruitmentOAuthAccountService.saveFromOAuthFlow(
        userId,
        channel,
        name,
        {
          clientId: config.clientId,
          clientSecret: config.clientSecret,
          refreshToken: tokens.refreshToken,
        },
        accountId,
      )

      this.redirectToFrontend(
        res,
        buildRedirectUrl("/recruitment/oauth-accounts", "success", "connected"),
      )
      return
    } catch (err: unknown) {
      const reason = err instanceof Error ? err.message : "token_exchange_failed"
      const failureUrl = buildRedirectUrl("/recruitment/oauth-accounts", "error", reason)
      // eslint-disable-next-line
      res.redirect(failureUrl)
      return
    }
  }
}
