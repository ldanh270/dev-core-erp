import { RECRUITMENT_MESSAGES } from "@/config/messages/recruitment.message"
import { i18n } from "@/i18n"
import {
  applicantIntakeApi,
  applicationApi,
  backgroundCheckApi,
  candidateApi,
  interviewApi,
  jobPostingApi,
  oauthAccountApi,
  offerApi,
  requisitionApi,
  scorecardApi,
} from "@/lib/api/recruitment.api"
import { toast } from "@/lib/toast"

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

interface IRecruitmentApiError {
  response?: {
    data?: {
      error?: {
        message?: string
        meta?: Array<{ field?: string; message?: string }>
      }
    }
  }
}

function getRecruitmentErrorMessage(error: IRecruitmentApiError, fallback: string): string {
  const apiError = error.response?.data?.error
  const issue = apiError?.meta?.[0]
  if (issue?.message) return issue.field ? `${issue.field}: ${issue.message}` : issue.message
  return apiError?.message ?? fallback
}

// Requisition Hooks

/**
 * Fetches job postings via TanStack Query, optionally filtered to a single job requisition.
 */
export function useJobPostings(requisitionId?: string) {
  return useQuery({
    queryKey: ["recruitment", "job-postings", requisitionId],
    queryFn: () => jobPostingApi.list(requisitionId),
  })
}

export function useJobPosting(id?: string) {
  return useQuery({
    queryKey: ["recruitment", "job-postings", id],
    queryFn: () => (id ? jobPostingApi.getOne(id) : Promise.reject(new Error("No ID"))),
    enabled: Boolean(id),
  })
}

export function useCreateJobPosting() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: jobPostingApi.create,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "job-postings"] })
      toast.success(RECRUITMENT_MESSAGES.SUCCESS.GOOGLE_FORM_SAVED)
    },
    onError: (error: IRecruitmentApiError) => {
      toast.error(
        getRecruitmentErrorMessage(error, RECRUITMENT_MESSAGES.ERRORS.SAVE_FORM_CONFIG_FAILED),
      )
    },
  })
}

export function usePublishJobPosting() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: jobPostingApi.publish,
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "job-postings"] })
      toast.success(
        variables.mode === "connector"
          ? RECRUITMENT_MESSAGES.SUCCESS.GOOGLE_FORM_PUBLISHED
          : RECRUITMENT_MESSAGES.SUCCESS.POSTING_RECORDED,
      )
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ??
          i18n.t("recruitment:coreDashboard.queries.publishPostingFailed"),
      )
    },
  })
}

export function useArchiveJobPosting() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: jobPostingApi.archive,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "job-postings"] })
      toast.success(i18n.t("recruitment:coreDashboard.queries.archivePostingSuccess"))
    },
    onError: (error: IRecruitmentApiError) =>
      toast.error(
        getRecruitmentErrorMessage(
          error,
          i18n.t("recruitment:coreDashboard.queries.archivePostingFailed"),
        ),
      ),
  })
}

export function useImportApplicants() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: applicantIntakeApi.import,
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "candidates"] })
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "applications"] })
      toast.success(
        i18n.t("recruitment:coreDashboard.queries.importApplicantsSuccess", {
          created: result.applicationsCreated,
          total: result.total,
        }),
      )
    },
  })
}

export function useSyncJobPosting() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: jobPostingApi.sync,
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "job-postings"] })
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "candidates"] })
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "applications"] })
      toast.success(
        i18n.t("recruitment:coreDashboard.queries.syncPostingSuccess", {
          created: result.applicationsCreated,
          total: result.total,
        }),
      )
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ??
          i18n.t("recruitment:coreDashboard.queries.syncPostingFailed"),
      )
    },
  })
}

export function useRequisitions(query?: {
  status?: string
  department?: string
  priority?: string
  search?: string
  page?: number
  pageSize?: number
}) {
  return useQuery({
    queryKey: ["recruitment", "requisitions", query],
    queryFn: () => requisitionApi.list(query),
    placeholderData: keepPreviousData,
  })
}

export function useRequisitionApprovers() {
  return useQuery({
    queryKey: ["recruitment", "requisition-approvers"],
    queryFn: requisitionApi.getApprovers,
  })
}

export function useRequisition(id: string) {
  return useQuery({
    queryKey: ["recruitment", "requisitions", id],
    queryFn: () => requisitionApi.getOne(id),
    enabled: !!id,
  })
}

