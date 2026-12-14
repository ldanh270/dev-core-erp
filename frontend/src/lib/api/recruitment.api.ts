import apiClient from "@/lib/api-client"
import type {
  IApplicantImportResult,
  IApplicantImportRow,
  IApplicationNote,
  IApplicationStats,
  IBackgroundCheck,
  IBackgroundCheckStats,
  ICandidate,
  IInterviewRound,
  IJobPosting,
  IJobRequisition,
  IKanbanApplication,
  IOfferStats,
  IOfferVersion,
  IRecruitmentApplication,
  IRecruitmentFormField,
  IRecruitmentOffer,
  IRecruitmentPostingActivity,
  IRequisitionStats,
  IScorecard,
} from "@/types/recruitment.types"

interface IPaginatedPayload<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface IPaginatedResult<T> {
  data: T[]
  meta: {
    total: number
    page: number
    pageSize: number
  }
}

function toPaginatedResult<T>(payload: IPaginatedPayload<T>): IPaginatedResult<T> {
  return {
    data: payload.items,
    meta: {
      total: payload.total,
      page: payload.page,
      pageSize: payload.pageSize,
    },
  }
}

// ── Requisition API ──────────────────────────────────────────────────────────

export interface ICreateRequisitionDto {
  title: string
  department?: string
  positionId?: string
  positionLevel?: string
  employmentType: string
  salaryMin?: number
  salaryMax?: number
  headcount?: number
  priority?: string
  reason?: string
  targetHireDate?: string
  targetCloseDate?: string
  approverId: string
  candidateSchema?: IRecruitmentFormField[]
}

export interface IRequisitionApprover {
  id: string
  fullName: string
  position: string | null
}

export type UpdateRequisitionDto = Partial<ICreateRequisitionDto>

