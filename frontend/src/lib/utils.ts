import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Merges Tailwind CSS classes with `clsx` and `tailwind-merge` so later utilities override conflicts.
 *
 * @param inputs - Class values or conditional class maps to combine.
 * @returns Merged Tailwind class string.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export { formatCurrency } from "@/utils/formatters"

/**
 * Converts a numeric minutes-since-midnight offset into a zero-padded `HH:MM` string.
 *
 * @param minutes - Non-negative minutes elapsed since `00:00` (e.g. `480` -> `"08:00"`).
 * @returns Formatted `HH:MM` time string.
 */
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
}

/**
 * Parses an `HH:MM` wall-clock string into numeric minutes since midnight.
 *
 * @param time - Time string in `HH:MM` 24-hour format (e.g. `"08:00"`).
 * @returns Total minutes elapsed since `00:00`.
 */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number)
  return h * 60 + m
}

/**
 * Formats an ISO-8601 datetime string into a localized `HH:MM` string (`vi-VN`).
 *
 * @param iso - ISO datetime string, or `null`/`undefined` when unset.
 * @returns Localized time string, or `"—"` when input is empty.
 */
export function formatTime(iso?: string | null): string {
  if (!iso) return "—"
  return new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
}

/**
 * Formats an ISO-8601 datetime string into a localized `DD/MM/YYYY` date string (`vi-VN`).
 *
 * @param iso - ISO datetime string, or `null`/`undefined` when unset.
 * @returns Localized date string, or `"—"` when input is empty.
 */
export function formatDate(iso?: string | null): string {
  if (!iso) return "—"
  return new Date(iso).toLocaleDateString("vi-VN")
}
