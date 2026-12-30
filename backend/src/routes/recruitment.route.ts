import { PERMISSION_CODE } from "@/configs/entities/permission.config.ts"
import { RecruitmentCandidateController } from "@/controllers/recruitment/recruitment-candidate.controller.ts"
import { RecruitmentInterviewController } from "@/controllers/recruitment/recruitment-interview.controller.ts"
import { RecruitmentOAuthController } from "@/controllers/recruitment/recruitment-oauth.controller.ts"
import { RecruitmentOfferController } from "@/controllers/recruitment/recruitment-offer.controller.ts"
import { RecruitmentPostingController } from "@/controllers/recruitment/recruitment-posting.controller.ts"
import { RecruitmentRequisitionController } from "@/controllers/recruitment/recruitment-requisition.controller.ts"
import { type IAuthRequest, authenticate } from "@/middlewares/auth.middleware.ts"
import { requirePermission } from "@/middlewares/permission.middleware.ts"
import { backgroundCheckService } from "@/services/background-check.service.ts"
import { candidateService } from "@/services/candidate.service.ts"
import { interviewRoundService } from "@/services/interview-round.service.ts"
import { jobPostingService } from "@/services/job-posting.service.ts"
import { jobRequisitionService } from "@/services/job-requisition.service.ts"
import { recruitmentApplicationService } from "@/services/recruitment-application.service.ts"
import { recruitmentIntakeService } from "@/services/recruitment-intake.service.ts"
import { recruitmentOAuthAccountService } from "@/services/recruitment-oauth-account.service.ts"
import { recruitmentOfferService } from "@/services/recruitment-offer.service.ts"
import { scorecardService } from "@/services/scorecard.service.ts"

import { Router } from "express"

/** Express router mounting recruitment requisitions, postings, candidates, interviews, offers, BGC, and OAuth endpoints. */
const router = Router()

// Wire domain controllers via constructor DI
const requisitionController = new RecruitmentRequisitionController(jobRequisitionService)
const postingController = new RecruitmentPostingController(
  jobPostingService,
  recruitmentIntakeService,
)
const candidateController = new RecruitmentCandidateController(
  candidateService,
  recruitmentApplicationService,
)
const interviewController = new RecruitmentInterviewController(
  interviewRoundService,
  scorecardService,
)
const offerController = new RecruitmentOfferController(
  recruitmentOfferService,
  backgroundCheckService,
)
const oauthController = new RecruitmentOAuthController(recruitmentOAuthAccountService)

// Public Routes (No authentication required)
router.get("/oauth/google/callback", (req, res) =>
  oauthController.handleGoogleOAuthCallback(req as IAuthRequest, res),
)

// Apply auth middleware to all remaining routes
router.use(authenticate)

// Job Requisitions

