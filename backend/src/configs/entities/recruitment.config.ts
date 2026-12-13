// ═══════════════════════════════════════════════════════════════════════════════
// RECRUITMENT CONFIG — Source of truth for all enum values
// Values MUST match Prisma schema enums exactly
// ═══════════════════════════════════════════════════════════════════════════════

// ── Requisition ──────────────────────────────────────────────────────────────

export const REQUISITION_STATUS = {
  DRAFT: "DRAFT",
  PENDING_APPROVAL: "PENDING_APPROVAL",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  CLOSED: "CLOSED",
  FILLED: "FILLED",
} as const

export const REQUISITION_STATUSES = [
  REQUISITION_STATUS.DRAFT,
  REQUISITION_STATUS.PENDING_APPROVAL,
  REQUISITION_STATUS.APPROVED,
  REQUISITION_STATUS.REJECTED,
  REQUISITION_STATUS.CLOSED,
  REQUISITION_STATUS.FILLED,
] as const

export const REQUISITION_PRIORITY = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  URGENT: "URGENT",
} as const

export const REQUISITION_PRIORITIES = [
  REQUISITION_PRIORITY.LOW,
  REQUISITION_PRIORITY.MEDIUM,
  REQUISITION_PRIORITY.HIGH,
  REQUISITION_PRIORITY.URGENT,
] as const

// ── Posting ───────────────────────────────────────────────────────────────────

export const POSTING_STATUS = {
  DRAFT: "DRAFT",
  OPEN: "OPEN",
  PAUSED: "PAUSED",
  CLOSED: "CLOSED",
  ARCHIVED: "ARCHIVED",
} as const

export const POSTING_STATUSES = [
  POSTING_STATUS.DRAFT,
  POSTING_STATUS.OPEN,
  POSTING_STATUS.PAUSED,
  POSTING_STATUS.CLOSED,
  POSTING_STATUS.ARCHIVED,
] as const

export const RECRUITMENT_CHANNEL = {
  LINKEDIN: "LINKEDIN",
  FACEBOOK: "FACEBOOK",
  GOOGLE_FORM: "GOOGLE_FORM",
  COMPANY_WEBSITE: "COMPANY_WEBSITE",
  AGENCY: "AGENCY",
  REFERRAL: "REFERRAL",
  OTHER: "OTHER",
} as const

export const RECRUITMENT_CHANNELS = Object.values(RECRUITMENT_CHANNEL) as [
  (typeof RECRUITMENT_CHANNEL)[keyof typeof RECRUITMENT_CHANNEL],
  ...(typeof RECRUITMENT_CHANNEL)[keyof typeof RECRUITMENT_CHANNEL][],
]

export const CONNECTOR_STATUS = {
  NOT_CONFIGURED: "NOT_CONFIGURED",
  READY: "READY",
  ERROR: "ERROR",
} as const

export const RECRUITMENT_POSTING_ACTIVITY_TYPE = {
  CREATED: "created",
  UPDATED: "updated",
  PUBLISHED: "published",
  ARCHIVED: "ARCHIVED",
  SYNC_STARTED: "sync_started",
  SYNC_COMPLETED: "sync_completed",
  SYNC_FAILED: "sync_failed",
  STAGE_CREATED: "stage_created",
  STAGE_UPDATED: "stage_updated",
  STAGE_DELETED: "stage_deleted",
  STAGES_REORDERED: "stages_reordered",
  APPLICATION_STAGE_CHANGED: "application_stage_changed",
  CANDIDATE_CREATED: "candidate_created",
  CANDIDATE_PROFILE_UPDATED: "candidate_profile_updated",
  CONNECTOR_RESPONSE_FAILED: "connector_response_failed",
} as const

export const RECRUITMENT_POSTING_ACTIVITY_TYPES = Object.values(
  RECRUITMENT_POSTING_ACTIVITY_TYPE,
) as [
  (typeof RECRUITMENT_POSTING_ACTIVITY_TYPE)[keyof typeof RECRUITMENT_POSTING_ACTIVITY_TYPE],
  ...(typeof RECRUITMENT_POSTING_ACTIVITY_TYPE)[keyof typeof RECRUITMENT_POSTING_ACTIVITY_TYPE][],
]

