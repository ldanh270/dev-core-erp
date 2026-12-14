import { i18n } from "@/i18n"

/** Lifecycle: draft → submitted → approved/rejected. Assign allowed when submitted (approval optional). */
export const PART_TIME_AVAILABILITY_STATUS = {
  DRAFT: "DRAFT",
  SUBMITTED: "SUBMITTED",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
} as const

export const PART_TIME_AVAILABILITY_STATUSES = [
  PART_TIME_AVAILABILITY_STATUS.DRAFT,
  PART_TIME_AVAILABILITY_STATUS.SUBMITTED,
  PART_TIME_AVAILABILITY_STATUS.APPROVED,
  PART_TIME_AVAILABILITY_STATUS.REJECTED,
] as const

export type IPartTimeAvailabilityStatus = (typeof PART_TIME_AVAILABILITY_STATUSES)[number]

// Cap free-time windows per day so scheduling stays readable.
export const PART_TIME_AVAILABILITY_RULES = {
  MAX_SLOTS_PER_DAY: 4,
  MIN_SLOT_DURATION_MINUTES: 30,
  DEFAULT_SLOT_START: "08:00",
  DEFAULT_SLOT_END: "17:00",
} as const

export const PART_TIME_AVAILABILITY_STATUS_LABELS: Record<IPartTimeAvailabilityStatus, string> = {
  DRAFT: "Nháp",
  SUBMITTED: "Đã gửi",
  APPROVED: "Đã duyệt",
  REJECTED: "Từ chối",
}

export const PART_TIME_AVAILABILITY_STATUS_VARIANTS: Record<
  IPartTimeAvailabilityStatus,
  "success" | "warning" | "danger" | "info" | "neutral"
> = {
  DRAFT: "neutral",
  SUBMITTED: "warning",
  APPROVED: "success",
  REJECTED: "danger",
}

export function getPartTimeAvailabilityStatusLabel(status: IPartTimeAvailabilityStatus): string {
  switch (status) {
    case PART_TIME_AVAILABILITY_STATUS.DRAFT:
      return PART_TIME_AVAILABILITY_STATUS_LABELS.DRAFT
    case PART_TIME_AVAILABILITY_STATUS.SUBMITTED:
      return PART_TIME_AVAILABILITY_STATUS_LABELS.SUBMITTED
    case PART_TIME_AVAILABILITY_STATUS.APPROVED:
      return PART_TIME_AVAILABILITY_STATUS_LABELS.APPROVED
    case PART_TIME_AVAILABILITY_STATUS.REJECTED:
      return PART_TIME_AVAILABILITY_STATUS_LABELS.REJECTED
  }
}

export function getPartTimeAvailabilityStatusVariant(
  status: IPartTimeAvailabilityStatus,
): "success" | "warning" | "danger" | "info" | "neutral" {
  switch (status) {
    case PART_TIME_AVAILABILITY_STATUS.DRAFT:
      return PART_TIME_AVAILABILITY_STATUS_VARIANTS.DRAFT
    case PART_TIME_AVAILABILITY_STATUS.SUBMITTED:
      return PART_TIME_AVAILABILITY_STATUS_VARIANTS.SUBMITTED
    case PART_TIME_AVAILABILITY_STATUS.APPROVED:
      return PART_TIME_AVAILABILITY_STATUS_VARIANTS.APPROVED
    case PART_TIME_AVAILABILITY_STATUS.REJECTED:
      return PART_TIME_AVAILABILITY_STATUS_VARIANTS.REJECTED
  }
}

export const PART_TIME_AVAILABILITY_ACTION_LABELS = {
  SUBMIT: "Gửi lịch rảnh",
  UPDATE: "Cập nhật lịch rảnh",
  SUBMIT_SUCCESS: "Đã gửi lịch rảnh tuần này",
  UPDATE_SUCCESS: "Đã cập nhật lịch rảnh",
} as const