router.post("/requisitions", requirePermission(PERMISSION_CODE.RECRUITMENT_CREATE), (req, res) =>
  requisitionController.createRequisition(req as IAuthRequest, res),
)
router.get("/requisitions", requirePermission(PERMISSION_CODE.RECRUITMENT_READ), (req, res) =>
  requisitionController.listRequisitions(req as IAuthRequest, res),
)
router.get(
  "/requisitions/approvers",
  requirePermission(PERMISSION_CODE.RECRUITMENT_READ),
  (req, res) => requisitionController.listRequisitionApprovers(req as IAuthRequest, res),
)
router.get("/requisitions/stats", requirePermission(PERMISSION_CODE.RECRUITMENT_READ), (req, res) =>
  requisitionController.getRequisitionStats(req as IAuthRequest, res),
)
router.get(
  "/requisitions/:id/workspace",
  requirePermission(PERMISSION_CODE.RECRUITMENT_READ),
  (req, res) => requisitionController.getRequisitionWorkspace(req as IAuthRequest, res),
)
router.get(
  "/requisitions/:id/activities",
  requirePermission(PERMISSION_CODE.RECRUITMENT_READ),
  (req, res) => requisitionController.getRequisitionActivities(req as IAuthRequest, res),
)
router.get(
  "/requisitions/:id/stages",
  requirePermission(PERMISSION_CODE.RECRUITMENT_READ),
  (req, res) => requisitionController.listRequisitionStages(req as IAuthRequest, res),
)
router.post(
  "/requisitions/:id/stages",
  requirePermission(PERMISSION_CODE.RECRUITMENT_POSTING_MANAGE),
  (req, res) => requisitionController.createRequisitionStage(req as IAuthRequest, res),
)
router.put(
  "/requisitions/:id/stages/reorder",
  requirePermission(PERMISSION_CODE.RECRUITMENT_POSTING_MANAGE),
  (req, res) => requisitionController.reorderRequisitionStages(req as IAuthRequest, res),
)
router.patch(
  "/requisitions/:id/stages/:stageId",
  requirePermission(PERMISSION_CODE.RECRUITMENT_POSTING_MANAGE),
  (req, res) => requisitionController.updateRequisitionStage(req as IAuthRequest, res),
)
router.delete(
  "/requisitions/:id/stages/:stageId",
  requirePermission(PERMISSION_CODE.RECRUITMENT_POSTING_MANAGE),
  (req, res) => requisitionController.deleteRequisitionStage(req as IAuthRequest, res),
)
router.post(
  "/requisitions/:id/stages/move",
  requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE),
  (req, res) => requisitionController.moveRequisitionApplication(req as IAuthRequest, res),
)
router.get("/requisitions/:id", requirePermission(PERMISSION_CODE.RECRUITMENT_READ), (req, res) =>
  requisitionController.getRequisition(req as IAuthRequest, res),
)
router.patch(
  "/requisitions/:id",
  requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE),
  (req, res) => requisitionController.updateRequisition(req as IAuthRequest, res),
)
router.post(
  "/requisitions/:id/submit",
  requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE),
  (req, res) => requisitionController.submitRequisitionForApproval(req as IAuthRequest, res),
)
router.post(
  "/requisitions/:id/approve",
  requirePermission(PERMISSION_CODE.RECRUITMENT_REQUISITION_APPROVE),
  (req, res) => requisitionController.approveRequisition(req as IAuthRequest, res),
)
router.post(
  "/requisitions/:id/close",
  requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE),
  (req, res) => requisitionController.closeRequisition(req as IAuthRequest, res),
)
router.delete(
  "/requisitions/:id",
  requirePermission(PERMISSION_CODE.RECRUITMENT_DELETE),
  (req, res) => requisitionController.deleteRequisition(req as IAuthRequest, res),
)

// Job Postings & Intake

