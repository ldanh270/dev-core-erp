import { i18n } from "@/i18n"

/** Centralized copy for session expiry and temporary authorization outages. */
export const AUTH_MESSAGES = {
  AUTHORIZATION_UNAVAILABLE: {
    get TITLE(): string {
      return i18n.t("auth:messages.authorizationUnavailable.title")
    },
    get DESCRIPTION(): string {
      return i18n.t("auth:messages.authorizationUnavailable.description")
    },
    get RETRY(): string {
      return i18n.t("auth:messages.authorizationUnavailable.retry")
    },
  },
  get SESSION_EXPIRED(): string {
    return i18n.t("auth:messages.sessionExpired")
  },
}
