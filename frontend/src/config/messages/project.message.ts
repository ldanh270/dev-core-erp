import { i18n } from "@/i18n"

export const PROJECT_MESSAGES = {
  get PART_TIME_HOURLY_RATE_REQUIRED(): string {
    return i18n.t("project:coreDashboard.messages.partTimeHourlyRateRequired")
  },
  get ADD_MEMBER_PART_TIME_HINT(): string {
    return i18n.t("project:coreDashboard.messages.addMemberPartTimeHint")
  },
} as const