export const requisitionApi = {
  getApprovers: async (): Promise<IRequisitionApprover[]> => {
    const response = await apiClient.get<{ data: IRequisitionApprover[] }>(
      "/recruitment/requisitions/approvers",
    )
    return response.data.data
  },

  list: async (query?: {
    status?: string
    department?: string
    priority?: string
    page?: number
    pageSize?: number
  }) => {
    const response = await apiClient.get<{ data: IPaginatedPayload<IJobRequisition> }>(
      "/recruitment/requisitions",
      { params: query },
    )
    return toPaginatedResult(response.data.data)
  },

  getOne: async (id: string): Promise<IJobRequisition> => {
    const response = await apiClient.get<{ data: IJobRequisition }>(
      `/recruitment/requisitions/${id}`,
    )
    return response.data.data
  },

  workspace: async (
    id: string,
  ): Promise<{
    requisition: IJobRequisition
    stages: import("@/types/recruitment.types").IRecruitmentPipelineStage[]
    applications: {
      data: IKanbanApplication[]
      meta: { total: number; page: number; pageSize: number }
    }
  }> => {
    const response = await apiClient.get<{
      data: {
        requisition: IJobRequisition
        stages: import("@/types/recruitment.types").IRecruitmentPipelineStage[]
        applications: { items: IKanbanApplication[]; total: number; page: number; pageSize: number }
      }
    }>(`/recruitment/requisitions/${id}/workspace`)
    return {
      requisition: response.data.data.requisition,
      stages: response.data.data.stages,
      applications: toPaginatedResult(response.data.data.applications),
    }
  },
  activities: async (id: string): Promise<IRecruitmentPostingActivity[]> =>
    (
      await apiClient.get<{ data: IPaginatedPayload<IRecruitmentPostingActivity> }>(
        `/recruitment/requisitions/${id}/activities`,
      )
    ).data.data.items,

  stages: async (id: string) =>
    (
      await apiClient.get<{
        data: import("@/types/recruitment.types").IRecruitmentPipelineStage[]
      }>(`/recruitment/requisitions/${id}/stages`)
    ).data.data,
  createStage: async (
    id: string,
    data: { name: string; color?: string; isDefault?: boolean; isCompleted?: boolean },
  ) => (await apiClient.post(`/recruitment/requisitions/${id}/stages`, data)).data.data,
  updateStage: async (id: string, stageId: string, data: Record<string, unknown>) =>
    (await apiClient.patch(`/recruitment/requisitions/${id}/stages/${stageId}`, data)).data.data,
  deleteStage: async (id: string, stageId: string, fallbackStageId: string) =>
    apiClient.delete(`/recruitment/requisitions/${id}/stages/${stageId}`, {
      params: { fallbackStageId },
    }),
  reorderStages: async (id: string, stageIds: string[]) =>
    (await apiClient.put(`/recruitment/requisitions/${id}/stages/reorder`, { stageIds })).data.data,
  moveApplicationStage: async (id: string, applicationId: string, pipelineStageId: string) =>
    (
      await apiClient.post(`/recruitment/requisitions/${id}/stages/move`, {
        applicationId,
        pipelineStageId,
      })
    ).data.data,

  create: async (data: ICreateRequisitionDto): Promise<IJobRequisition> => {
    const response = await apiClient.post<{ data: IJobRequisition }>(
      "/recruitment/requisitions",
      data,
    )
    return response.data.data
  },

  update: async (id: string, data: UpdateRequisitionDto): Promise<IJobRequisition> => {
    const response = await apiClient.patch<{ data: IJobRequisition }>(
      `/recruitment/requisitions/${id}`,
      data,
    )
    return response.data.data
  },

  submitForApproval: async (id: string): Promise<IJobRequisition> => {
    const response = await apiClient.post<{ data: IJobRequisition }>(
      `/recruitment/requisitions/${id}/submit`,
    )
    return response.data.data
  },

  approve: async (
    id: string,
    data: { approved: boolean; comment?: string },
  ): Promise<IJobRequisition> => {
    const response = await apiClient.post<{ data: IJobRequisition }>(
      `/recruitment/requisitions/${id}/approve`,
      data,
    )
    return response.data.data
  },

  close: async (id: string): Promise<IJobRequisition> => {
    const response = await apiClient.post<{ data: IJobRequisition }>(
      `/recruitment/requisitions/${id}/close`,
    )
    return response.data.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/recruitment/requisitions/${id}`)
  },

  getStats: async (): Promise<IRequisitionStats> => {
    const response = await apiClient.get<{ data: IRequisitionStats }>(
      "/recruitment/requisitions/stats",
    )
    return response.data.data
  },
}

// ── JD, posting & applicant intake ──────────────────────────────────────────

export interface ICreateJobDescriptionDto {
  requisitionId: string
  title: string
  summary?: string
  responsibilities?: string
  requirements?: string
  benefits?: string
  salaryMin?: number
  salaryMax?: number
}

export interface ICreateJobPostingDto {
  requisitionId: string
  channel?: string
  oauthAccountId?: string | null
  fields?: IRecruitmentFormField[]
}

export type PublishJobPostingDto = { id: string; mode: "connector" }

export const jobPostingApi = {
  overview: async (
    id: string,
  ): Promise<{
    posting: IJobPosting
    applicationTotal: number
    stageGroups: Array<{ pipelineStageId: string | null; _count: { _all: number } }>
  }> => (await apiClient.get(`/recruitment/job-postings/${id}/overview`)).data.data,
  getOne: async (id: string): Promise<IJobPosting> => {
    const response = await apiClient.get<{ data: IJobPosting }>(`/recruitment/job-postings/${id}`)
    return response.data.data
  },
  list: async (requisitionId?: string): Promise<IJobPosting[]> => {
    const response = await apiClient.get<{ data: IJobPosting[] | IPaginatedPayload<IJobPosting> }>(
      "/recruitment/job-postings",
      { params: { requisitionId } },
    )
    const payload = response.data.data
    return Array.isArray(payload) ? payload : payload.items
  },
  create: async (data: ICreateJobPostingDto): Promise<IJobPosting> => {
    const response = await apiClient.post<{ data: IJobPosting }>("/recruitment/job-postings", data)
    return response.data.data
  },
  update: async (
    id: string,
    data: { status?: IJobPosting["status"]; postingUrl?: string },
  ): Promise<IJobPosting> => {
    const response = await apiClient.patch<{ data: IJobPosting }>(
      `/recruitment/job-postings/${id}`,
      data,
    )
    return response.data.data
  },
  publish: async ({ id, ...data }: PublishJobPostingDto): Promise<IJobPosting> => {
    const response = await apiClient.post<{ data: IJobPosting }>(
      `/recruitment/job-postings/${id}/publish`,
      data,
    )
    return response.data.data
  },
  sync: async (
    id: string,
  ): Promise<IApplicantImportResult & { postingId: string; syncedAt: string }> => {
    const response = await apiClient.post<{
      data: IApplicantImportResult & { postingId: string; syncedAt: string }
    }>(`/recruitment/job-postings/${id}/sync`)
    return response.data.data
  },
  archive: async (id: string): Promise<IJobPosting> => {
    const response = await apiClient.delete<{ data: IJobPosting }>(
      `/recruitment/job-postings/${id}`,
    )
    return response.data.data
  },
  activities: async (id: string): Promise<IRecruitmentPostingActivity[]> => {
    const response = await apiClient.get<{ data: IPaginatedPayload<IRecruitmentPostingActivity> }>(
      `/recruitment/job-postings/${id}/activities`,
    )
    return response.data.data.items
  },
  responses: async (
    id: string,
  ): Promise<
    Array<{
      id: string
      applicationId: string | null
      errorMessage: string | null
      responseData: Record<string, string> | null
    }>
  > => {
    const response = await apiClient.get<{
      data: Array<{
        id: string
        applicationId: string | null
        errorMessage: string | null
        responseData: Record<string, string> | null
      }>
    }>(`/recruitment/job-postings/${id}/responses`)
    return response.data.data
  },
  stages: async (
    id: string,
  ): Promise<import("@/types/recruitment.types").IRecruitmentPipelineStage[]> =>
    (await apiClient.get(`/recruitment/job-postings/${id}/stages`)).data.data,
  createStage: async (
    id: string,
    data: { name: string; color?: string; isDefault?: boolean; isCompleted?: boolean },
  ) => (await apiClient.post(`/recruitment/job-postings/${id}/stages`, data)).data.data,
  updateStage: async (postingId: string, stageId: string, data: Record<string, unknown>) =>
    (await apiClient.patch(`/recruitment/job-postings/${postingId}/stages/${stageId}`, data)).data
      .data,
  deleteStage: async (postingId: string, stageId: string, fallbackStageId: string) =>
    apiClient.delete(`/recruitment/job-postings/${postingId}/stages/${stageId}`, {
      params: { fallbackStageId },
    }),
  reorderStages: async (
    postingId: string,
    stageIds: string[],
  ): Promise<import("@/types/recruitment.types").IRecruitmentPipelineStage[]> =>
    (await apiClient.put(`/recruitment/job-postings/${postingId}/stages/reorder`, { stageIds }))
      .data.data,
  moveApplicationStage: async (postingId: string, applicationId: string, pipelineStageId: string) =>
    (
      await apiClient.post(`/recruitment/job-postings/${postingId}/stages/move`, {
        applicationId,
        pipelineStageId,
      })
    ).data.data,
  createCandidate: async (postingId: string, data: Omit<ICreateCandidateDto, "source">) =>
    (await apiClient.post(`/recruitment/job-postings/${postingId}/candidates`, data)).data.data,
}

export const applicantIntakeApi = {
  import: async (data: {
    requisitionId: string
    postingId: string
    source: string
    rows: IApplicantImportRow[]
  }): Promise<IApplicantImportResult> => {
    const response = await apiClient.post<{ data: IApplicantImportResult }>(
      "/recruitment/intake/import",
      data,
    )
    return response.data.data
  },
}

// ── OAuth Account API ─────────────────────────────────────────────────────────

export interface IOAuthAccount {
  id: string
  userId: string
  channel: string
  name: string
  clientId: string
  hasRefreshToken: boolean
  createdAt: string
  updatedAt: string
}

export const oauthAccountApi = {
  list: async (): Promise<IOAuthAccount[]> => {
    const response = await apiClient.get<{ data: IOAuthAccount[] }>("/recruitment/oauth-accounts")
    return response.data.data
  },
  upsert: async (data: {
    channel: string
    name: string
    clientId: string
    clientSecret: string
    refreshToken: string
  }): Promise<IOAuthAccount> => {
    const response = await apiClient.post<{ data: IOAuthAccount }>(
      "/recruitment/oauth-accounts",
      data,
    )
    return response.data.data
  },
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/recruitment/oauth-accounts/${id}`)
  },
}

