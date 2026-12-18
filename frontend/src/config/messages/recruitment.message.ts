import { i18n } from "@/i18n"

/**
 * Centralized user-facing recruitment copy and notification messages.
 * Keeps toast alerts, confirmation prompts, and validation strings uniform and locale-reactive.
 */
export const RECRUITMENT_MESSAGES = {
  ERRORS: {
    get FILE_FORMAT_UNSUPPORTED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.fileFormatUnsupported")
    },
    FILE_SIZE_EXCEEDED: (sizeLabel: string): string =>
      i18n.t("recruitment:coreDashboard.messages.errors.fileSizeExceeded", { sizeLabel }),
    get NO_ROUND_SELECTED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.noRoundSelected")
    },
    get OAUTH_NAME_REQUIRED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.oauthNameRequired")
    },
    get GOOGLE_OAUTH_URL_INVALID(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.googleOauthUrlInvalid")
    },
    get GOOGLE_OAUTH_URL_MISSING(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.googleOauthUrlMissing")
    },
    get GOOGLE_OAUTH_CONNECT_FAILED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.googleOauthConnectFailed")
    },
    OAUTH_NOT_SUPPORTED_FOR_CHANNEL: (channel: string): string =>
      i18n.t("recruitment:coreDashboard.messages.errors.oauthNotSupportedForChannel", { channel }),
    get SAVE_FORM_CONFIG_FAILED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.saveFormConfigFailed")
    },
    get CHANNEL_CONFIG_MISSING(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.channelConfigMissing")
    },
    get MOVE_APPLICATION_FAILED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.moveApplicationFailed")
    },
    get CREATE_INTERVIEW_FAILED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.createInterviewFailed")
    },
    get UPDATE_INTERVIEW_FAILED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.updateInterviewFailed")
    },
    get COMPLETE_INTERVIEW_FAILED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.completeInterviewFailed")
    },
    get CREATE_FEEDBACK_FAILED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.createFeedbackFailed")
    },
    get UPDATE_FEEDBACK_FAILED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.updateFeedbackFailed")
    },
    get CREATE_OFFER_FAILED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.createOfferFailed")
    },
    get SEND_OFFER_FAILED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.sendOfferFailed")
    },
    get RESPOND_OFFER_FAILED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.respondOfferFailed")
    },
    get CREATE_BG_CHECK_FAILED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.createBgCheckFailed")
    },
    get START_BG_CHECK_FAILED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.startBgCheckFailed")
    },
    get COMPLETE_BG_CHECK_FAILED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.completeBgCheckFailed")
    },
    get SAVE_OAUTH_CONFIG_FAILED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.saveOauthConfigFailed")
    },
    get DELETE_OAUTH_CONFIG_FAILED(): string {
      return i18n.t("recruitment:coreDashboard.messages.errors.deleteOauthConfigFailed")
    },
  },
  SUCCESS: {
    get NOTE_ADDED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.noteAdded")
    },
    get STATUS_UPDATED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.statusUpdated")
    },
    get ASSIGNEE_UPDATED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.assigneeUpdated")
    },
    get INTERVIEW_CREATED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.interviewCreated")
    },
    get INTERVIEW_UPDATED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.interviewUpdated")
    },
    get INTERVIEW_COMPLETED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.interviewCompleted")
    },
    get FEEDBACK_CREATED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.feedbackCreated")
    },
    get FEEDBACK_UPDATED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.feedbackUpdated")
    },
    get OFFER_CREATED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.offerCreated")
    },
    get OFFER_SENT(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.offerSent")
    },
    get OFFER_RESPONDED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.offerResponded")
    },
    get BG_CHECK_CREATED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.bgCheckCreated")
    },
    get BG_CHECK_STARTED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.bgCheckStarted")
    },
    get BG_CHECK_COMPLETED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.bgCheckCompleted")
    },
    get GOOGLE_FORM_SAVED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.googleFormSaved")
    },
    get GOOGLE_FORM_PUBLISHED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.googleFormPublished")
    },
    get POSTING_RECORDED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.postingRecorded")
    },
    SYNC_APPLICATIONS_SUCCESS: (count: number): string =>
      i18n.t("recruitment:coreDashboard.messages.success.syncApplicationsSuccess", { count }),
    get GOOGLE_OAUTH_CONNECTED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.googleOauthConnected")
    },
    get OAUTH_CONFIG_SAVED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.oauthConfigSaved")
    },
    get OAUTH_CONFIG_DELETED(): string {
      return i18n.t("recruitment:coreDashboard.messages.success.oauthConfigDeleted")
    },
  },
  CONFIRM: {
    get UNLINK_OAUTH_TITLE(): string {
      return i18n.t("recruitment:coreDashboard.messages.confirm.unlinkOauthTitle")
    },
    UNLINK_OAUTH_DESC: (name: string): string =>
      i18n.t("recruitment:coreDashboard.messages.confirm.unlinkOauthDesc", { name }),
    get UNLINK_CONFIRM(): string {
      return i18n.t("recruitment:coreDashboard.messages.confirm.unlinkConfirm")
    },
    get UNLINK_CANCEL(): string {
      return i18n.t("recruitment:coreDashboard.messages.confirm.unlinkCancel")
    },
  },
} as const
