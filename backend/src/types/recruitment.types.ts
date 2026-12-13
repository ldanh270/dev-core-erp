import type {
  BGC_GROUP,
  BGC_STATUS,
  INTERVIEW_FORMAT,
  INTERVIEW_RESULT,
  INTERVIEW_ROUND_STATUS,
  POSTING_STATUS,
  RECRUITMENT_APPLICATION_STATUS,
  RECRUITMENT_OFFER_STATUS,
  RECRUITMENT_SOURCE,
  REQUISITION_PRIORITY,
  REQUISITION_STATUS,
} from "@/configs/entities/recruitment.config"

import type {
  BackgroundCheck,
  Candidate,
  InterviewRound,
  JobRequisition,
  OfferVersion,
  RecruitmentApplication,
  RecruitmentOffer,
  Scorecard,
} from "@prisma/client"

// ── Requisition Types ──────────────────────────────────────────────────────────

export type RequisitionStatus = (typeof REQUISITION_STATUS)[keyof typeof REQUISITION_STATUS]
export type RequisitionPriority = (typeof REQUISITION_PRIORITY)[keyof typeof REQUISITION_PRIORITY]
export interface ICandidateSchemaField {
  key: string
  label: string
  type: "SHORT_TEXT" | "PARAGRAPH"
  required: boolean
}

export interface ICreateJobRequisitionInput {
  title: string
  department?: string
  positionLevel?: string
  employmentType: string
  salaryMin?: number
  salaryMax?: number
  currency?: string
  headcount?: number
  priority?: RequisitionPriority
  reason?: string
  targetHireDate?: string
  targetCloseDate?: string
  positionId?: string
  approverId: string
  candidateSchema?: ICandidateSchemaField[]
}

export interface IUpdateJobRequisitionInput extends Partial<ICreateJobRequisitionInput> {
  status?: RequisitionStatus
}

export interface IApproveRequisitionInput {
  approved: boolean
  comment?: string
}

// ── Job Description Types ─────────────────────────────────────────────────────

export type PostingStatus = (typeof POSTING_STATUS)[keyof typeof POSTING_STATUS]

export interface ICreateJobDescriptionInput {
  requisitionId: string
  title: string
  summary?: string
  responsibilities?: string
  requirements?: string
  benefits?: string
  salaryMin?: number
  salaryMax?: number
}

export interface IUpdateJobDescriptionInput extends Partial<
  Omit<ICreateJobDescriptionInput, "requisitionId">
> {}

// ── Candidate Types ───────────────────────────────────────────────────────────

export type RecruitmentSource = (typeof RECRUITMENT_SOURCE)[keyof typeof RECRUITMENT_SOURCE]

export interface ICreateCandidateInput {
  fullName: string
  email: string
  phone?: string
  dateOfBirth?: string
  address?: string
  nationalId?: string
  source: RecruitmentSource
  linkedinUrl?: string
  portfolioUrl?: string
  cvUrl?: string
  avatarUrl?: string
  notes?: string
}

export interface IUpdateCandidateInput extends Partial<ICreateCandidateInput> {
  id: string
}

// ── Application Types ────────────────────────────────────────────────────────

export type ApplicationStatus =
  (typeof RECRUITMENT_APPLICATION_STATUS)[keyof typeof RECRUITMENT_APPLICATION_STATUS]

export interface ICreateApplicationInput {
  requisitionId: string
  postingId: string
  candidateId: string
  source: RecruitmentSource
  sourceRef?: string
}

export interface IUpdateApplicationStatusInput {
  status: ApplicationStatus
  rejectReason?: string
  withdrawReason?: string
  /** Required for external callers; the service also reads the current version. */
  version?: number
}

export interface IMoveKanbanInput {
  applicationId: string
  pipelineStageId: string
  version?: number
}

// ── Interview Types ───────────────────────────────────────────────────────────

export type InterviewFormat = (typeof INTERVIEW_FORMAT)[keyof typeof INTERVIEW_FORMAT]
export type InterviewRoundStatus =
  (typeof INTERVIEW_ROUND_STATUS)[keyof typeof INTERVIEW_ROUND_STATUS]
export type InterviewResult = (typeof INTERVIEW_RESULT)[keyof typeof INTERVIEW_RESULT]

export interface ICreateInterviewRoundInput {
  applicationId: string
  roundNumber: number
  title: string
  format?: InterviewFormat
  scheduledAt: string
  durationMinutes?: number
  location?: string
  meetingLink?: string
  interviewerIds: string[]
}

export interface IUpdateInterviewRoundInput extends Partial<ICreateInterviewRoundInput> {
  status?: InterviewRoundStatus
  result?: InterviewResult
  feedback?: string
}