// ── Candidate API ─────────────────────────────────────────────────────────────

export interface ICreateCandidateDto {
  fullName: string
  email: string
  phone?: string
  dateOfBirth?: string
  gender?: string
  address?: string
  cvUrl?: string
  linkedinUrl?: string
  portfolioUrl?: string
  source: string
  skills?: string[]
  yearsOfExperience?: number
  currentCompany?: string
  currentPosition?: string
  expectedSalary?: number
  expectedSalaryCurrency?: string
  noticePeriod?: string
  notes?: string
}

export type UpdateCandidateDto = Partial<ICreateCandidateDto>

export const candidateApi = {
  list: async (query?: {
    status?: string
    source?: string
    keyword?: string
    page?: number
    pageSize?: number
  }) => {
    const response = await apiClient.get<{ data: IPaginatedPayload<ICandidate> }>(
      "/recruitment/candidates",
      { params: query },
    )
    return toPaginatedResult(response.data.data)
  },

  getOne: async (id: string): Promise<ICandidate> => {
    const response = await apiClient.get<{ data: ICandidate }>(`/recruitment/candidates/${id}`)
    return response.data.data
  },

  create: async (data: ICreateCandidateDto): Promise<ICandidate> => {
    const response = await apiClient.post<{ data: ICandidate }>("/recruitment/candidates", data)
    return response.data.data
  },

  update: async (id: string, data: UpdateCandidateDto): Promise<ICandidate> => {
    const response = await apiClient.patch<{ data: ICandidate }>(
      `/recruitment/candidates/${id}`,
      data,
    )
    return response.data.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/recruitment/candidates/${id}`)
  },
}

// ── Application API ───────────────────────────────────────────────────────────

export interface ICreateApplicationDto {
  requisitionId: string
  postingId: string
  candidateId: string
  source: string
}

export interface IUpdateApplicationStatusDto {
  status: string
  rejectReason?: string
  withdrawReason?: string
}

export interface IMoveKanbanDto {
  applicationId: string
  pipelineStageId: string
}

export const applicationApi = {
  list: async (query?: {
    requisitionId?: string
    postingId?: string
    status?: string
    assignedToId?: string
    page?: number
    pageSize?: number
  }) => {
    const response = await apiClient.get<{ data: IPaginatedPayload<IRecruitmentApplication> }>(
      "/recruitment/applications",
      { params: query },
    )
    return toPaginatedResult(response.data.data)
  },

  getOne: async (id: string): Promise<IRecruitmentApplication> => {
    const response = await apiClient.get<{ data: IRecruitmentApplication }>(
      `/recruitment/applications/${id}`,
    )
    return response.data.data
  },

  create: async (data: ICreateApplicationDto): Promise<IRecruitmentApplication> => {
    const response = await apiClient.post<{ data: IRecruitmentApplication }>(
      "/recruitment/applications",
      data,
    )
    return response.data.data
  },

  updateStatus: async (
    id: string,
    data: IUpdateApplicationStatusDto,
  ): Promise<IRecruitmentApplication> => {
    const response = await apiClient.patch<{ data: IRecruitmentApplication }>(
      `/recruitment/applications/${id}/status`,
      data,
    )
    return response.data.data
  },

  listKanban: async (query?: {
    requisitionId?: string
    postingId?: string
    assignedToId?: string
    page?: number
    pageSize?: number
  }) => {
    const response = await apiClient.get<{ data: IPaginatedPayload<IKanbanApplication> }>(
      "/recruitment/applications/kanban",
      { params: query },
    )
    return toPaginatedResult(response.data.data)
  },

  moveKanban: async (data: IMoveKanbanDto): Promise<IRecruitmentApplication> => {
    const response = await apiClient.post<{ data: IRecruitmentApplication }>(
      "/recruitment/applications/kanban/move",
      data,
    )
    return response.data.data
  },

  assignRecruiter: async (id: string, assignedToId: string): Promise<IRecruitmentApplication> => {
    const response = await apiClient.patch<{ data: IRecruitmentApplication }>(
      `/recruitment/applications/${id}/assign`,
      { assignedToId },
    )
    return response.data.data
  },

  addNote: async (id: string, note: string): Promise<IApplicationNote> => {
    const response = await apiClient.post<{ data: IApplicationNote }>(
      `/recruitment/applications/${id}/notes`,
      { note },
    )
    return response.data.data
  },

  getNotes: async (id: string): Promise<IApplicationNote[]> => {
    const response = await apiClient.get<{ data: IApplicationNote[] }>(
      `/recruitment/applications/${id}/notes`,
    )
    return response.data.data
  },

  getStats: async (): Promise<IApplicationStats> => {
    const response = await apiClient.get<{ data: IApplicationStats }>(
      "/recruitment/applications/stats",
    )
    return response.data.data
  },
}

// ── Interview API ─────────────────────────────────────────────────────────────

export interface ICreateInterviewDto {
  applicationId: string
  roundNumber: number
  title: string
  format: string
  scheduledAt?: string
  durationMinutes?: number
  location?: string
  meetingLink?: string
  interviewerIds: string[]
}

export interface IUpdateInterviewDto extends Partial<
  Omit<ICreateInterviewDto, "applicationId" | "interviewerIds">
> {
  interviewerIds?: string[]
}

export const interviewApi = {
  listByApplication: async (applicationId: string): Promise<IInterviewRound[]> => {
    const response = await apiClient.get<{ data: IInterviewRound[] }>(
      `/recruitment/applications/${applicationId}/interviews`,
    )
    return response.data.data
  },

  getOne: async (id: string): Promise<IInterviewRound> => {
    const response = await apiClient.get<{ data: IInterviewRound }>(`/recruitment/interviews/${id}`)
    return response.data.data
  },

  create: async (data: ICreateInterviewDto): Promise<IInterviewRound> => {
    const response = await apiClient.post<{ data: IInterviewRound }>(
      "/recruitment/interviews",
      data,
    )
    return response.data.data
  },

  update: async (id: string, data: IUpdateInterviewDto): Promise<IInterviewRound> => {
    const response = await apiClient.patch<{ data: IInterviewRound }>(
      `/recruitment/interviews/${id}`,
      data,
    )
    return response.data.data
  },

  complete: async (
    id: string,
    data: { result?: string; feedback?: string },
  ): Promise<IInterviewRound> => {
    const response = await apiClient.post<{ data: IInterviewRound }>(
      `/recruitment/interviews/${id}/complete`,
      data,
    )
    return response.data.data
  },

  cancel: async (id: string): Promise<IInterviewRound> => {
    const response = await apiClient.post<{ data: IInterviewRound }>(
      `/recruitment/interviews/${id}/cancel`,
    )
    return response.data.data
  },

  markNoShow: async (id: string): Promise<IInterviewRound> => {
    const response = await apiClient.post<{ data: IInterviewRound }>(
      `/recruitment/interviews/${id}/no-show`,
    )
    return response.data.data
  },

  getUpcoming: async (days = 7): Promise<IInterviewRound[]> => {
    const response = await apiClient.get<{ data: IInterviewRound[] }>(
      "/recruitment/interviews/upcoming",
      { params: { days } },
    )
    return response.data.data
  },
}

// ── Scorecard API ─────────────────────────────────────────────────────────────

export interface ICreateScorecardDto {
  interviewId: string
  overallRating: number
  strengths?: string
  weaknesses?: string
  recommendation?: string
  scores?: Record<string, number>
  answers?: Record<string, string>
}

export const scorecardApi = {
  listByInterview: async (interviewId: string): Promise<IScorecard[]> => {
    const response = await apiClient.get<{ data: IScorecard[] }>(
      `/recruitment/interviews/${interviewId}/scorecards`,
    )
    return response.data.data
  },

  getOne: async (id: string): Promise<IScorecard> => {
    const response = await apiClient.get<{ data: IScorecard }>(`/recruitment/scorecards/${id}`)
    return response.data.data
  },

  create: async (data: ICreateScorecardDto): Promise<IScorecard> => {
    const response = await apiClient.post<{ data: IScorecard }>("/recruitment/scorecards", data)
    return response.data.data
  },

  update: async (id: string, data: Partial<ICreateScorecardDto>): Promise<IScorecard> => {
    const response = await apiClient.patch<{ data: IScorecard }>(
      `/recruitment/scorecards/${id}`,
      data,
    )
    return response.data.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/recruitment/scorecards/${id}`)
  },
}

