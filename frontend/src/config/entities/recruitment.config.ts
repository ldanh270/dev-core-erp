// RECRUITMENT CONFIG — Source of truth for all enum values (frontend)
// Values MUST match Prisma schema enums exactly
import { i18n } from "@/i18n"

// Requisition

/** Recruitment domain status enums and pipeline metadata mirrored from backend constants. */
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

// Posting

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

/** Supported job posting distribution channels across recruitment workflows. */
export const POSTING_CHANNEL = {
  LINKEDIN: "LINKEDIN",
  FACEBOOK: "FACEBOOK",
  GOOGLE_FORM: "GOOGLE_FORM",
  COMPANY_WEBSITE: "COMPANY_WEBSITE",
  AGENCY: "AGENCY",
  REFERRAL: "REFERRAL",
  OTHER: "OTHER",
} as const

/** External recruitment connector readiness states for a published posting. */
export const POSTING_CONNECTOR_STATUS = {
  READY: "READY",
  ERROR: "ERROR",
  NOT_CONFIGURED: "NOT_CONFIGURED",
} as const

export const POSTING_CHANNELS = [
  {
    value: POSTING_CHANNEL.LINKEDIN,
    get label(): string {
      return i18n.t("recruitment:coreDashboard.config.postingChannels.linkedin")
    },
  },
  {
    value: POSTING_CHANNEL.FACEBOOK,
    get label(): string {
      return i18n.t("recruitment:coreDashboard.config.postingChannels.facebook")
    },
  },
  {
    value: POSTING_CHANNEL.GOOGLE_FORM,
    get label(): string {
      return i18n.t("recruitment:coreDashboard.config.postingChannels.googleForm")
    },
  },
  {
    value: POSTING_CHANNEL.COMPANY_WEBSITE,
    get label(): string {
      return i18n.t("recruitment:coreDashboard.config.postingChannels.companyWebsite")
    },
  },
  {
    value: POSTING_CHANNEL.AGENCY,
    get label(): string {
      return i18n.t("recruitment:coreDashboard.config.postingChannels.agency")
    },
  },
  {
    value: POSTING_CHANNEL.REFERRAL,
    get label(): string {
      return i18n.t("recruitment:coreDashboard.config.postingChannels.referral")
    },
  },
  {
    value: POSTING_CHANNEL.OTHER,
    get label(): string {
      return i18n.t("recruitment:coreDashboard.config.postingChannels.other")
    },
  },
] as const

export const RECRUITMENT_FORM_FIELD_TYPES = [
  {
    value: "SHORT_TEXT",
    get label(): string {
      return i18n.t("recruitment:coreDashboard.config.formFieldTypes.shortText")
    },
  },
  {
    value: "PARAGRAPH",
    get label(): string {
      return i18n.t("recruitment:coreDashboard.config.formFieldTypes.paragraph")
    },
  },
] as const

// Recruitment Application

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

// Kanban columns (non-terminal statuses)
export const KANBAN_STATUSES = [
  RECRUITMENT_APPLICATION_STATUS.NEW,
  RECRUITMENT_APPLICATION_STATUS.REVIEWING,
  RECRUITMENT_APPLICATION_STATUS.SHORTLISTED,
  RECRUITMENT_APPLICATION_STATUS.INTERVIEWING,
  RECRUITMENT_APPLICATION_STATUS.FINAL_REVIEW,
  RECRUITMENT_APPLICATION_STATUS.OFFER_SENT,
  RECRUITMENT_APPLICATION_STATUS.OFFER_ACCEPTED,
] as const

// Terminal statuses (no further transitions)
export const TERMINAL_APPLICATION_STATUSES = [
  RECRUITMENT_APPLICATION_STATUS.HIRED,
  RECRUITMENT_APPLICATION_STATUS.REJECTED,
  RECRUITMENT_APPLICATION_STATUS.OFFER_DECLINED,
  RECRUITMENT_APPLICATION_STATUS.OFFER_RESCINDED,
  RECRUITMENT_APPLICATION_STATUS.CANDIDATE_WITHDREW,
] as const

// Recruitment Source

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

// Interview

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

// Background Check

