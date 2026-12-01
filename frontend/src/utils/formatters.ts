const PRIORITY_LABELS = new Map<string, string>([
  ["low", "Thấp"],
  ["medium", "Bình thường"],
  ["high", "Cao"],
  ["urgent", "Khẩn cấp"],
])

/**
 * Returns the localized human-readable label for a task priority.
 */
export function formatPriority(priority: string): string {
  return PRIORITY_LABELS.get(priority) || priority.charAt(0).toUpperCase() + priority.slice(1)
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
 * Formats a generic number with thousands separators according to vi-VN locale.
 */
export function formatNumber(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val)) return "0"
  return new Intl.NumberFormat("vi-VN").format(val)
}

/**
 * Formats a date string into Vietnamese locale date format (DD/MM/YYYY).
 */
export function formatDate(date?: string | Date | null): string {
  if (!date) return "-"
  return new Date(date).toLocaleDateString("vi-VN")
}

/**
 * Backward-compatible alias for formatDate.
 */
export const formatDateVN = formatDate

/**
 * Formats a date string into Vietnamese locale datetime format (HH:mm DD/MM/YYYY).
 */
export function formatDateTime(date?: string | Date | null): string {
  if (!date) return "-"
  return new Date(date).toLocaleString("vi-VN")
}