// ── Offer API ─────────────────────────────────────────────────────────────────

export interface ICreateOfferDto {
  applicationId: string
  offeredSalary: number
  currency?: string
  startDate: string
  endDate?: string
  trialEndDate?: string
  jobTitle: string
  department: string
  employmentType: string
  benefits?: Record<string, unknown>
  notes?: string
}

export type UpdateOfferDto = Partial<ICreateOfferDto>

export interface IRespondToOfferDto {
  offerId: string
  response: "accept" | "decline" | "negotiate"
  responseNote?: string
  negotiateSalary?: number
  negotiateStartDate?: string
}

export const offerApi = {
  list: async (query?: { page?: number; pageSize?: number }) => {
    const response = await apiClient.get<{ data: IPaginatedPayload<IRecruitmentOffer> }>(
      "/recruitment/offers",
      { params: query },
    )
    return toPaginatedResult(response.data.data)
  },

  getOne: async (id: string): Promise<IRecruitmentOffer> => {
    const response = await apiClient.get<{ data: IRecruitmentOffer }>(`/recruitment/offers/${id}`)
    return response.data.data
  },

  create: async (data: ICreateOfferDto): Promise<IRecruitmentOffer> => {
    const response = await apiClient.post<{ data: IRecruitmentOffer }>("/recruitment/offers", data)
    return response.data.data
  },

  update: async (id: string, data: UpdateOfferDto): Promise<IRecruitmentOffer> => {
    const response = await apiClient.patch<{ data: IRecruitmentOffer }>(
      `/recruitment/offers/${id}`,
      data,
    )
    return response.data.data
  },

  send: async (id: string): Promise<IRecruitmentOffer> => {
    const response = await apiClient.post<{ data: IRecruitmentOffer }>(
      `/recruitment/offers/${id}/send`,
    )
    return response.data.data
  },

  respond: async (data: IRespondToOfferDto): Promise<IRecruitmentOffer> => {
    const response = await apiClient.post<{ data: IRecruitmentOffer }>(
      "/recruitment/offers/respond",
      data,
    )
    return response.data.data
  },

  rescind: async (id: string, reason?: string): Promise<IRecruitmentOffer> => {
    const response = await apiClient.post<{ data: IRecruitmentOffer }>(
      `/recruitment/offers/${id}/rescind`,
      { reason },
    )
    return response.data.data
  },

  expire: async (id: string): Promise<IRecruitmentOffer> => {
    const response = await apiClient.post<{ data: IRecruitmentOffer }>(
      `/recruitment/offers/${id}/expire`,
    )
    return response.data.data
  },

  getVersions: async (id: string): Promise<IOfferVersion[]> => {
    const response = await apiClient.get<{ data: IOfferVersion[] }>(
      `/recruitment/offers/${id}/versions`,
    )
    return response.data.data
  },

  getStats: async (): Promise<IOfferStats> => {
    const response = await apiClient.get<{ data: IOfferStats }>("/recruitment/offers/stats")
    return response.data.data
  },
}

