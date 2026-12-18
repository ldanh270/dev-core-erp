import { i18n } from "@/i18n"

/** Personal tab keys used in URL paths and sidebar navigation. */
export const PERSONAL_TAB = {
  SCHEDULE: "SCHEDULE",
  /** Part-time weekly free-time submission (hidden for full-time via nav filter). */
  AVAILABILITY: "AVAILABILITY",
  PAYSLIPS: "PAYSLIPS",
  PROJECTS: "PROJECTS",
  APPLICATIONS: "APPLICATIONS",
} as const

export type PersonalTab = (typeof PERSONAL_TAB)[keyof typeof PERSONAL_TAB]

/** Display labels for personal tabs. Single source of truth for UI text. */
export const PERSONAL_TAB_LABELS: Record<PersonalTab, string> = {
  get [PERSONAL_TAB.SCHEDULE](): string {
    return i18n.t("navigation:personalTabs.schedule")
  },
  get [PERSONAL_TAB.AVAILABILITY](): string {
    return i18n.t("navigation:personalTabs.availability")
  },
  get [PERSONAL_TAB.PAYSLIPS](): string {
    return i18n.t("navigation:personalTabs.payslips")
  },
  get [PERSONAL_TAB.PROJECTS](): string {
    return i18n.t("navigation:personalTabs.projects")
  },
  get [PERSONAL_TAB.APPLICATIONS](): string {
    return i18n.t("navigation:personalTabs.applications")
  },
}

/** Legacy URL paths → new personal tab path. Used for backward-compatible redirects. */
export const PERSONAL_LEGACY_PATHS = {
  [PERSONAL_TAB.SCHEDULE]: "/attendance/my-schedule",
  [PERSONAL_TAB.AVAILABILITY]: "/attendance/my-availability",
  [PERSONAL_TAB.PAYSLIPS]: "/payroll/my-payslips",
  [PERSONAL_TAB.PROJECTS]: "/project/my-projects",
  [PERSONAL_TAB.APPLICATIONS]: "/application/my-applications",
} as const