export const BGC_GROUP = {
  A: "A",
  B: "B",
  C: "C",
  D: "D",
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

// Offer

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

// Offer Response

export const OFFER_RESPONSE = {
  ACCEPT: "accept",
  DECLINE: "decline",
  NEGOTIATE: "negotiate",
} as const

export const OFFER_RESPONSES = [
  OFFER_RESPONSE.ACCEPT,
  OFFER_RESPONSE.DECLINE,
  OFFER_RESPONSE.NEGOTIATE,
] as const

export const CURRENCY = {
  VND: "VND",
  USD: "USD",
  EUR: "EUR",
} as const

// Labels (reactive getters backed by i18next)

export const REQUISITION_STATUS_LABELS: Record<string, string> = {
  get [REQUISITION_STATUS.DRAFT](): string {
    return i18n.t("recruitment:coreDashboard.config.requisitionStatus.draft")
  },
  get [REQUISITION_STATUS.PENDING_APPROVAL](): string {
    return i18n.t("recruitment:coreDashboard.config.requisitionStatus.pendingApproval")
  },
  get [REQUISITION_STATUS.APPROVED](): string {
    return i18n.t("recruitment:coreDashboard.config.requisitionStatus.approved")
  },
  get [REQUISITION_STATUS.REJECTED](): string {
    return i18n.t("recruitment:coreDashboard.config.requisitionStatus.rejected")
  },
  get [REQUISITION_STATUS.CLOSED](): string {
    return i18n.t("recruitment:coreDashboard.config.requisitionStatus.closed")
  },
  get [REQUISITION_STATUS.FILLED](): string {
    return i18n.t("recruitment:coreDashboard.config.requisitionStatus.filled")
  },
}

export type StatusPillVariant = "success" | "warning" | "danger" | "info" | "neutral"

export const REQUISITION_STATUS_VARIANTS: Record<string, StatusPillVariant> = {
  [REQUISITION_STATUS.DRAFT]: "neutral",
  [REQUISITION_STATUS.PENDING_APPROVAL]: "warning",
  [REQUISITION_STATUS.APPROVED]: "success",
  [REQUISITION_STATUS.REJECTED]: "danger",
  [REQUISITION_STATUS.CLOSED]: "neutral",
  [REQUISITION_STATUS.FILLED]: "info",
}

export const REQUISITION_PRIORITY_LABELS: Record<string, string> = {
  get [REQUISITION_PRIORITY.LOW](): string {
    return i18n.t("recruitment:coreDashboard.config.requisitionPriority.low")
  },
  get [REQUISITION_PRIORITY.MEDIUM](): string {
    return i18n.t("recruitment:coreDashboard.config.requisitionPriority.medium")
  },
  get [REQUISITION_PRIORITY.HIGH](): string {
    return i18n.t("recruitment:coreDashboard.config.requisitionPriority.high")
  },
  get [REQUISITION_PRIORITY.URGENT](): string {
    return i18n.t("recruitment:coreDashboard.config.requisitionPriority.urgent")
  },
}

export const POSTING_STATUS_LABELS: Record<string, string> = {
  get [POSTING_STATUS.DRAFT](): string {
    return i18n.t("recruitment:coreDashboard.config.postingStatus.draft")
  },
  get [POSTING_STATUS.OPEN](): string {
    return i18n.t("recruitment:coreDashboard.config.postingStatus.open")
  },
  get [POSTING_STATUS.PAUSED](): string {
    return i18n.t("recruitment:coreDashboard.config.postingStatus.paused")
  },
  get [POSTING_STATUS.CLOSED](): string {
    return i18n.t("recruitment:coreDashboard.config.postingStatus.closed")
  },
  get [POSTING_STATUS.ARCHIVED](): string {
    return i18n.t("recruitment:coreDashboard.config.postingStatus.archived")
  },
}

export const APPLICATION_STATUS_LABELS: Record<string, string> = {
  get [RECRUITMENT_APPLICATION_STATUS.NEW](): string {
    return i18n.t("recruitment:coreDashboard.config.applicationStatus.new")
  },
  get [RECRUITMENT_APPLICATION_STATUS.REVIEWING](): string {
    return i18n.t("recruitment:coreDashboard.config.applicationStatus.reviewing")
  },
  get [RECRUITMENT_APPLICATION_STATUS.SHORTLISTED](): string {
    return i18n.t("recruitment:coreDashboard.config.applicationStatus.shortlisted")
  },
  get [RECRUITMENT_APPLICATION_STATUS.INTERVIEWING](): string {
    return i18n.t("recruitment:coreDashboard.config.applicationStatus.interviewing")
  },
  get [RECRUITMENT_APPLICATION_STATUS.FINAL_REVIEW](): string {
    return i18n.t("recruitment:coreDashboard.config.applicationStatus.finalReview")
  },
  get [RECRUITMENT_APPLICATION_STATUS.OFFER_SENT](): string {
    return i18n.t("recruitment:coreDashboard.config.applicationStatus.offerSent")
  },
  get [RECRUITMENT_APPLICATION_STATUS.OFFER_ACCEPTED](): string {
    return i18n.t("recruitment:coreDashboard.config.applicationStatus.offerAccepted")
  },
  get [RECRUITMENT_APPLICATION_STATUS.OFFER_DECLINED](): string {
    return i18n.t("recruitment:coreDashboard.config.applicationStatus.offerDeclined")
  },
  get [RECRUITMENT_APPLICATION_STATUS.OFFER_RESCINDED](): string {
    return i18n.t("recruitment:coreDashboard.config.applicationStatus.offerRescinded")
  },
  get [RECRUITMENT_APPLICATION_STATUS.BACKGROUND_CHECK](): string {
    return i18n.t("recruitment:coreDashboard.config.applicationStatus.backgroundCheck")
  },
  get [RECRUITMENT_APPLICATION_STATUS.PENDING_ONBOARDING](): string {
    return i18n.t("recruitment:coreDashboard.config.applicationStatus.pendingOnboarding")
  },
  get [RECRUITMENT_APPLICATION_STATUS.HIRED](): string {
    return i18n.t("recruitment:coreDashboard.config.applicationStatus.hired")
  },
  get [RECRUITMENT_APPLICATION_STATUS.REJECTED](): string {
    return i18n.t("recruitment:coreDashboard.config.applicationStatus.rejected")
  },
  get [RECRUITMENT_APPLICATION_STATUS.CANDIDATE_WITHDREW](): string {
    return i18n.t("recruitment:coreDashboard.config.applicationStatus.candidateWithdrew")
  },
}

export const APPLICATION_STATUS_VARIANTS: Record<
  string,
  "default" | "primary" | "success" | "warning" | "danger" | "info"
> = {
  [RECRUITMENT_APPLICATION_STATUS.NEW]: "info",
  [RECRUITMENT_APPLICATION_STATUS.REVIEWING]: "primary",
  [RECRUITMENT_APPLICATION_STATUS.SHORTLISTED]: "primary",
  [RECRUITMENT_APPLICATION_STATUS.INTERVIEWING]: "warning",
  [RECRUITMENT_APPLICATION_STATUS.FINAL_REVIEW]: "warning",
  [RECRUITMENT_APPLICATION_STATUS.OFFER_SENT]: "primary",
  [RECRUITMENT_APPLICATION_STATUS.OFFER_ACCEPTED]: "success",
  [RECRUITMENT_APPLICATION_STATUS.OFFER_DECLINED]: "danger",
  [RECRUITMENT_APPLICATION_STATUS.OFFER_RESCINDED]: "danger",
  [RECRUITMENT_APPLICATION_STATUS.BACKGROUND_CHECK]: "warning",
  [RECRUITMENT_APPLICATION_STATUS.PENDING_ONBOARDING]: "success",
  [RECRUITMENT_APPLICATION_STATUS.HIRED]: "success",
  [RECRUITMENT_APPLICATION_STATUS.REJECTED]: "danger",
  [RECRUITMENT_APPLICATION_STATUS.CANDIDATE_WITHDREW]: "default",
}

export const RECRUITMENT_SOURCE_LABELS: Record<string, string> = {
  get [RECRUITMENT_SOURCE.WEBSITE](): string {
    return i18n.t("recruitment:coreDashboard.config.recruitmentSource.website")
  },
  get [RECRUITMENT_SOURCE.LINKEDIN](): string {
    return i18n.t("recruitment:coreDashboard.config.recruitmentSource.linkedin")
  },
  get [RECRUITMENT_SOURCE.REFERRAL](): string {
    return i18n.t("recruitment:coreDashboard.config.recruitmentSource.referral")
  },
  get [RECRUITMENT_SOURCE.FACEBOOK](): string {
    return i18n.t("recruitment:coreDashboard.config.recruitmentSource.facebook")
  },
  get [RECRUITMENT_SOURCE.RECRUITMENT_AGENCY](): string {
    return i18n.t("recruitment:coreDashboard.config.recruitmentSource.recruitmentAgency")
  },
  get [RECRUITMENT_SOURCE.GOOGLE_FORM](): string {
    return i18n.t("recruitment:coreDashboard.config.recruitmentSource.googleForm")
  },
  get [RECRUITMENT_SOURCE.COMPANY_WEBSITE](): string {
    return i18n.t("recruitment:coreDashboard.config.recruitmentSource.companyWebsite")
  },
  get [RECRUITMENT_SOURCE.AGENCY](): string {
    return i18n.t("recruitment:coreDashboard.config.recruitmentSource.agency")
  },
  get [RECRUITMENT_SOURCE.OTHER](): string {
    return i18n.t("recruitment:coreDashboard.config.recruitmentSource.other")
  },
}

export const BGC_GROUP_LABELS: Record<string, string> = {
  get [BGC_GROUP.A](): string {
    return i18n.t("recruitment:coreDashboard.config.bgcGroup.a")
  },
  get [BGC_GROUP.B](): string {
    return i18n.t("recruitment:coreDashboard.config.bgcGroup.b")
  },
  get [BGC_GROUP.C](): string {
    return i18n.t("recruitment:coreDashboard.config.bgcGroup.c")
  },
  get [BGC_GROUP.D](): string {
    return i18n.t("recruitment:coreDashboard.config.bgcGroup.d")
  },
}

export const INTERVIEW_FORMAT_LABELS: Record<string, string> = {
  get [INTERVIEW_FORMAT.IN_PERSON](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewFormat.inPerson")
  },
  get [INTERVIEW_FORMAT.VIDEO_CALL](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewFormat.videoCall")
  },
  get [INTERVIEW_FORMAT.PHONE](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewFormat.phone")
  },
}

export const INTERVIEW_TYPE = {
  SCREENING: "SCREENING",
  TECHNICAL: "TECHNICAL",
  HR: "HR",
  CULTURAL_FIT: "CULTURAL_FIT",
  FINAL: "FINAL",
  OTHER: "OTHER",
} as const

export const INTERVIEW_TYPE_LABELS: Record<string, string> = {
  get [INTERVIEW_TYPE.SCREENING](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewType.screening")
  },
  get [INTERVIEW_TYPE.TECHNICAL](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewType.technical")
  },
  get [INTERVIEW_TYPE.HR](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewType.hr")
  },
  get [INTERVIEW_TYPE.CULTURAL_FIT](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewType.culturalFit")
  },
  get [INTERVIEW_TYPE.FINAL](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewType.final")
  },
  get [INTERVIEW_TYPE.OTHER](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewType.other")
  },
}

export const INTERVIEW_ROUND_STATUS_LABELS: Record<string, string> = {
  get [INTERVIEW_ROUND_STATUS.SCHEDULED](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewRoundStatus.scheduled")
  },
  get [INTERVIEW_ROUND_STATUS.COMPLETED](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewRoundStatus.completed")
  },
  get [INTERVIEW_ROUND_STATUS.CANCELLED](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewRoundStatus.cancelled")
  },
  get [INTERVIEW_ROUND_STATUS.NO_SHOW](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewRoundStatus.noShow")
  },
}

export const INTERVIEW_RESULT_LABELS: Record<string, string> = {
  get [INTERVIEW_RESULT.PASS](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewResult.pass")
  },
  get [INTERVIEW_RESULT.FAIL](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewResult.fail")
  },
  get [INTERVIEW_RESULT.PENDING](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewResult.pending")
  },
  get [INTERVIEW_RESULT.NO_SHOW](): string {
    return i18n.t("recruitment:coreDashboard.config.interviewResult.noShow")
  },
}

export const INTERVIEW_RESULT_VARIANTS: Record<string, StatusPillVariant> = {
  [INTERVIEW_RESULT.PASS]: "success",
  [INTERVIEW_RESULT.FAIL]: "danger",
  [INTERVIEW_RESULT.PENDING]: "warning",
  [INTERVIEW_RESULT.NO_SHOW]: "neutral",
}

export const BGC_STATUS_LABELS: Record<string, string> = {
  get [BGC_STATUS.PENDING](): string {
    return i18n.t("recruitment:coreDashboard.config.bgcStatus.pending")
  },
  get [BGC_STATUS.IN_PROGRESS](): string {
    return i18n.t("recruitment:coreDashboard.config.bgcStatus.inProgress")
  },
  get [BGC_STATUS.COMPLETED](): string {
    return i18n.t("recruitment:coreDashboard.config.bgcStatus.completed")
  },
  get [BGC_STATUS.PASSED](): string {
    return i18n.t("recruitment:coreDashboard.config.bgcStatus.passed")
  },
  get [BGC_STATUS.FAILED](): string {
    return i18n.t("recruitment:coreDashboard.config.bgcStatus.failed")
  },
}

export const BGC_STATUS_VARIANTS: Record<string, StatusPillVariant> = {
  [BGC_STATUS.PENDING]: "warning",
  [BGC_STATUS.IN_PROGRESS]: "info",
  [BGC_STATUS.COMPLETED]: "info",
  [BGC_STATUS.PASSED]: "success",
  [BGC_STATUS.FAILED]: "danger",
}

export const OFFER_STATUS_LABELS: Record<string, string> = {
  get [RECRUITMENT_OFFER_STATUS.DRAFT](): string {
    return i18n.t("recruitment:coreDashboard.config.offerStatus.draft")
  },
  get [RECRUITMENT_OFFER_STATUS.SENT](): string {
    return i18n.t("recruitment:coreDashboard.config.offerStatus.sent")
  },
  get [RECRUITMENT_OFFER_STATUS.ACCEPTED](): string {
    return i18n.t("recruitment:coreDashboard.config.offerStatus.accepted")
  },
  get [RECRUITMENT_OFFER_STATUS.DECLINED](): string {
    return i18n.t("recruitment:coreDashboard.config.offerStatus.declined")
  },
  get [RECRUITMENT_OFFER_STATUS.RESCINDED](): string {
    return i18n.t("recruitment:coreDashboard.config.offerStatus.rescinded")
  },
  get [RECRUITMENT_OFFER_STATUS.EXPIRED](): string {
    return i18n.t("recruitment:coreDashboard.config.offerStatus.expired")
  },
}

export const OFFER_STATUS_VARIANTS: Record<string, StatusPillVariant> = {
  [RECRUITMENT_OFFER_STATUS.DRAFT]: "neutral",
  [RECRUITMENT_OFFER_STATUS.SENT]: "info",
  [RECRUITMENT_OFFER_STATUS.ACCEPTED]: "success",
  [RECRUITMENT_OFFER_STATUS.DECLINED]: "danger",
  [RECRUITMENT_OFFER_STATUS.RESCINDED]: "danger",
  [RECRUITMENT_OFFER_STATUS.EXPIRED]: "warning",
}

export const OFFER_RESPONSE_LABELS: Record<string, string> = {
  get [OFFER_RESPONSE.ACCEPT](): string {
    return i18n.t("recruitment:coreDashboard.config.offerResponse.accept")
  },
  get [OFFER_RESPONSE.DECLINE](): string {
    return i18n.t("recruitment:coreDashboard.config.offerResponse.decline")
  },
  get [OFFER_RESPONSE.NEGOTIATE](): string {
    return i18n.t("recruitment:coreDashboard.config.offerResponse.negotiate")
  },
}

export const OFFER_RESPONSE_VARIANTS: Record<string, StatusPillVariant> = {
  [OFFER_RESPONSE.ACCEPT]: "success",
  [OFFER_RESPONSE.DECLINE]: "danger",
  [OFFER_RESPONSE.NEGOTIATE]: "warning",
}

export const APPLICANT_IMPORT_MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
export const APPLICANT_IMPORT_MAX_FILE_SIZE_LABEL = "5 MB"
export const APPLICANT_IMPORT_ALLOWED_FILE_PATTERN = /\.(csv|xlsx|xls)$/i

// Kanban Columns

export interface IKanbanColumn {
  id: string
  title: string
  color: string
}

export const KANBAN_COLUMNS: IKanbanColumn[] = [
  {
    id: RECRUITMENT_APPLICATION_STATUS.NEW,
    get title(): string {
      return i18n.t("recruitment:coreDashboard.config.kanbanColumns.new")
    },
    color: "blue",
  },
  {
    id: RECRUITMENT_APPLICATION_STATUS.REVIEWING,
    get title(): string {
      return i18n.t("recruitment:coreDashboard.config.kanbanColumns.reviewing")
    },
    color: "indigo",
  },
  {
    id: RECRUITMENT_APPLICATION_STATUS.SHORTLISTED,
    get title(): string {
      return i18n.t("recruitment:coreDashboard.config.kanbanColumns.shortlisted")
    },
    color: "purple",
  },
  {
    id: RECRUITMENT_APPLICATION_STATUS.INTERVIEWING,
    get title(): string {
      return i18n.t("recruitment:coreDashboard.config.kanbanColumns.interviewing")
    },
    color: "amber",
  },
  {
    id: RECRUITMENT_APPLICATION_STATUS.FINAL_REVIEW,
    get title(): string {
      return i18n.t("recruitment:coreDashboard.config.kanbanColumns.finalReview")
    },
    color: "orange",
  },
  {
    id: RECRUITMENT_APPLICATION_STATUS.OFFER_SENT,
    get title(): string {
      return i18n.t("recruitment:coreDashboard.config.kanbanColumns.offerSent")
    },
    color: "teal",
  },
  {
    id: RECRUITMENT_APPLICATION_STATUS.OFFER_ACCEPTED,
    get title(): string {
      return i18n.t("recruitment:coreDashboard.config.kanbanColumns.offerAccepted")
    },
    color: "green",
  },
]

// Safe reactive lookup helpers (avoid dynamic bracket object indexing)

/** Resolves the localized display label for a requisition status enum value via i18n. */
export function getRequisitionStatusLabel(status: string): string {
  switch (status) {
    case REQUISITION_STATUS.DRAFT:
      return REQUISITION_STATUS_LABELS[REQUISITION_STATUS.DRAFT]
    case REQUISITION_STATUS.PENDING_APPROVAL:
      return REQUISITION_STATUS_LABELS[REQUISITION_STATUS.PENDING_APPROVAL]
    case REQUISITION_STATUS.APPROVED:
      return REQUISITION_STATUS_LABELS[REQUISITION_STATUS.APPROVED]
    case REQUISITION_STATUS.REJECTED:
      return REQUISITION_STATUS_LABELS[REQUISITION_STATUS.REJECTED]
    case REQUISITION_STATUS.CLOSED:
      return REQUISITION_STATUS_LABELS[REQUISITION_STATUS.CLOSED]
    case REQUISITION_STATUS.FILLED:
      return REQUISITION_STATUS_LABELS[REQUISITION_STATUS.FILLED]
    default:
      return status
  }
}

/** Maps a requisition status enum value to its semantic badge/pill visual variant. */
export function getRequisitionStatusVariant(status: string): StatusPillVariant {
  switch (status) {
    case REQUISITION_STATUS.DRAFT:
      return REQUISITION_STATUS_VARIANTS[REQUISITION_STATUS.DRAFT]
    case REQUISITION_STATUS.PENDING_APPROVAL:
      return REQUISITION_STATUS_VARIANTS[REQUISITION_STATUS.PENDING_APPROVAL]
    case REQUISITION_STATUS.APPROVED:
      return REQUISITION_STATUS_VARIANTS[REQUISITION_STATUS.APPROVED]
    case REQUISITION_STATUS.REJECTED:
      return REQUISITION_STATUS_VARIANTS[REQUISITION_STATUS.REJECTED]
    case REQUISITION_STATUS.CLOSED:
      return REQUISITION_STATUS_VARIANTS[REQUISITION_STATUS.CLOSED]
    case REQUISITION_STATUS.FILLED:
      return REQUISITION_STATUS_VARIANTS[REQUISITION_STATUS.FILLED]
    default:
      return "neutral"
  }
}

/** Resolves the localized display label for a requisition priority enum value via i18n. */
export function getRequisitionPriorityLabel(priority: string): string {
  switch (priority) {
    case REQUISITION_PRIORITY.LOW:
      return REQUISITION_PRIORITY_LABELS[REQUISITION_PRIORITY.LOW]
    case REQUISITION_PRIORITY.MEDIUM:
      return REQUISITION_PRIORITY_LABELS[REQUISITION_PRIORITY.MEDIUM]
    case REQUISITION_PRIORITY.HIGH:
      return REQUISITION_PRIORITY_LABELS[REQUISITION_PRIORITY.HIGH]
    case REQUISITION_PRIORITY.URGENT:
      return REQUISITION_PRIORITY_LABELS[REQUISITION_PRIORITY.URGENT]
    default:
      return priority
  }
}

/** Maps a requisition priority badge enum value to its semantic badge/pill visual variant. */
export function getRequisitionPriorityBadgeVariant(
  priority: string,
): "destructive" | "secondary" | "outline" {
  switch (priority) {
    case REQUISITION_PRIORITY.URGENT:
      return "destructive"
    case REQUISITION_PRIORITY.HIGH:
      return "secondary"
    default:
      return "outline"
  }
}

/** Resolves the localized display label for a posting status enum value via i18n. */
export function getPostingStatusLabel(status: string): string {
  switch (status) {
    case POSTING_STATUS.DRAFT:
      return POSTING_STATUS_LABELS[POSTING_STATUS.DRAFT]
    case POSTING_STATUS.OPEN:
      return POSTING_STATUS_LABELS[POSTING_STATUS.OPEN]
    case POSTING_STATUS.PAUSED:
      return POSTING_STATUS_LABELS[POSTING_STATUS.PAUSED]
    case POSTING_STATUS.CLOSED:
      return POSTING_STATUS_LABELS[POSTING_STATUS.CLOSED]
    case POSTING_STATUS.ARCHIVED:
      return POSTING_STATUS_LABELS[POSTING_STATUS.ARCHIVED]
    default:
      return status
  }
}

/** Resolves the localized display label for a interview round status enum value via i18n. */
export function getInterviewRoundStatusLabel(status: string): string {
  switch (status) {
    case INTERVIEW_ROUND_STATUS.SCHEDULED:
      return INTERVIEW_ROUND_STATUS_LABELS[INTERVIEW_ROUND_STATUS.SCHEDULED]
    case INTERVIEW_ROUND_STATUS.COMPLETED:
      return INTERVIEW_ROUND_STATUS_LABELS[INTERVIEW_ROUND_STATUS.COMPLETED]
    case INTERVIEW_ROUND_STATUS.CANCELLED:
      return INTERVIEW_ROUND_STATUS_LABELS[INTERVIEW_ROUND_STATUS.CANCELLED]
    case INTERVIEW_ROUND_STATUS.NO_SHOW:
      return INTERVIEW_ROUND_STATUS_LABELS[INTERVIEW_ROUND_STATUS.NO_SHOW]
    default:
      return status
  }
}

/** Resolves the localized display label for a offer status enum value via i18n. */
export function getOfferStatusLabel(status: string): string {
  switch (status) {
    case RECRUITMENT_OFFER_STATUS.DRAFT:
      return OFFER_STATUS_LABELS[RECRUITMENT_OFFER_STATUS.DRAFT]
    case RECRUITMENT_OFFER_STATUS.SENT:
      return OFFER_STATUS_LABELS[RECRUITMENT_OFFER_STATUS.SENT]
    case RECRUITMENT_OFFER_STATUS.ACCEPTED:
      return OFFER_STATUS_LABELS[RECRUITMENT_OFFER_STATUS.ACCEPTED]
    case RECRUITMENT_OFFER_STATUS.DECLINED:
      return OFFER_STATUS_LABELS[RECRUITMENT_OFFER_STATUS.DECLINED]
    case RECRUITMENT_OFFER_STATUS.RESCINDED:
      return OFFER_STATUS_LABELS[RECRUITMENT_OFFER_STATUS.RESCINDED]
    case RECRUITMENT_OFFER_STATUS.EXPIRED:
      return OFFER_STATUS_LABELS[RECRUITMENT_OFFER_STATUS.EXPIRED]
    default:
      return status
  }
}

/** Maps a offer status enum value to its semantic badge/pill visual variant. */
export function getOfferStatusVariant(status: string): StatusPillVariant {
  switch (status) {
    case RECRUITMENT_OFFER_STATUS.DRAFT:
      return OFFER_STATUS_VARIANTS[RECRUITMENT_OFFER_STATUS.DRAFT]
    case RECRUITMENT_OFFER_STATUS.SENT:
      return OFFER_STATUS_VARIANTS[RECRUITMENT_OFFER_STATUS.SENT]
    case RECRUITMENT_OFFER_STATUS.ACCEPTED:
      return OFFER_STATUS_VARIANTS[RECRUITMENT_OFFER_STATUS.ACCEPTED]
    case RECRUITMENT_OFFER_STATUS.DECLINED:
      return OFFER_STATUS_VARIANTS[RECRUITMENT_OFFER_STATUS.DECLINED]
    case RECRUITMENT_OFFER_STATUS.RESCINDED:
      return OFFER_STATUS_VARIANTS[RECRUITMENT_OFFER_STATUS.RESCINDED]
    case RECRUITMENT_OFFER_STATUS.EXPIRED:
      return OFFER_STATUS_VARIANTS[RECRUITMENT_OFFER_STATUS.EXPIRED]
    default:
      return "info"
  }
}

/** Resolves the localized display label for a bgc status enum value via i18n. */
export function getBgcStatusLabel(status: string): string {
  switch (status) {
    case BGC_STATUS.PENDING:
      return BGC_STATUS_LABELS[BGC_STATUS.PENDING]
    case BGC_STATUS.IN_PROGRESS:
      return BGC_STATUS_LABELS[BGC_STATUS.IN_PROGRESS]
    case BGC_STATUS.COMPLETED:
      return BGC_STATUS_LABELS[BGC_STATUS.COMPLETED]
    case BGC_STATUS.PASSED:
      return BGC_STATUS_LABELS[BGC_STATUS.PASSED]
    case BGC_STATUS.FAILED:
      return BGC_STATUS_LABELS[BGC_STATUS.FAILED]
    default:
      return status
  }
}

/** Maps a bgc status enum value to its semantic badge/pill visual variant. */
export function getBgcStatusVariant(status: string): StatusPillVariant {
  switch (status) {
    case BGC_STATUS.PENDING:
      return BGC_STATUS_VARIANTS[BGC_STATUS.PENDING]
    case BGC_STATUS.IN_PROGRESS:
      return BGC_STATUS_VARIANTS[BGC_STATUS.IN_PROGRESS]
    case BGC_STATUS.COMPLETED:
      return BGC_STATUS_VARIANTS[BGC_STATUS.COMPLETED]
    case BGC_STATUS.PASSED:
      return BGC_STATUS_VARIANTS[BGC_STATUS.PASSED]
    case BGC_STATUS.FAILED:
      return BGC_STATUS_VARIANTS[BGC_STATUS.FAILED]
    default:
      return "info"
  }
}

/** Resolves the localized display label for a bgc group enum value via i18n. */
export function getBgcGroupLabel(group: string): string {
  switch (group) {
    case BGC_GROUP.A:
      return BGC_GROUP_LABELS[BGC_GROUP.A]
    case BGC_GROUP.B:
      return BGC_GROUP_LABELS[BGC_GROUP.B]
    case BGC_GROUP.C:
      return BGC_GROUP_LABELS[BGC_GROUP.C]
    case BGC_GROUP.D:
      return BGC_GROUP_LABELS[BGC_GROUP.D]
    default:
      return group
  }
}
