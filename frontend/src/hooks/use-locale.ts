import { changeAppLocale, getCurrentLocale } from "@/i18n"
import {
  I18N_NAMESPACES,
  LOCALE_OPTIONS,
  SUPPORTED_LOCALES,
  type SupportedLocale,
} from "@/i18n/i18n.constants"

import { useCallback } from "react"

import { useTranslation } from "react-i18next"

/**
 * Application-level i18n adapter hook (DIP) insulating UI components from direct `react-i18next` wiring.
 * Loads all registered namespaces so callers get strict compile-time autocomplete for every key.
 *
 * @returns Active locale code, available options, translation function `t`, and locale switchers.
 */
export function useLocale() {
  const { t, i18n } = useTranslation([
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
  ])

  const locale: SupportedLocale =
    i18n.resolvedLanguage === SUPPORTED_LOCALES.EN ? SUPPORTED_LOCALES.EN : getCurrentLocale()

  const setLocale = useCallback((nextLocale: SupportedLocale) => {
    void changeAppLocale(nextLocale)
  }, [])

  const toggleLocale = useCallback(() => {
    const nextLocale = locale === SUPPORTED_LOCALES.VI ? SUPPORTED_LOCALES.EN : SUPPORTED_LOCALES.VI
    void changeAppLocale(nextLocale)
  }, [locale])

  const currentOption = LOCALE_OPTIONS.find((option) => option.code === locale) ?? LOCALE_OPTIONS[0]

  return {
    locale,
    currentOption,
    locales: LOCALE_OPTIONS,
    setLocale,
    toggleLocale,
    t,
  }
}