export const RECRUITMENT_PIPELINE_STAGE_TEMPLATE = [
  { name: "Nộp CV", color: "#3B82F6", position: 0, isDefault: true, isCompleted: false },
  { name: "Phỏng vấn vòng 1", color: "#F59E0B", position: 1, isDefault: false, isCompleted: false },
  { name: "Phỏng vấn vòng 2", color: "#8B5CF6", position: 2, isDefault: false, isCompleted: false },
  { name: "Đang offer", color: "#EC4899", position: 3, isDefault: false, isCompleted: false },
  { name: "Đã nhận", color: "#10B981", position: 4, isDefault: false, isCompleted: true },
  { name: "Đã từ chối", color: "#EF4444", position: 5, isDefault: false, isCompleted: true },
] as const

// ── Recruitment Application ────────────────────────────────────────────────────

export const RECRUITMENT_APPLICATION_STATUS = {
  NEW: "NEW",
  REVIEWING: "REVIEWING",
  SHORTLISTED: "SHORTLISTED",
  INTERVIEWING: "INTERVIEWING",
  FINAL_REVIEW: "FINAL_REVIEW",
  OFFER_SENT: "OFFER_SENT",
  OFFER_ACCEPTED: "OFFER_ACCEPTED",
  OFFER_DECLINED: "OFFER_DECLINED",
  OFFER_RESCINDED: "OFFER_RESCINDED",
  BACKGROUND_CHECK: "BACKGROUND_CHECK",
  PENDING_ONBOARDING: "PENDING_ONBOARDING",
  HIRED: "HIRED",
  REJECTED: "REJECTED",
  CANDIDATE_WITHDREW: "CANDIDATE_WITHDREW",
} as const

export const RECRUITMENT_APPLICATION_STATUSES = [
  RECRUITMENT_APPLICATION_STATUS.NEW,
  RECRUITMENT_APPLICATION_STATUS.REVIEWING,
  RECRUITMENT_APPLICATION_STATUS.SHORTLISTED,
  RECRUITMENT_APPLICATION_STATUS.INTERVIEWING,
  RECRUITMENT_APPLICATION_STATUS.FINAL_REVIEW,
  RECRUITMENT_APPLICATION_STATUS.OFFER_SENT,
  RECRUITMENT_APPLICATION_STATUS.OFFER_ACCEPTED,
  RECRUITMENT_APPLICATION_STATUS.OFFER_DECLINED,
  RECRUITMENT_APPLICATION_STATUS.OFFER_RESCINDED,
  RECRUITMENT_APPLICATION_STATUS.BACKGROUND_CHECK,
  RECRUITMENT_APPLICATION_STATUS.PENDING_ONBOARDING,
  RECRUITMENT_APPLICATION_STATUS.HIRED,
  RECRUITMENT_APPLICATION_STATUS.REJECTED,
  RECRUITMENT_APPLICATION_STATUS.CANDIDATE_WITHDREW,
] as const

// Terminal statuses (no further transitions)
export const TERMINAL_APPLICATION_STATUSES = [
  RECRUITMENT_APPLICATION_STATUS.HIRED,
  RECRUITMENT_APPLICATION_STATUS.REJECTED,
  RECRUITMENT_APPLICATION_STATUS.OFFER_DECLINED,
  RECRUITMENT_APPLICATION_STATUS.OFFER_RESCINDED,
  RECRUITMENT_APPLICATION_STATUS.CANDIDATE_WITHDREW,
] as const

// Applications in these statuses no longer consume the active-application slot.
// The database partial unique index uses the same exact values.
export const INACTIVE_APPLICATION_STATUSES = TERMINAL_APPLICATION_STATUSES

// ── Recruitment Source ─────────────────────────────────────────────────────────

export const RECRUITMENT_SOURCE = {
  WEBSITE: "WEBSITE",
  LINKEDIN: "LINKEDIN",
  REFERRAL: "REFERRAL",
  FACEBOOK: "FACEBOOK",
  RECRUITMENT_AGENCY: "RECRUITMENT_AGENCY",
  GOOGLE_FORM: "GOOGLE_FORM",
  COMPANY_WEBSITE: "COMPANY_WEBSITE",
  AGENCY: "AGENCY",
  OTHER: "OTHER",
} as const