router.post(
  "/job-postings",
  requirePermission(PERMISSION_CODE.RECRUITMENT_POSTING_MANAGE),
  (req, res) => postingController.createJobPosting(req as IAuthRequest, res),
)
router.get("/job-postings", requirePermission(PERMISSION_CODE.RECRUITMENT_JD_READ), (req, res) =>
  postingController.listJobPostings(req as IAuthRequest, res),
)
router.get(
  "/job-postings/:id/overview",
  requirePermission(PERMISSION_CODE.RECRUITMENT_JD_READ),
  (req, res) => postingController.getJobPostingOverview(req as IAuthRequest, res),
)
router.get(
  "/job-postings/:id/activities",
  requirePermission(PERMISSION_CODE.RECRUITMENT_JD_READ),
  (req, res) => postingController.getJobPostingActivities(req as IAuthRequest, res),
)
router.get(
  "/job-postings/:id/responses",
  requirePermission(PERMISSION_CODE.RECRUITMENT_JD_READ),
  (req, res) => postingController.getJobPostingResponses(req as IAuthRequest, res),
)
router.get(
  "/job-postings/:id/stages",
  requirePermission(PERMISSION_CODE.RECRUITMENT_READ),
  (req, res) => postingController.listPostingStages(req as IAuthRequest, res),
)
router.post(
  "/job-postings/:id/stages",
  requirePermission(PERMISSION_CODE.RECRUITMENT_POSTING_MANAGE),
  (req, res) => postingController.createPostingStage(req as IAuthRequest, res),
)
router.put(
  "/job-postings/:id/stages/reorder",
  requirePermission(PERMISSION_CODE.RECRUITMENT_POSTING_MANAGE),
  (req, res) => postingController.reorderPostingStages(req as IAuthRequest, res),
)
router.patch(
  "/job-postings/:id/stages/:stageId",
  requirePermission(PERMISSION_CODE.RECRUITMENT_POSTING_MANAGE),
  (req, res) => postingController.updatePostingStage(req as IAuthRequest, res),
)
router.delete(
  "/job-postings/:id/stages/:stageId",
  requirePermission(PERMISSION_CODE.RECRUITMENT_POSTING_MANAGE),
  (req, res) => postingController.deletePostingStage(req as IAuthRequest, res),
)
router.post(
  "/job-postings/:id/stages/move",
  requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE),
  (req, res) => postingController.movePostingApplication(req as IAuthRequest, res),
)
router.post(
  "/job-postings/:id/candidates",
  requirePermission(PERMISSION_CODE.RECRUITMENT_CREATE),
  (req, res) => postingController.createPostingCandidate(req as IAuthRequest, res),
)
router.get(
  "/job-postings/:id",
  requirePermission(PERMISSION_CODE.RECRUITMENT_JD_READ),
  (req, res) => postingController.getJobPosting(req as IAuthRequest, res),
)
router.patch(
  "/job-postings/:id",
  requirePermission(PERMISSION_CODE.RECRUITMENT_POSTING_MANAGE),
  (req, res) => postingController.updateJobPosting(req as IAuthRequest, res),
)
router.post(
  "/job-postings/:id/publish",
  requirePermission(PERMISSION_CODE.RECRUITMENT_POSTING_MANAGE),
  (req, res) => postingController.publishJobPosting(req as IAuthRequest, res),
)
router.post(
  "/job-postings/:id/sync",
  requirePermission(PERMISSION_CODE.RECRUITMENT_INTAKE_MANAGE),
  (req, res) => postingController.syncJobPosting(req as IAuthRequest, res),
)
router.delete(
  "/job-postings/:id",
  requirePermission(PERMISSION_CODE.RECRUITMENT_POSTING_MANAGE),
  (req, res) => postingController.archiveJobPosting(req as IAuthRequest, res),
)
router.post(
  "/intake/import",
  requirePermission(PERMISSION_CODE.RECRUITMENT_INTAKE_MANAGE),
  (req, res) => postingController.importRecruitmentIntake(req as IAuthRequest, res),
)

// Candidates

router.post("/candidates", requirePermission(PERMISSION_CODE.RECRUITMENT_CREATE), (req, res) =>
  candidateController.createCandidate(req as IAuthRequest, res),
)
router.get("/candidates", requirePermission(PERMISSION_CODE.RECRUITMENT_READ), (req, res) =>
  candidateController.listCandidates(req as IAuthRequest, res),
)
router.get("/candidates/:id", requirePermission(PERMISSION_CODE.RECRUITMENT_READ), (req, res) =>
  candidateController.getCandidate(req as IAuthRequest, res),
)
router.patch("/candidates/:id", requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE), (req, res) =>
  candidateController.updateCandidate(req as IAuthRequest, res),
)
router.delete(
  "/candidates/:id",
  requirePermission(PERMISSION_CODE.RECRUITMENT_DELETE),
  (req, res) => candidateController.deleteCandidate(req as IAuthRequest, res),
)

// Applications

