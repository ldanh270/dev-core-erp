import { i18n } from "@/i18n"

/**
 * Centralized user-facing application and leave management copy backed by reactive i18next getters.
 * Mirrors backend application.message.ts where applicable.
 */
export const APPLICATION_MESSAGES = {
  ERRORS: {
    get FETCH_DETAIL_FAILED(): string {
      return i18n.t("application:messages.errors.fetchDetailFailed")
    },
    get FETCH_LIST_FAILED(): string {
      return i18n.t("application:messages.errors.fetchListFailed")
    },
    get FETCH_PENDING_FAILED(): string {
      return i18n.t("application:messages.errors.fetchPendingFailed")
    },
    get APPROVE_FAILED(): string {
      return i18n.t("application:messages.errors.approveFailed")
    },
    get REJECT_FAILED(): string {
      return i18n.t("application:messages.errors.rejectFailed")
    },
    get CANCEL_FAILED(): string {
      return i18n.t("application:messages.errors.cancelFailed")
    },
    get SWAP_CONFIRM_FAILED(): string {
      return i18n.t("application:messages.errors.swapConfirmFailed")
    },
    get SWAP_REJECT_FAILED(): string {
      return i18n.t("application:messages.errors.swapRejectFailed")
    },
    get SUBMIT_FAILED(): string {
      return i18n.t("application:messages.errors.submitFailed")
    },
    get BULK_SUBMIT_FAILED(): string {
      return i18n.t("application:messages.errors.bulkSubmitFailed")
    },
    SERVER_ERROR_STATUS: (status: number): string =>
      i18n.t("application:messages.errors.serverErrorStatus", { status }),
    get SERVER_CONNECTION_FAILED(): string {
      return i18n.t("application:messages.errors.serverConnectionFailed")
    },
    get SESSION_EXPIRED(): string {
      return i18n.t("application:messages.errors.sessionExpired")
    },
  },
  VALIDATION: {
    get START_DATE_REQUIRED(): string {
      return i18n.t("application:messages.validation.startDateRequired")
    },
    START_DATE_WITH_INDEX: (idx: number): string =>
      i18n.t("application:messages.validation.startDateWithIndex", { idx }),
    get APPROVER_REQUIRED(): string {
      return i18n.t("application:messages.validation.approverRequired")
    },
    get REJECT_REASON_REQUIRED(): string {
      return i18n.t("application:messages.validation.rejectReasonRequired")
    },
    get SHIFT_ID_REQUIRED(): string {
      return i18n.t("application:messages.validation.shiftIdRequired")
    },
    SHIFT_SELECT_REQUIRED: (idx: number): string =>
      i18n.t("application:messages.validation.shiftSelectRequired", { idx }),
    get USER_SHIFT_REQUIRED(): string {
      return i18n.t("application:messages.validation.userShiftRequired")
    },
    USER_SHIFT_WITH_INDEX: (idx: number): string =>
      i18n.t("application:messages.validation.userShiftWithIndex", { idx }),
    PEER_REQUIRED: (idx: number): string =>
      i18n.t("application:messages.validation.peerRequired", { idx }),
    PEER_SHIFT_REQUIRED: (idx: number): string =>
      i18n.t("application:messages.validation.peerShiftRequired", { idx }),
    get MINUTES_RANGE(): string {
      return i18n.t("application:messages.validation.minutesRange")
    },
    MINUTES_RANGE_WITH_INDEX: (idx: number): string =>
      i18n.t("application:messages.validation.minutesRangeWithIndex", { idx }),
    PAST_DATE_OVERTIME: (idx: number): string =>
      i18n.t("application:messages.validation.pastDateOvertime", { idx }),
    get PAST_DATE_RESIGNATION(): string {
      return i18n.t("application:messages.validation.pastDateResignation")
    },
    PAST_DATE_GENERIC: (idx: number): string =>
      i18n.t("application:messages.validation.pastDateGeneric", { idx }),
    PAST_DATE_REMOTE: (idx: number): string =>
      i18n.t("application:messages.validation.pastDateRemote", { idx }),
    FUTURE_DATE_ATTENDANCE: (idx: number): string =>
      i18n.t("application:messages.validation.futureDateAttendance", { idx }),
    ATTENDANCE_TIME_REQUIRED: (idx: number): string =>
      i18n.t("application:messages.validation.attendanceTimeRequired", { idx }),
    REGIME_TYPE_REQUIRED: (idx: number): string =>
      i18n.t("application:messages.validation.regimeTypeRequired", { idx }),
    END_DATE_BEFORE_START: (idx: number): string =>
      i18n.t("application:messages.validation.endDateBeforeStart", { idx }),
    RECRUITMENT_POSITION_REQUIRED: (idx: number): string =>
      i18n.t("application:messages.validation.recruitmentPositionRequired", { idx }),
    RECRUITMENT_QUANTITY_POSITIVE: (idx: number): string =>
      i18n.t("application:messages.validation.recruitmentQuantityPositive", { idx }),
  },
  SUCCESS: {
    get SUBMIT_SINGLE(): string {
      return i18n.t("application:messages.success.submitSingle")
    },
    SUBMIT_BULK: (count: number): string =>
      i18n.t("application:messages.success.submitBulk", { count }),
    get APPROVE(): string {
      return i18n.t("application:messages.success.approve")
    },
    get REJECT(): string {
      return i18n.t("application:messages.success.reject")
    },
    get CANCEL(): string {
      return i18n.t("application:messages.success.cancel")
    },
    get SWAP_CONFIRM(): string {
      return i18n.t("application:messages.success.swapConfirm")
    },
    get SWAP_REJECT(): string {
      return i18n.t("application:messages.success.swapReject")
    },
  },
}
