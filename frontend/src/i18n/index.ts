import i18next from "i18next"
import { initReactI18next } from "react-i18next"

import {
  DEFAULT_LOCALE,
  I18N_NAMESPACES,
  LOCALE_STORAGE_KEY,
  SUPPORTED_LOCALES,
  SUPPORTED_LOCALE_VALUES,
  type SupportedLocale,
} from "./i18n.constants"
import { enApplication } from "./locales/en/application"
import { enAttendance } from "./locales/en/attendance"
import { enAuth } from "./locales/en/auth"
import { enChat } from "./locales/en/chat"
import { enCommon } from "./locales/en/common"
import { enEmployees } from "./locales/en/employees"
import { enErrors } from "./locales/en/errors"
import { enLeave } from "./locales/en/leave"
import { enNavigation } from "./locales/en/navigation"
import { enPayroll } from "./locales/en/payroll"
import { enProject } from "./locales/en/project"
import { enRecruitment } from "./locales/en/recruitment"
import { enSecurity } from "./locales/en/security"
import { viApplication } from "./locales/vi/application"
import { viAttendance } from "./locales/vi/attendance"
import { viAuth } from "./locales/vi/auth"
import { viChat } from "./locales/vi/chat"
import { viCommon } from "./locales/vi/common"
import { viEmployees } from "./locales/vi/employees"
import { viErrors } from "./locales/vi/errors"
import { viLeave } from "./locales/vi/leave"
import { viNavigation } from "./locales/vi/navigation"
import { viPayroll } from "./locales/vi/payroll"
import { viProject } from "./locales/vi/project"
import { viRecruitment } from "./locales/vi/recruitment"
import { viSecurity } from "./locales/vi/security"

/** Complete i18next resource bundle indexed by locale and domain namespace. */
export const i18nResources = {
  [SUPPORTED_LOCALES.VI]: {
    [I18N_NAMESPACES.COMMON]: viCommon,
    [I18N_NAMESPACES.NAVIGATION]: viNavigation,
    [I18N_NAMESPACES.ATTENDANCE]: viAttendance,
    [I18N_NAMESPACES.APPLICATION]: viApplication,
    [I18N_NAMESPACES.AUTH]: viAuth,
    [I18N_NAMESPACES.CHAT]: viChat,
    [I18N_NAMESPACES.EMPLOYEES]: viEmployees,
    [I18N_NAMESPACES.LEAVE]: viLeave,
    [I18N_NAMESPACES.PAYROLL]: viPayroll,
    [I18N_NAMESPACES.PROJECT]: viProject,
    [I18N_NAMESPACES.RECRUITMENT]: viRecruitment,
    [I18N_NAMESPACES.SECURITY]: viSecurity,
    [I18N_NAMESPACES.ERRORS]: viErrors,
  },
  [SUPPORTED_LOCALES.EN]: {
    [I18N_NAMESPACES.COMMON]: enCommon,
    [I18N_NAMESPACES.NAVIGATION]: enNavigation,
    [I18N_NAMESPACES.ATTENDANCE]: enAttendance,
    [I18N_NAMESPACES.APPLICATION]: enApplication,
    [I18N_NAMESPACES.AUTH]: enAuth,
    [I18N_NAMESPACES.CHAT]: enChat,
    [I18N_NAMESPACES.EMPLOYEES]: enEmployees,
    [I18N_NAMESPACES.LEAVE]: enLeave,
    [I18N_NAMESPACES.PAYROLL]: enPayroll,
    [I18N_NAMESPACES.PROJECT]: enProject,
    [I18N_NAMESPACES.RECRUITMENT]: enRecruitment,
    [I18N_NAMESPACES.SECURITY]: enSecurity,
    [I18N_NAMESPACES.ERRORS]: enErrors,
  },
} as const

const isSupportedLocale = (value: string | null): value is SupportedLocale =>
  value !== null && (SUPPORTED_LOCALE_VALUES as readonly string[]).includes(value)

/** Reads the persisted UI locale from `localStorage`, falling back to `DEFAULT_LOCALE`. */
function readPersistedLocale(): SupportedLocale {
  if (typeof window === "undefined") return DEFAULT_LOCALE
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    return isSupportedLocale(stored) ? stored : DEFAULT_LOCALE
  } catch {
    return DEFAULT_LOCALE
  }
}

/** Syncs the HTML `<html lang="...">` attribute with the active locale. */
function syncDocumentLanguage(locale: SupportedLocale): void {
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale
  }
}

const initialLocale = readPersistedLocale()

void i18next.use(initReactI18next).init({
  resources: i18nResources,
  lng: initialLocale,
  fallbackLng: DEFAULT_LOCALE,
  defaultNS: I18N_NAMESPACES.COMMON,
  ns: [
    I18N_NAMESPACES.COMMON,
    I18N_NAMESPACES.NAVIGATION,
    I18N_NAMESPACES.ATTENDANCE,
    I18N_NAMESPACES.APPLICATION,
    I18N_NAMESPACES.AUTH,
    I18N_NAMESPACES.CHAT,
    I18N_NAMESPACES.EMPLOYEES,
    I18N_NAMESPACES.LEAVE,
    I18N_NAMESPACES.PAYROLL,
    I18N_NAMESPACES.PROJECT,
    I18N_NAMESPACES.RECRUITMENT,
    I18N_NAMESPACES.SECURITY,
    I18N_NAMESPACES.ERRORS,
  ],
  interpolation: {
    escapeValue: false,
  },
})

syncDocumentLanguage(initialLocale)

/**
 * Switches the active application locale, persists it to `localStorage`,
 * and updates `<html lang>` for accessibility.
 *
 * @param locale - Target locale (`"vi"` or `"en"`).
 */
export async function changeAppLocale(locale: SupportedLocale): Promise<void> {
  await i18next.changeLanguage(locale)
  syncDocumentLanguage(locale)
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
    } catch {
      // Ignore storage quota or private-mode errors.
    }
  }
}

/** Returns the currently active `SupportedLocale`. */
export function getCurrentLocale(): SupportedLocale {
  const current = i18next.resolvedLanguage ?? i18next.language ?? DEFAULT_LOCALE
  return isSupportedLocale(current) ? current : DEFAULT_LOCALE
}

export { i18next as i18n }
export default i18next