router.post("/applications", requirePermission(PERMISSION_CODE.RECRUITMENT_CREATE), (req, res) =>
  candidateController.createApplication(req as IAuthRequest, res),
)
router.get("/applications", requirePermission(PERMISSION_CODE.RECRUITMENT_READ), (req, res) =>
  candidateController.listApplications(req as IAuthRequest, res),
)
router.get(
  "/applications/kanban",
  requirePermission(PERMISSION_CODE.RECRUITMENT_READ),
  (req, res) => candidateController.listKanban(req as IAuthRequest, res),
)
router.get("/applications/stats", requirePermission(PERMISSION_CODE.RECRUITMENT_READ), (req, res) =>
  candidateController.getApplicationStats(req as IAuthRequest, res),
)
router.get("/applications/:id", requirePermission(PERMISSION_CODE.RECRUITMENT_READ), (req, res) =>
  candidateController.getApplication(req as IAuthRequest, res),
)
router.post(
  "/applications/kanban/move",
  requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE),
  (req, res) => candidateController.moveKanban(req as IAuthRequest, res),
)
router.patch(
  "/applications/:id/assign",
  requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE),
  (req, res) => candidateController.assignRecruiter(req as IAuthRequest, res),
)
router.post(
  "/applications/:id/notes",
  requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE),
  (req, res) => candidateController.addApplicationNote(req as IAuthRequest, res),
)
router.get(
  "/applications/:id/notes",
  requirePermission(PERMISSION_CODE.RECRUITMENT_READ),
  (req, res) => candidateController.getApplicationNotes(req as IAuthRequest, res),
)

// Interview Rounds

router.post("/interviews", requirePermission(PERMISSION_CODE.RECRUITMENT_CREATE), (req, res) =>
  interviewController.createInterviewRound(req as IAuthRequest, res),
)
router.get(
  "/interviews/upcoming",
  requirePermission(PERMISSION_CODE.RECRUITMENT_READ),
  (req, res) => interviewController.getUpcomingInterviews(req as IAuthRequest, res),
)
router.get("/interviews/:id", requirePermission(PERMISSION_CODE.RECRUITMENT_READ), (req, res) =>
  interviewController.getInterviewRound(req as IAuthRequest, res),
)
router.get(
  "/applications/:applicationId/interviews",
  requirePermission(PERMISSION_CODE.RECRUITMENT_READ),
  (req, res) => interviewController.listInterviewsByApplication(req as IAuthRequest, res),
)
router.patch("/interviews/:id", requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE), (req, res) =>
  interviewController.updateInterviewRound(req as IAuthRequest, res),
)
router.post(
  "/interviews/:id/complete",
  requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE),
  (req, res) => interviewController.completeInterview(req as IAuthRequest, res),
)
router.post(
  "/interviews/:id/cancel",
  requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE),
  (req, res) => interviewController.cancelInterview(req as IAuthRequest, res),
)
router.post(
  "/interviews/:id/no-show",
  requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE),
  (req, res) => interviewController.markNoShow(req as IAuthRequest, res),
)

// Scorecards

router.post("/scorecards", requirePermission(PERMISSION_CODE.RECRUITMENT_CREATE), (req, res) =>
  interviewController.createScorecard(req as IAuthRequest, res),
)
router.get("/scorecards/:id", requirePermission(PERMISSION_CODE.RECRUITMENT_READ), (req, res) =>
  interviewController.getScorecard(req as IAuthRequest, res),
)
router.get(
  "/interviews/:interviewId/scorecards",
  requirePermission(PERMISSION_CODE.RECRUITMENT_READ),
  (req, res) => interviewController.listScorecardsByInterview(req as IAuthRequest, res),
)
router.patch("/scorecards/:id", requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE), (req, res) =>
  interviewController.updateScorecard(req as IAuthRequest, res),
)
router.delete(
  "/scorecards/:id",
  requirePermission(PERMISSION_CODE.RECRUITMENT_DELETE),
  (req, res) => interviewController.deleteScorecard(req as IAuthRequest, res),
)

// Offers