// ── Background Check API ───────────────────────────────────────────────────────

export interface ICreateBackgroundCheckDto {
  offerId: string
  candidateId: string
  group: string
}

export interface IUpdateBackgroundCheckDto {
  status?: string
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

export const backgroundCheckApi = {
  list: async (query?: { status?: string; page?: number; pageSize?: number }) => {
    const response = await apiClient.get<{ data: IPaginatedPayload<IBackgroundCheck> }>(
      "/recruitment/background-checks",
      { params: query },
    )
    return toPaginatedResult(response.data.data)
  },

  getOne: async (id: string): Promise<IBackgroundCheck> => {
    const response = await apiClient.get<{ data: IBackgroundCheck }>(
      `/recruitment/background-checks/${id}`,
    )
    return response.data.data
  },

  getByOffer: async (offerId: string): Promise<IBackgroundCheck> => {
    const response = await apiClient.get<{ data: IBackgroundCheck }>(
      `/recruitment/offers/${offerId}/background-check`,
    )
    return response.data.data
  },

  create: async (data: ICreateBackgroundCheckDto): Promise<IBackgroundCheck> => {
    const response = await apiClient.post<{ data: IBackgroundCheck }>(
      "/recruitment/background-checks",
      data,
    )
    return response.data.data
  },

  update: async (id: string, data: IUpdateBackgroundCheckDto): Promise<IBackgroundCheck> => {
    const response = await apiClient.patch<{ data: IBackgroundCheck }>(
      `/recruitment/background-checks/${id}`,
      data,
    )
    return response.data.data
  },

  start: async (id: string): Promise<IBackgroundCheck> => {
    const response = await apiClient.post<{ data: IBackgroundCheck }>(
      `/recruitment/background-checks/${id}/start`,
    )
    return response.data.data
  },

  complete: async (
    id: string,
    data: { passed: boolean; failReason?: string },
  ): Promise<IBackgroundCheck> => {
    const response = await apiClient.post<{ data: IBackgroundCheck }>(
      `/recruitment/background-checks/${id}/complete`,
      data,
    )
    return response.data.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/recruitment/background-checks/${id}`)
  },

  getStats: async (): Promise<IBackgroundCheckStats> => {
    const response = await apiClient.get<{ data: IBackgroundCheckStats }>(
      "/recruitment/background-checks/stats",
    )
    return response.data.data
  },
}
