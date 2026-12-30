/** Approval workflow states for internal recruitment headcount proposals. */
export const PROPOSAL_STATUS = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  CLOSED: "CLOSED",
} as const

/** Allowed recruitment proposal statuses for schema validation. */
export const PROPOSAL_STATUSES = [
  PROPOSAL_STATUS.PENDING,
  PROPOSAL_STATUS.APPROVED,
  PROPOSAL_STATUS.REJECTED,
  PROPOSAL_STATUS.CLOSED,
] as const

/** Allowed publication lifecycle states for external job postings. */
export const POSTING_STATUSES = ["DRAFT", "OPEN", "CLOSED", "PAUSED"] as const

/** Pipeline stages tracked for recruitment candidates. */
export const CANDIDATE_STATUSES = [
  "NEW",
  "screening",
  "interview",
  "offer",
  "HIRED",
  "REJECTED",
  "withdrawn",
] as const

/** Acquisition channels recorded when sourcing a candidate. */
export const CANDIDATE_SOURCES = [
  "WEBSITE",
  "LINKEDIN",
  "REFERRAL",
  "FACEBOOK",
  "RECRUITMENT_AGENCY",
  "OTHER",
] as const

/** Supported interview delivery formats. */
export const INTERVIEW_FORMATS = ["IN_PERSON", "VIDEO_CALL", "PHONE"] as const

/** Lifecycle states for scheduled candidate interviews. */
export const INTERVIEW_STATUSES = ["SCHEDULED", "COMPLETED", "CANCELLED", "NO_SHOW"] as const

/** Evaluation outcomes recorded after a candidate interview concludes. */
export const INTERVIEW_RESULTS = ["PASS", "FAIL", "PENDING"] as const

/** Supported candidate social profile platform identifiers. */
export const SOCIAL_PLATFORMS = ["linkedin", "facebook", "twitter", "website", "other"] as const
