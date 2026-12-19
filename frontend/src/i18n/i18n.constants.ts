/** Supported application UI locales. */
export const SUPPORTED_LOCALES = {
  VI: "vi",
  EN: "en",
} as const

/** Ordered tuple of supported locale codes. */
export const SUPPORTED_LOCALE_VALUES = [SUPPORTED_LOCALES.VI, SUPPORTED_LOCALES.EN] as const

/** Union type of supported locale codes. */
export type SupportedLocale = (typeof SUPPORTED_LOCALE_VALUES)[number]

/** Fallback locale used when no persisted preference exists. */
export const DEFAULT_LOCALE: SupportedLocale = SUPPORTED_LOCALES.VI

/** LocalStorage key persisting the user's selected UI language. */
export const LOCALE_STORAGE_KEY = "devcore_erp_locale"

/** Display metadata for each supported locale in the language switcher. */
export interface ILocaleOption {
  code: SupportedLocale
  shortLabel: string
  label: string
}

/** Available locale options rendered by `LanguageSwitcher`. */
export const LOCALE_OPTIONS: readonly ILocaleOption[] = [
  { code: SUPPORTED_LOCALES.VI, shortLabel: "VI", label: "Tiếng Việt" },
  { code: SUPPORTED_LOCALES.EN, shortLabel: "EN", label: "English" },
] as const

/** Registered i18next namespaces. */
export const I18N_NAMESPACES = {
  COMMON: "common",
  NAVIGATION: "navigation",
  ATTENDANCE: "attendance",
  APPLICATION: "application",
  AUTH: "auth",
  CHAT: "chat",
  EMPLOYEES: "employees",
  LEAVE: "leave",
  PAYROLL: "payroll",
  PROJECT: "project",
  RECRUITMENT: "recruitment",
  SECURITY: "security",
  ERRORS: "errors",
} as const