// ── Scorecard Types ──────────────────────────────────────────────────────────

export interface ICreateScorecardInput {
  interviewId: string
  evaluatorId: string
  overallRating: number
  strengths?: string
  weaknesses?: string
  recommendation?: string
  scores?: Record<string, number>
  answers?: Record<string, string>
}

export interface IUpdateScorecardInput extends Partial<ICreateScorecardInput> {}

// ── Offer Types ──────────────────────────────────────────────────────────────

export type OfferStatus = (typeof RECRUITMENT_OFFER_STATUS)[keyof typeof RECRUITMENT_OFFER_STATUS]

export interface ICreateOfferInput {
  applicationId: string
  offeredSalary: number
  currency?: string
  startDate: string
  endDate?: string
  trialEndDate?: string
  jobTitle?: string
  department?: string
  employmentType: string
  benefits?: Record<string, unknown>
  notes?: string
}

export interface ICreateOfferVersionInput {
  offerId: string
  salary: number
  currency?: string
  startDate: string
  endDate?: string
  changeReason: string
  notes?: string
}

export interface IRespondToOfferInput {
  offerId: string
  response: "accept" | "decline" | "negotiate"
  responseNote?: string
  negotiateSalary?: number
  negotiateStartDate?: string
}

// ── Background Check Types ────────────────────────────────────────────────────

export type BgcGroup = (typeof BGC_GROUP)[keyof typeof BGC_GROUP]
export type BgcStatus = (typeof BGC_STATUS)[keyof typeof BGC_STATUS]

export interface ICreateBackgroundCheckInput {
  offerId: string
  group: BgcGroup
}

export interface IUpdateBackgroundCheckInput {
  status?: BgcStatus
  idVerified?: boolean
  addressVerified?: boolean
  criminalRecordCheck?: boolean
  legalStatusCheck?: boolean
  certificationVerified?: boolean
  employmentHistoryVerified?: boolean
  financialCheckCompleted?: boolean
  creditScoreCheck?: boolean
  failReason?: string
  documents?: Record<string, unknown>
}

// ── Response Types ────────────────────────────────────────────────────────────

export interface IJobRequisitionWithRelations extends JobRequisition {
  applications: RecruitmentApplication[]
  requestedBy: { id: string; fullName: string }
  approvedBy?: { id: string; fullName: string } | null
  position?: { id: string; name: string } | null
}

export interface ICandidateWithRelations extends Candidate {
  applications: RecruitmentApplication[]
}

export interface IRecruitmentApplicationWithRelations extends RecruitmentApplication {
  requisition: JobRequisition & {
    position?: { id: string; name: string } | null
  }
  candidate: Candidate
  interviewRounds: InterviewRound[]
  offers: RecruitmentOffer[]
  assignedTo?: { id: string; fullName: string } | null
}

export interface IInterviewRoundWithRelations extends InterviewRound {
  application: RecruitmentApplication & {
    candidate: Candidate
  }
  scorecards: Scorecard[]
}

export interface IScorecardWithRelations extends Scorecard {
  interview: InterviewRound
  evaluator: { id: string; fullName: string }
}

export interface IRecruitmentOfferWithRelations extends RecruitmentOffer {
  application: RecruitmentApplication & {
    candidate: Candidate
    requisition: JobRequisition
  }
  candidate: Candidate
  versions: OfferVersion[]
  backgroundCheck?: BackgroundCheck | null
  createdBy: { id: string; fullName: string }
}

export interface IBackgroundCheckWithRelations extends BackgroundCheck {
  offer: RecruitmentOffer
  candidate: Candidate
  checkedBy?: { id: string; fullName: string } | null
}

// ── List/Query Types ────────────────────────────────────────────────────────

export interface IListRequisitionsQuery {
  status?: RequisitionStatus
  department?: string
  priority?: RequisitionPriority
  page?: number
  pageSize?: number
}

export interface IListCandidatesQuery {
  source?: RecruitmentSource
  search?: string
  page?: number
  pageSize?: number
}

export interface IListApplicationsQuery {
  requisitionId?: string
  postingId?: string
  status?: ApplicationStatus
  assignedToId?: string
  page?: number
  pageSize?: number
}

// ── Stats Types ──────────────────────────────────────────────────────────────

export interface IRecruitmentStats {
  totalRequisitions: number
  openRequisitions: number
  totalCandidates: number
  totalApplications: number
  applicationsByStatus: Record<ApplicationStatus, number>
  offersExtended: number
  offersAccepted: number
  hiresThisMonth: number
}

// ── Requisition Code Generator ────────────────────────────────────────────────

export function generateRequisitionCode(year: number, sequence: number): string {
  return `REQ-${year}-${String(sequence).padStart(4, "0")}`
}