export function useRequisitionStats() {
  return useQuery({
    queryKey: ["recruitment", "requisitions", "stats"],
    queryFn: () => requisitionApi.getStats(),
  })
}

export function useCreateRequisition() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: requisitionApi.create,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "requisitions"] })
      toast.success(i18n.t("recruitment:coreDashboard.queries.createRequisitionSuccess"))
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ??
          i18n.t("recruitment:coreDashboard.queries.createRequisitionFailed"),
      )
    },
  })
}

export function useUpdateRequisition() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof requisitionApi.update>[1] }) =>
      requisitionApi.update(id, data),
    onSuccess: (_, { id }) => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "requisitions"] })
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "requisitions", id] })
      toast.success(i18n.t("recruitment:coreDashboard.queries.updateRequisitionSuccess"))
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ??
          i18n.t("recruitment:coreDashboard.queries.updateRequisitionFailed"),
      )
    },
  })
}

export function useSubmitRequisitionForApproval() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: requisitionApi.submitForApproval,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "requisitions"] })
      toast.success(i18n.t("recruitment:coreDashboard.queries.submitRequisitionSuccess"))
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ??
          i18n.t("recruitment:coreDashboard.queries.submitRequisitionFailed"),
      )
    },
  })
}

export function useApproveRequisition() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { approved: boolean; comment?: string } }) =>
      requisitionApi.approve(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "requisitions"] })
      toast.success(i18n.t("recruitment:coreDashboard.queries.approveRequisitionSuccess"))
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ??
          i18n.t("recruitment:coreDashboard.queries.approveRequisitionFailed"),
      )
    },
  })
}

export function useCloseRequisition() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: requisitionApi.close,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "requisitions"] })
      toast.success(i18n.t("recruitment:coreDashboard.queries.closeRequisitionSuccess"))
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ??
          i18n.t("recruitment:coreDashboard.queries.closeRequisitionFailed"),
      )
    },
  })
}

// Candidate Hooks

export function useCandidates(query?: {
  status?: string
  source?: string
  search?: string
  keyword?: string
  page?: number
  pageSize?: number
}) {
  return useQuery({
    queryKey: ["recruitment", "candidates", query],
    queryFn: () => candidateApi.list(query),
    placeholderData: keepPreviousData,
  })
}

export function useCandidate(id: string) {
  return useQuery({
    queryKey: ["recruitment", "candidates", id],
    queryFn: () => candidateApi.getOne(id),
    enabled: !!id,
  })
}

export function useCreateCandidate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: candidateApi.create,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "candidates"] })
      toast.success(i18n.t("recruitment:coreDashboard.queries.createCandidateSuccess"))
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ??
          i18n.t("recruitment:coreDashboard.queries.createCandidateFailed"),
      )
    },
  })
}

export function useUpdateCandidate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof candidateApi.update>[1] }) =>
      candidateApi.update(id, data),
    onSuccess: (_, { id }) => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "candidates"] })
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "candidates", id] })
      toast.success(i18n.t("recruitment:coreDashboard.queries.updateCandidateSuccess"))
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ??
          i18n.t("recruitment:coreDashboard.queries.updateCandidateFailed"),
      )
    },
  })
}

// Application Hooks

export function useApplications(query?: {
  requisitionId?: string
  postingId?: string
  status?: string
  assignedToId?: string
  page?: number
  pageSize?: number
}) {
  return useQuery({
    queryKey: ["recruitment", "applications", query],
    queryFn: () => applicationApi.list(query),
  })
}

export function useApplication(id: string) {
  return useQuery({
    queryKey: ["recruitment", "applications", id],
    queryFn: () => applicationApi.getOne(id),
    enabled: !!id,
  })
}

export function useApplicationStats() {
  return useQuery({
    queryKey: ["recruitment", "applications", "stats"],
    queryFn: () => applicationApi.getStats(),
  })
}

export function useCreateApplication() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: applicationApi.create,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "applications"] })
      toast.success(i18n.t("recruitment:coreDashboard.queries.createApplicationSuccess"))
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ??
          i18n.t("recruitment:coreDashboard.queries.createApplicationFailed"),
      )
    },
  })
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: Parameters<typeof applicationApi.updateStatus>[1]
    }) => applicationApi.updateStatus(id, data),
    onSuccess: (_, { id }) => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "applications"] })
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "applications", id] })
      toast.success(i18n.t("recruitment:coreDashboard.queries.updateApplicationStatusSuccess"))
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ??
          i18n.t("recruitment:coreDashboard.queries.updateApplicationStatusFailed"),
      )
    },
  })
}