export const RECRUITMENT_SOURCES = [
  RECRUITMENT_SOURCE.WEBSITE,
  RECRUITMENT_SOURCE.LINKEDIN,
  RECRUITMENT_SOURCE.REFERRAL,
  RECRUITMENT_SOURCE.FACEBOOK,
  RECRUITMENT_SOURCE.RECRUITMENT_AGENCY,
  RECRUITMENT_SOURCE.GOOGLE_FORM,
  RECRUITMENT_SOURCE.COMPANY_WEBSITE,
  RECRUITMENT_SOURCE.AGENCY,
  RECRUITMENT_SOURCE.OTHER,
] as const

// ── Interview ──────────────────────────────────────────────────────────────────

export const INTERVIEW_FORMAT = {
  IN_PERSON: "IN_PERSON",
  VIDEO_CALL: "VIDEO_CALL",
  PHONE: "PHONE",
} as const

export const INTERVIEW_FORMATS = [
  INTERVIEW_FORMAT.IN_PERSON,
  INTERVIEW_FORMAT.VIDEO_CALL,
  INTERVIEW_FORMAT.PHONE,
] as const

export const INTERVIEW_ROUND_STATUS = {
  SCHEDULED: "SCHEDULED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  NO_SHOW: "NO_SHOW",
} as const

export const INTERVIEW_ROUND_STATUSES = [
  INTERVIEW_ROUND_STATUS.SCHEDULED,
  INTERVIEW_ROUND_STATUS.COMPLETED,
  INTERVIEW_ROUND_STATUS.CANCELLED,
  INTERVIEW_ROUND_STATUS.NO_SHOW,
] as const

export const INTERVIEW_RESULT = {
  PASS: "PASS",
  FAIL: "FAIL",
  PENDING: "PENDING",
  NO_SHOW: "NO_SHOW",
} as const

export const INTERVIEW_RESULTS = [
  INTERVIEW_RESULT.PASS,
  INTERVIEW_RESULT.FAIL,
  INTERVIEW_RESULT.PENDING,
  INTERVIEW_RESULT.NO_SHOW,
] as const

// ── Background Check ──────────────────────────────────────────────────────────

export const BGC_GROUP = {
  A: "A", // Basic: ID verification, address, education
  B: "B", // Legal: Criminal record, credit check
  C: "C", // Professional: Certification, employment history
  D: "D", // Executive: Full verification + financial
} as const

export const BGC_GROUPS = [BGC_GROUP.A, BGC_GROUP.B, BGC_GROUP.C, BGC_GROUP.D] as const

export const BGC_STATUS = {
  PENDING: "PENDING",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  PASSED: "PASSED",
  FAILED: "FAILED",
} as const

export const BGC_STATUSES = [
  BGC_STATUS.PENDING,
  BGC_STATUS.IN_PROGRESS,
  BGC_STATUS.COMPLETED,
  BGC_STATUS.PASSED,
  BGC_STATUS.FAILED,
] as const

// ── Offer ─────────────────────────────────────────────────────────────────────

export const RECRUITMENT_OFFER_STATUS = {
  DRAFT: "DRAFT",
  SENT: "SENT",
  ACCEPTED: "ACCEPTED",
  DECLINED: "DECLINED",
  RESCINDED: "RESCINDED",
  EXPIRED: "EXPIRED",
} as const

export const RECRUITMENT_OFFER_STATUSES = [
  RECRUITMENT_OFFER_STATUS.DRAFT,
  RECRUITMENT_OFFER_STATUS.SENT,
  RECRUITMENT_OFFER_STATUS.ACCEPTED,
  RECRUITMENT_OFFER_STATUS.DECLINED,
  RECRUITMENT_OFFER_STATUS.RESCINDED,
  RECRUITMENT_OFFER_STATUS.EXPIRED,
] as const

// ── Legacy Exports (for backward compatibility) ────────────────────────────────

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

export const CANDIDATE_STATUSES = [
  "NEW",
  "screening",
  "interview",
  "offer",
  "HIRED",
  "REJECTED",
  "withdrawn",
] as const

export const SOCIAL_PLATFORMS = ["linkedin", "facebook", "twitter", "website", "other"] as const
