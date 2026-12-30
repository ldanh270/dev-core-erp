/** Supported approval workflow categories dispatched by `ApprovalService`. */
export const APPROVAL_CATEGORY = {
  APPLICATION: "APPLICATION",
  PASSWORD_RESET: "PASSWORD_RESET",
  RECRUITMENT_PROPOSAL: "RECRUITMENT_PROPOSAL",
} as const

/** Union type of all valid approval workflow categories. */
export type RequestCategory = (typeof APPROVAL_CATEGORY)[keyof typeof APPROVAL_CATEGORY]
