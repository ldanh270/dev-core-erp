export const PROPOSAL_STATUS = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  CLOSED: "CLOSED",
} as const

export const PROPOSAL_STATUSES = [
  PROPOSAL_STATUS.PENDING,
  PROPOSAL_STATUS.APPROVED,
  PROPOSAL_STATUS.REJECTED,
  PROPOSAL_STATUS.CLOSED,
] as const

export const POSTING_STATUSES = ["DRAFT", "OPEN", "CLOSED", "PAUSED"] as const

export const CANDIDATE_STATUSES = [
  "NEW",
  "screening",
  "interview",
  "offer",
  "HIRED",
  "REJECTED",
  "withdrawn",
] as const

export const CANDIDATE_SOURCES = [
  "WEBSITE",
  "LINKEDIN",
  "REFERRAL",
  "FACEBOOK",
  "RECRUITMENT_AGENCY",
  "OTHER",
] as const

export const INTERVIEW_FORMATS = ["IN_PERSON", "VIDEO_CALL", "PHONE"] as const
export const INTERVIEW_STATUSES = ["SCHEDULED", "COMPLETED", "CANCELLED", "NO_SHOW"] as const
export const INTERVIEW_RESULTS = ["PASS", "FAIL", "PENDING"] as const
export const SOCIAL_PLATFORMS = ["linkedin", "facebook", "twitter", "website", "other"] as const
