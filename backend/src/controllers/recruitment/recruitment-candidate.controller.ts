import { HttpStatusCode } from "@/configs/system/http.config.ts"
import type { IAuthRequest } from "@/middlewares/auth.middleware.ts"
import {
  createApplicationSchema,
  createCandidateSchema,
  listApplicationsQuerySchema,
  listCandidatesQuerySchema,
  moveKanbanSchema,
  updateCandidateSchema,
} from "@/schemas/recruitment.schema.ts"
import type { CandidateService } from "@/services/candidate.service.ts"
import type { RecruitmentApplicationService } from "@/services/recruitment-application.service.ts"
import { requireAuthenticatedEmployeeId } from "@/utils/auth-request.util.ts"

import type { Response } from "express"

import {
  parseRecruitmentPayload,
  sendRecruitmentCreated,
  sendRecruitmentSuccess,
} from "./recruitment-controller.util.ts"

/**
 * HTTP controller handling candidate profiles, recruitment applications,
 * Kanban pipeline board movement, recruiter assignment, and application notes.
 *
 * @layer Controller
 */
export class RecruitmentCandidateController {
  constructor(
    private readonly candidateService: CandidateService,
    private readonly recruitmentApplicationService: RecruitmentApplicationService,
  ) {}

  /** Creates a standalone candidate profile. */
  createCandidate = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(createCandidateSchema, req.body)
    const result = await this.candidateService.create(body)
    sendRecruitmentCreated(res, result)
  }

  /** Retrieves a candidate profile and linked applications by ID. */
  getCandidate = async (req: IAuthRequest, res: Response) => {
    const result = await this.candidateService.findById(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Lists paginated candidates filtered by keyword or metadata criteria. */
  listCandidates = async (req: IAuthRequest, res: Response) => {
    const query = parseRecruitmentPayload(listCandidatesQuerySchema, req.query)
    const result = await this.candidateService.list(query)
    sendRecruitmentSuccess(res, result)
  }

  /** Updates a candidate profile and records posting activity entries via `CandidateService`. */
  updateCandidate = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(updateCandidateSchema, req.body)
    const result = await this.candidateService.update(
      req.params.id as string,
      body,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Deletes a candidate record when no active applications block removal. */
  deleteCandidate = async (req: IAuthRequest, res: Response) => {
    await this.candidateService.delete(req.params.id as string)
    res.status(HttpStatusCode.NO_CONTENT).send()
  }

  /** Creates a recruitment application linking a candidate to a requisition or posting. */
  createApplication = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(createApplicationSchema, req.body)
    const result = await this.recruitmentApplicationService.create(body)
    sendRecruitmentCreated(res, result)
  }

  /** Retrieves full recruitment application detail by ID. */
  getApplication = async (req: IAuthRequest, res: Response) => {
    const result = await this.recruitmentApplicationService.findById(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Lists paginated recruitment applications matching query filters. */
  listApplications = async (req: IAuthRequest, res: Response) => {
    const query = parseRecruitmentPayload(listApplicationsQuerySchema, req.query)
    const result = await this.recruitmentApplicationService.list(query)
    sendRecruitmentSuccess(res, result)
  }

  /** Lists recruitment applications grouped into Kanban board columns. */
  listKanban = async (req: IAuthRequest, res: Response) => {
    const query = parseRecruitmentPayload(listApplicationsQuerySchema, req.query)
    const result = await this.recruitmentApplicationService.listKanban(query)
    sendRecruitmentSuccess(res, result)
  }

  /** Moves an application across Kanban pipeline stages with optimistic version concurrency check. */
  moveKanban = async (req: IAuthRequest, res: Response) => {
    const body = parseRecruitmentPayload(moveKanbanSchema, req.body)
    const result = await this.recruitmentApplicationService.moveKanban(
      body.applicationId,
      body.pipelineStageId,
      body.version,
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Assigns a responsible recruiter to an application. */
  assignRecruiter = async (req: IAuthRequest, res: Response) => {
    const assignedToId = req.body.assignedToId as string
    const result = await this.recruitmentApplicationService.assignRecruiter(
      req.params.id as string,
      assignedToId,
    )
    sendRecruitmentSuccess(res, result)
  }

  /** Appends an internal note authored by the authenticated employee to an application. */
  addApplicationNote = async (req: IAuthRequest, res: Response) => {
    const note = req.body.note as string
    const result = await this.recruitmentApplicationService.addNote(
      req.params.id as string,
      note,
      requireAuthenticatedEmployeeId(req),
    )
    sendRecruitmentCreated(res, result)
  }

  /** Lists chronological internal notes attached to an application. */
  getApplicationNotes = async (req: IAuthRequest, res: Response) => {
    const result = await this.recruitmentApplicationService.getNotes(req.params.id as string)
    sendRecruitmentSuccess(res, result)
  }

  /** Returns aggregate application metrics across pipeline statuses. */
  getApplicationStats = async (_req: IAuthRequest, res: Response) => {
    const result = await this.recruitmentApplicationService.getStats()
    sendRecruitmentSuccess(res, result)
  }
}
