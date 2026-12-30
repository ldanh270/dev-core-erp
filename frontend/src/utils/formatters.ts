import { getCurrentLocale, i18n } from "@/i18n"
import { SUPPORTED_LOCALES } from "@/i18n/i18n.constants"

const PRIORITY_KEY_MAP = new Map<string, "low" | "medium" | "high" | "urgent">([
  ["low", "low"],
  ["medium", "medium"],
  ["high", "high"],
  ["urgent", "urgent"],
])

/**
 * Returns the localized human-readable label for a task priority.
 */
export function formatPriority(priority: string): string {
  const key = PRIORITY_KEY_MAP.get(priority)
  return key
    ? i18n.t(`common:priority.${key}`)
    : priority.charAt(0).toUpperCase() + priority.slice(1)
}

/**
 * Formats a number to Vietnamese Dong currency string.
 */
export function formatCurrency(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val)) return "0 ₫"
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(val)
}

/**
 * Backward-compatible alias for formatCurrency.
 */
export const formatCurrencyVND = formatCurrency

/**
 * Formats a generic number with thousands separators according to the active locale.
 */
export function formatNumber(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val)) return "0"
  const intlLocale = getCurrentLocale() === SUPPORTED_LOCALES.EN ? "en-US" : "vi-VN"
  return new Intl.NumberFormat(intlLocale).format(val)
}

/**
 * Formats a date string into a localized date string (DD/MM/YYYY).
 */
export function formatDate(date?: string | Date | null): string {
  if (!date) return "-"
  const intlLocale = getCurrentLocale() === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"
  return new Date(date).toLocaleDateString(intlLocale)
}

/**
 * Backward-compatible alias for formatDate.
 */
export const formatDateVN = formatDate

/**
 * Formats a CUID/UUID entity ID as a short uppercase suffix (`#XXXXXX`) so rows remain distinguishable.
 */
export function formatShortId(id: string, length = 6): string {
  return `#${id.slice(-length).toUpperCase()}`
}

/**
 * Formats a date string into a localized datetime string.
 *
 * @param date - ISO date string or Date instance.
 * @param options - Optional Intl date/time formatting options.
 * @returns Localized datetime string, or `"-"` when absent.
 */
export function formatDateTime(
  date?: string | Date | null,
  options?: Intl.DateTimeFormatOptions,
): string {
  if (!date) return "-"
  const intlLocale = getCurrentLocale() === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"
  return new Date(date).toLocaleString(intlLocale, options)
}

/**
 * Formats a date string into a localized date string with optional Intl formatting options.
 *
 * @param date - ISO date string or Date instance.
 * @param options - Optional Intl date formatting options (e.g. weekday, month style).
 * @returns Localized date string, or `"-"` when absent.
 */
export function formatDateWithOptions(
  date?: string | Date | null,
  options?: Intl.DateTimeFormatOptions,
): string {
  if (!date) return "-"
  const intlLocale = getCurrentLocale() === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"
  return new Date(date).toLocaleDateString(intlLocale, options)
}

/**
 * Formats a date string or Date instance into a localized time string (`HH:mm` by default).
 *
 * @param date - ISO date string or Date instance.
 * @param options - Optional Intl time formatting options.
 * @returns Localized time string, or `"-"` when absent.
 */
export function formatTime(
  date?: string | Date | null,
  options: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" },
): string {
  if (!date) return "-"
  const intlLocale = getCurrentLocale() === SUPPORTED_LOCALES.EN ? "en-GB" : "vi-VN"
  return new Date(date).toLocaleTimeString(intlLocale, options)
}