router.post("/offers", requirePermission(PERMISSION_CODE.RECRUITMENT_CREATE), (req, res) =>
  offerController.createOffer(req as IAuthRequest, res),
)
router.get("/offers", requirePermission(PERMISSION_CODE.RECRUITMENT_READ), (req, res) =>
  offerController.listOffers(req as IAuthRequest, res),
)
router.get("/offers/stats", requirePermission(PERMISSION_CODE.RECRUITMENT_READ), (req, res) =>
  offerController.getOfferStats(req as IAuthRequest, res),
)
router.get("/offers/:id", requirePermission(PERMISSION_CODE.RECRUITMENT_READ), (req, res) =>
  offerController.getOffer(req as IAuthRequest, res),
)
router.patch("/offers/:id", requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE), (req, res) =>
  offerController.updateOffer(req as IAuthRequest, res),
)
router.post(
  "/offers/:id/send",
  requirePermission(PERMISSION_CODE.RECRUITMENT_APPROVE),
  (req, res) => offerController.sendOffer(req as IAuthRequest, res),
)
router.post("/offers/respond", requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE), (req, res) =>
  offerController.respondToOffer(req as IAuthRequest, res),
)
router.post(
  "/offers/:id/rescind",
  requirePermission(PERMISSION_CODE.RECRUITMENT_APPROVE),
  (req, res) => offerController.rescindOffer(req as IAuthRequest, res),
)
router.post(
  "/offers/:id/expire",
  requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE),
  (req, res) => offerController.expireOffer(req as IAuthRequest, res),
)
router.get(
  "/offers/:id/versions",
  requirePermission(PERMISSION_CODE.RECRUITMENT_READ),
  (req, res) => offerController.getOfferVersions(req as IAuthRequest, res),
)

// Background Checks

router.post(
  "/background-checks",
  requirePermission(PERMISSION_CODE.RECRUITMENT_CREATE),
  (req, res) => offerController.createBackgroundCheck(req as IAuthRequest, res),
)
router.get("/background-checks", requirePermission(PERMISSION_CODE.RECRUITMENT_READ), (req, res) =>
  offerController.listBackgroundChecks(req as IAuthRequest, res),
)
router.get(
  "/background-checks/stats",
  requirePermission(PERMISSION_CODE.RECRUITMENT_READ),
  (req, res) => offerController.getBackgroundCheckStats(req as IAuthRequest, res),
)
router.get(
  "/background-checks/:id",
  requirePermission(PERMISSION_CODE.RECRUITMENT_READ),
  (req, res) => offerController.getBackgroundCheck(req as IAuthRequest, res),
)
router.get(
  "/offers/:offerId/background-check",
  requirePermission(PERMISSION_CODE.RECRUITMENT_READ),
  (req, res) => offerController.getBackgroundCheckByOffer(req as IAuthRequest, res),
)
router.patch(
  "/background-checks/:id",
  requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE),
  (req, res) => offerController.updateBackgroundCheck(req as IAuthRequest, res),
)
router.post(
  "/background-checks/:id/start",
  requirePermission(PERMISSION_CODE.RECRUITMENT_UPDATE),
  (req, res) => offerController.startBackgroundCheck(req as IAuthRequest, res),
)
router.post(
  "/background-checks/:id/complete",
  requirePermission(PERMISSION_CODE.RECRUITMENT_APPROVE),
  (req, res) => offerController.completeBackgroundCheck(req as IAuthRequest, res),
)
router.delete(
  "/background-checks/:id",
  requirePermission(PERMISSION_CODE.RECRUITMENT_DELETE),
  (req, res) => offerController.deleteBackgroundCheck(req as IAuthRequest, res),
)

// OAuth Accounts

router.get(
  "/oauth-accounts",
  requirePermission(PERMISSION_CODE.RECRUITMENT_POSTING_MANAGE),
  (req, res) => oauthController.listOAuthAccounts(req as IAuthRequest, res),
)
router.post(
  "/oauth-accounts",
  requirePermission(PERMISSION_CODE.RECRUITMENT_POSTING_MANAGE),
  (req, res) => oauthController.upsertOAuthAccount(req as IAuthRequest, res),
)
router.delete(
  "/oauth-accounts/:id",
  requirePermission(PERMISSION_CODE.RECRUITMENT_POSTING_MANAGE),
  (req, res) => oauthController.deleteOAuthAccount(req as IAuthRequest, res),
)

// Google OAuth Flow

router.get(
  "/oauth/google/connect",
  requirePermission(PERMISSION_CODE.RECRUITMENT_POSTING_MANAGE),
  (req, res) => oauthController.initiateGoogleOAuth(req as IAuthRequest, res),
)

export default router