// Kanban Hooks

export function useKanban(query?: {
  requisitionId?: string
  postingId?: string
  assignedToId?: string
  page?: number
  pageSize?: number
}) {
  return useQuery({
    queryKey: ["recruitment", "kanban", query],
    queryFn: () => applicationApi.listKanban(query),
  })
}

export function useMoveKanban() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: applicationApi.moveKanban,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "kanban"] })
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "applications"] })
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ?? RECRUITMENT_MESSAGES.ERRORS.MOVE_APPLICATION_FAILED,
      )
    },
  })
}

// Interview Hooks

export function useInterviews(applicationId: string) {
  return useQuery({
    queryKey: ["recruitment", "interviews", applicationId],
    queryFn: () => interviewApi.listByApplication(applicationId),
    enabled: !!applicationId,
  })
}

export function useInterview(id: string) {
  return useQuery({
    queryKey: ["recruitment", "interviews", "detail", id],
    queryFn: () => interviewApi.getOne(id),
    enabled: !!id,
  })
}

export function useUpcomingInterviews(days = 7) {
  return useQuery({
    queryKey: ["recruitment", "interviews", "upcoming", days],
    queryFn: () => interviewApi.getUpcoming(days),
  })
}

export function useCreateInterview() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: interviewApi.create,
    onSuccess: (_, data) => {
      void queryClient.invalidateQueries({
        queryKey: ["recruitment", "interviews", data.applicationId],
      })
      toast.success(i18n.t("recruitment:coreDashboard.queries.createInterviewSuccess"))
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ?? RECRUITMENT_MESSAGES.ERRORS.CREATE_INTERVIEW_FAILED,
      )
    },
  })
}

export function useUpdateInterview() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof interviewApi.update>[1] }) =>
      interviewApi.update(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "interviews"] })
      toast.success(i18n.t("recruitment:coreDashboard.queries.updateInterviewSuccess"))
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ?? RECRUITMENT_MESSAGES.ERRORS.UPDATE_INTERVIEW_FAILED,
      )
    },
  })
}

export function useCompleteInterview() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { result?: string; feedback?: string } }) =>
      interviewApi.complete(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "interviews"] })
      toast.success(RECRUITMENT_MESSAGES.SUCCESS.INTERVIEW_COMPLETED)
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ??
          RECRUITMENT_MESSAGES.ERRORS.COMPLETE_INTERVIEW_FAILED,
      )
    },
  })
}

// Scorecard Hooks

export function useScorecards(interviewId: string) {
  return useQuery({
    queryKey: ["recruitment", "scorecards", interviewId],
    queryFn: () => scorecardApi.listByInterview(interviewId),
    enabled: !!interviewId,
  })
}

export function useCreateScorecard() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: scorecardApi.create,
    onSuccess: (_, data) => {
      void queryClient.invalidateQueries({
        queryKey: ["recruitment", "scorecards", data.interviewId],
      })
      toast.success(RECRUITMENT_MESSAGES.SUCCESS.FEEDBACK_CREATED)
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ?? RECRUITMENT_MESSAGES.ERRORS.CREATE_FEEDBACK_FAILED,
      )
    },
  })
}

export function useUpdateScorecard() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof scorecardApi.update>[1] }) =>
      scorecardApi.update(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "scorecards"] })
      toast.success(RECRUITMENT_MESSAGES.SUCCESS.FEEDBACK_UPDATED)
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ?? RECRUITMENT_MESSAGES.ERRORS.UPDATE_FEEDBACK_FAILED,
      )
    },
  })
}

// Offer Hooks

export function useOffers(query?: {
  status?: string
  search?: string
  page?: number
  pageSize?: number
}) {
  return useQuery({
    queryKey: ["recruitment", "offers", query],
    queryFn: () => offerApi.list(query),
    placeholderData: keepPreviousData,
  })
}

export function useOffer(id: string) {
  return useQuery({
    queryKey: ["recruitment", "offers", id],
    queryFn: () => offerApi.getOne(id),
    enabled: !!id,
  })
}