export const PART_TIME_AVAILABILITY_ASSIGN_LABELS = {
  WORK_DAY: "Làm",
  OFF_DAY: "Không làm",
  OFF_DAY_HINT: "Không xếp ca ngày này",
  FREE_RANGE_HINT: "Giờ làm phải nằm trong khung rảnh",
  ALL_BUSY_WEEK: "Nhân viên bận cả tuần — không thể xếp ca",
  CLEAR_WEEK_SUCCESS: "Đã xóa ca tuần này",
  SUGGEST: "Gợi ý xếp ca",
  SUGGEST_SUCCESS: "Đã tạo gợi ý xếp ca tuần này",
  SUGGEST_EMPTY: "Không có lịch rảnh để gợi ý",
  APPLY_SUGGESTION: "Áp dụng gợi ý",
  APPLY_SUGGESTION_SUCCESS: "Đã áp dụng gợi ý — kiểm tra rồi xác nhận xếp ca",
  SCORE_LABEL: "Điểm tin cậy",
} as const

export const PART_TIME_AVAILABILITY_ASSIGN_VALIDATION = {
  get INCOMPLETE(): string {
    return i18n.t("attendance:partTimeAvailability.assignValidation.incomplete")
  },
  get END_BEFORE_START(): string {
    return i18n.t("attendance:partTimeAvailability.assignValidation.endBeforeStart")
  },
  get OUTSIDE_FREE_RANGE(): string {
    return i18n.t("attendance:partTimeAvailability.assignValidation.outsideFreeRange")
  },
  get CHECK_ASSIGNMENTS(): string {
    return i18n.t("attendance:partTimeAvailability.assignValidation.checkAssignments")
  },
}

export const PART_TIME_AVAILABILITY_FORM_VALIDATION = {
  get BUSY_WITH_SLOTS(): string {
    return i18n.t("attendance:partTimeAvailability.formValidation.busyWithSlots")
  },
  get EMPTY_DAY_SLOTS(): string {
    return i18n.t("attendance:partTimeAvailability.formValidation.emptyDaySlots")
  },
  get SLOT_TOO_SHORT(): string {
    return i18n.t("attendance:partTimeAvailability.formValidation.slotTooShort")
  },
  get SLOT_OVERLAP(): string {
    return i18n.t("attendance:partTimeAvailability.formValidation.slotOverlap")
  },
  get MAX_SLOTS(): string {
    return i18n.t("attendance:partTimeAvailability.formValidation.maxSlots")
  },
  get CHECK_FORM(): string {
    return i18n.t("attendance:partTimeAvailability.formValidation.checkForm")
  },
}

/** Intended edit gate: draft/submitted/rejected only. Approved is optional review — assign does not require it. */
export const PART_TIME_AVAILABILITY_EDITABLE_STATUSES: IPartTimeAvailabilityStatus[] = [
  PART_TIME_AVAILABILITY_STATUS.DRAFT,
  PART_TIME_AVAILABILITY_STATUS.SUBMITTED,
  PART_TIME_AVAILABILITY_STATUS.REJECTED,
]

/** Admin may assign when submitted (primary) or legacy approved — approval is not required. */
export const PART_TIME_AVAILABILITY_ASSIGNABLE_STATUSES: IPartTimeAvailabilityStatus[] = [
  PART_TIME_AVAILABILITY_STATUS.SUBMITTED,
  PART_TIME_AVAILABILITY_STATUS.APPROVED,
]

export const PART_TIME_AVAILABILITY_QUERY_KEYS = {
  /** Scoped by weekStart so week navigation never reuses stale cache. */
  MINE: (weekStart: string) => ["part-time-availability", "mine", weekStart] as const,
  LIST: (weekStart: string) => ["part-time-availability", "list", weekStart] as const,
  EMPLOYEE: (employeeId: string, weekStart: string) =>
    ["part-time-availability", "employee", employeeId, weekStart] as const,
  SUGGEST: (weekStart: string) => ["part-time-availability", "suggest", weekStart] as const,
} as const
