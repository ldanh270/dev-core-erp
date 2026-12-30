import { HttpStatusCode } from "@/configs/system/http.config.ts"
import type { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  createInterviewRoundSchema,
  createScorecardSchema,
  updateInterviewRoundSchema,
  updateScorecardSchema,
} from "@/schemas/recruitment.schema.ts"
import type { InterviewRoundService } from "@/services/interview-round.service.ts"
import type { ScorecardService } from "@/services/scorecard.service.ts"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"

import type { Response } from "express"

import {
  parseRecruitmentPayload,
  sendRecruitmentCreated,
  sendRecruitmentSuccess,
} from "./recruitment-controller.util.ts"

/**
 * HTTP controller handling interview round scheduling, completion/cancellation transitions,
 * interviewer personal calendars, and interview evaluation scorecards.
 *
 * @layer Controller
 */
export class RecruitmentInterviewController {
  constructor(
    private readonly interviewRoundService: InterviewRoundService,
    private readonly scorecardService: ScorecardService,
  ) {}

  /** Schedules a new interview round for a recruitment application. */
  createInterviewRound = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(createInterviewRoundSchema, req.body)
    const result = await this.interviewRoundService.create(body)
    sendRecruitmentCreated(res, result)
  }

  /** Retrieves a single interview round by ID. */
  getInterviewRound = async (req: IAuthRequest, res: Response) => {
    const result = await this.interviewRoundService.findById(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Lists all interview rounds belonging to a target application. */
  listInterviewsByApplication = async (req: IAuthRequest, res: Response) => {
    const result = await this.interviewRoundService.listByApplication(
      req.params.applicationId as string,
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Updates scheduling metadata or interviewer assignments for an interview round. */
  updateInterviewRound = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(updateInterviewRoundSchema, req.body)
    const result = await this.interviewRoundService.update(req.params.id as string, body)
    sendRecruitmentSuccess(res, result)
  }

  /** Marks an interview round as completed with optional outcome result and feedback summary. */
  completeInterview = async (req: IAuthRequest, res: Response) => {
    const outcome = req.body.result as string | undefined
    const feedback = req.body.feedback as string | undefined
    const updated = await this.interviewRoundService.markCompleted(
      req.params.id as string,
      outcome,
      feedback,
    )
    sendRecruitmentSuccess(res, updated)
  }

  /** Cancels a scheduled interview round. */
  cancelInterview = async (req: IAuthRequest, res: Response) => {
    const result = await this.interviewRoundService.cancel(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Marks an interview round as no-show when the candidate did not attend. */
  markNoShow = async (req: IAuthRequest, res: Response) => {
    const result = await this.interviewRoundService.markNoShow(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Lists upcoming interview rounds assigned to the authenticated interviewer within `days`. */
  getUpcomingInterviews = async (req: IAuthRequest, res: Response) => {
    const days = req.query.days ? parseInt(req.query.days as string, 10) : 7
    const result = await this.interviewRoundService.getUpcoming(
      requireAuthenticatedEmployeeId(req),
      days,
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Submits an evaluation scorecard authored by the authenticated interviewer. */
  createScorecard = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(createScorecardSchema, req.body)
    const result = await this.scorecardService.create(body, requireAuthenticatedEmployeeId(req))
    sendRecruitmentCreated(res, result)
  }

  /** Retrieves a single evaluation scorecard by ID. */
  getScorecard = async (req: IAuthRequest, res: Response) => {
    const result = await this.scorecardService.findById(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Lists all scorecards submitted for a given interview round. */
  listScorecardsByInterview = async (req: IAuthRequest, res: Response) => {
    const result = await this.scorecardService.findByInterview(req.params.interviewId as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Updates an evaluation scorecard owned by the authenticated evaluator. */
  updateScorecard = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(updateScorecardSchema, req.body)
    const result = await this.scorecardService.update(
      req.params.id as string,
      body,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Deletes an evaluation scorecard authored by the authenticated evaluator. */
  deleteScorecard = async (req: IAuthRequest, res: Response) => {
    await this.scorecardService.delete(req.params.id as string, requireAuthenticatedEmployeeId(req))
    res.status(HttpStatusCode.NO_CONTENT).send()
  }
}