export function useOfferStats() {
  return useQuery({
    queryKey: ["recruitment", "offers", "stats"],
    queryFn: () => offerApi.getStats(),
  })
}

export function useCreateOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: offerApi.create,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "offers"] })
      toast.success(RECRUITMENT_MESSAGES.SUCCESS.OFFER_CREATED)
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ?? RECRUITMENT_MESSAGES.ERRORS.CREATE_OFFER_FAILED,
      )
    },
  })
}

export function useSendOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: offerApi.send,
    onSuccess: (_, id) => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "offers"] })
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "offers", id] })
      toast.success(RECRUITMENT_MESSAGES.SUCCESS.OFFER_SENT)
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ?? RECRUITMENT_MESSAGES.ERRORS.SEND_OFFER_FAILED,
      )
    },
  })
}

export function useRespondToOffer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: offerApi.respond,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "offers"] })
      toast.success(RECRUITMENT_MESSAGES.SUCCESS.OFFER_RESPONDED)
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ?? RECRUITMENT_MESSAGES.ERRORS.RESPOND_OFFER_FAILED,
      )
    },
  })
}

// Background Check Hooks

export function useBackgroundChecks(query?: {
  status?: string
  search?: string
  page?: number
  pageSize?: number
}) {
  return useQuery({
    queryKey: ["recruitment", "background-checks", query],
    queryFn: () => backgroundCheckApi.list(query),
    placeholderData: keepPreviousData,
  })
}

export function useBackgroundCheck(id: string) {
  return useQuery({
    queryKey: ["recruitment", "background-checks", id],
    queryFn: () => backgroundCheckApi.getOne(id),
    enabled: !!id,
  })
}

export function useBackgroundCheckByOffer(offerId: string) {
  return useQuery({
    queryKey: ["recruitment", "background-checks", "offer", offerId],
    queryFn: () => backgroundCheckApi.getByOffer(offerId),
    enabled: !!offerId,
  })
}

export function useBackgroundCheckStats() {
  return useQuery({
    queryKey: ["recruitment", "background-checks", "stats"],
    queryFn: () => backgroundCheckApi.getStats(),
  })
}

export function useCreateBackgroundCheck() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: backgroundCheckApi.create,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "background-checks"] })
      toast.success(RECRUITMENT_MESSAGES.SUCCESS.BG_CHECK_CREATED)
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ?? RECRUITMENT_MESSAGES.ERRORS.CREATE_BG_CHECK_FAILED,
      )
    },
  })
}

export function useStartBackgroundCheck() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: backgroundCheckApi.start,
    onSuccess: (_, id) => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "background-checks"] })
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "background-checks", id] })
      toast.success(RECRUITMENT_MESSAGES.SUCCESS.BG_CHECK_STARTED)
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ?? RECRUITMENT_MESSAGES.ERRORS.START_BG_CHECK_FAILED,
      )
    },
  })
}

export function useCompleteBackgroundCheck() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { passed: boolean; failReason?: string } }) =>
      backgroundCheckApi.complete(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "background-checks"] })
      toast.success(RECRUITMENT_MESSAGES.SUCCESS.BG_CHECK_COMPLETED)
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ??
          RECRUITMENT_MESSAGES.ERRORS.COMPLETE_BG_CHECK_FAILED,
      )
    },
  })
}

// OAuth Account Hooks

export function useOAuthAccounts() {
  return useQuery({
    queryKey: ["recruitment", "oauth-accounts"],
    queryFn: oauthAccountApi.list,
  })
}

export function useUpsertOAuthAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: oauthAccountApi.upsert,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "oauth-accounts"] })
      toast.success(RECRUITMENT_MESSAGES.SUCCESS.OAUTH_CONFIG_SAVED)
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ??
          RECRUITMENT_MESSAGES.ERRORS.SAVE_OAUTH_CONFIG_FAILED,
      )
    },
  })
}

export function useDeleteOAuthAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: oauthAccountApi.delete,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recruitment", "oauth-accounts"] })
      toast.success(RECRUITMENT_MESSAGES.SUCCESS.OAUTH_CONFIG_DELETED)
    },
    onError: (error: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(
        error.response?.data?.error?.message ??
          RECRUITMENT_MESSAGES.ERRORS.DELETE_OAUTH_CONFIG_FAILED,
      )
    },
  })
}
